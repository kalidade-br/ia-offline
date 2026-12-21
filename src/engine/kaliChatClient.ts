import { processKaliChatMessage, type KaliChatResult } from '../../api/_kaliChatCore.js';
import { extractEncyclopediaQuery, findExactArticle } from '../../api/_kaliKnowledgeBase.js';
import { lookupLegalArticle } from '../../api/_kaliLegalArticles.js';
import { ForjaDatabase, normalizePt } from './sqliteStore';
import {
  exportEnrichedKaliChatDb,
  getLearnedEntry,
  saveLearnedEntry,
} from './kaliLearnedStore';

const WIKI_BROWSER_TIMEOUT_MS = 4500;

async function fetchWikipediaPtBrowser(query: string): Promise<{ title: string; extract: string; url?: string; source: 'wikipedia_pt' } | null> {
  const clean = String(query || '').trim();
  if (!clean || clean.length < 2) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_BROWSER_TIMEOUT_MS);
  try {
    const searchUrl =
      `https://pt.wikipedia.org/w/api.php?action=query&list=search&srlimit=4&format=json&origin=*&srsearch=${encodeURIComponent(clean)}`;
    const sResp = await fetch(searchUrl, { signal: controller.signal });
    if (!sResp.ok) return null;
    const sJson = await sResp.json();
    const hits = sJson?.query?.search;
    if (!Array.isArray(hits) || hits.length === 0) return null;

    for (const hit of hits.slice(0, 3)) {
      const title = String(hit.title || '');
      if (!title) continue;
      try {
        const sumUrl = `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, '_'))}`;
        const rResp = await fetch(sumUrl, { signal: controller.signal });
        if (rResp.ok) {
          const data = await rResp.json();
          if (data?.type !== 'disambiguation' && typeof data?.extract === 'string' && data.extract.trim().length >= 30) {
            return {
              title: data.title || title,
              extract: data.extract.trim(),
              url: data.content_urls?.desktop?.page || `https://pt.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`,
              source: 'wikipedia_pt',
            };
          }
        }
      } catch {
        // tenta próximo hit
      }
    }

    const topTitle = String(hits[0].title || '');
    if (!topTitle) return null;
    const exUrl =
      `https://pt.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(topTitle)}`;
    const eResp = await fetch(exUrl, { signal: controller.signal });
    if (!eResp.ok) return null;
    const eJson = await eResp.json();
    const pages = (eJson?.query?.pages || {}) as Record<string, { title?: string; extract?: string }>;
    const firstPage = Object.values(pages)[0];
    if (firstPage && typeof firstPage.extract === 'string' && firstPage.extract.trim().length >= 25) {
      return {
        title: firstPage.title || topTitle,
        extract: firstPage.extract.trim().slice(0, 900),
        url: `https://pt.wikipedia.org/wiki/${encodeURIComponent((firstPage.title || topTitle).replace(/\s+/g, '_'))}`,
        source: 'wikipedia_pt',
      };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function translateEnToPtBrowser(text: string): Promise<string | null> {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  const trimmed = clean.length > 440 ? `${clean.slice(0, 440).replace(/\s+\S*$/, '')}…` : clean;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_BROWSER_TIMEOUT_MS);
  try {
    try {
      const fResp = await fetch(
        `https://ftapi.pythonanywhere.com/translate?sl=en&dl=pt&text=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal }
      );
      if (fResp.ok) {
        const fJson = await fResp.json();
        const t = fJson?.['destination-text'];
        if (
          typeof t === 'string' &&
          t.trim().length > 20 &&
          t.trim().toLowerCase().slice(0, 60) !== trimmed.toLowerCase().slice(0, 60)
        ) {
          return t.trim();
        }
      }
    } catch {
      // tenta fallback
    }
    try {
      const mResp = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|pt-BR`,
        { signal: controller.signal }
      );
      if (mResp.ok) {
        const mJson = await mResp.json();
        const t = mJson?.responseData?.translatedText;
        if (!mJson?.quotaFinished && typeof t === 'string' && t.trim().length > 20 && !/MYMEMORY WARNING/i.test(t)) {
          return t.trim();
        }
      }
    } catch {
      // sem tradução
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikipediaEnTranslatedBrowser(query: string): Promise<{
  title: string;
  extract: string;
  url?: string;
  source: 'wikipedia_en_pt';
  translatedFromEn: boolean;
} | null> {
  const clean = String(query || '').trim();
  if (!clean || clean.length < 2) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_BROWSER_TIMEOUT_MS);
  try {
    const searchUrl =
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=3&format=json&origin=*&srsearch=${encodeURIComponent(clean)}`;
    const sResp = await fetch(searchUrl, { signal: controller.signal });
    if (!sResp.ok) return null;
    const sJson = await sResp.json();
    const hits = sJson?.query?.search;
    if (!Array.isArray(hits) || hits.length === 0) return null;

    let enTitle = '';
    let enExtract = '';
    let enUrl = '';
    for (const hit of hits.slice(0, 2)) {
      const title = String(hit.title || '');
      if (!title) continue;
      try {
        const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, '_'))}`;
        const rResp = await fetch(sumUrl, { signal: controller.signal });
        if (rResp.ok) {
          const data = await rResp.json();
          if (data?.type !== 'disambiguation' && typeof data?.extract === 'string' && data.extract.trim().length >= 30) {
            enTitle = data.title || title;
            enExtract = data.extract.trim();
            enUrl = data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`;
            break;
          }
        }
      } catch {
        // tenta próximo
      }
    }
    if (!enExtract) return null;
    const ptExtract = await translateEnToPtBrowser(enExtract);
    return {
      title: enTitle,
      extract: ptExtract || `(Resumo original em inglês) ${enExtract.slice(0, 600)}`,
      url: enUrl,
      source: 'wikipedia_en_pt',
      translatedFromEn: Boolean(ptExtract),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWiktionaryPtBrowser(query: string): Promise<{ title: string; extract: string; url?: string; source: 'wikcionario_pt' } | null> {
  const clean = String(query || '').trim().split(/\s+/)[0];
  if (!clean || clean.length < 2) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_BROWSER_TIMEOUT_MS);
  try {
    const url =
      `https://pt.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(clean.toLowerCase())}`;
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) return null;
    const json = await resp.json();
    const pages = Object.values(json?.query?.pages || {}) as Array<{ title?: string; extract?: string; missing?: string }>;
    const p = pages[0];
    if (!p || p.missing !== undefined || typeof p.extract !== 'string') return null;
    const lines = p.extract
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('==') && l.length > 10);
    if (lines.length === 0) return null;
    const extract = lines.slice(0, 6).join(' ').slice(0, 700).trim();
    if (extract.length < 18) return null;
    return {
      title: `${p.title || clean} (Wikcionário)`,
      extract,
      url: `https://pt.wiktionary.org/wiki/${encodeURIComponent(p.title || clean)}`,
      source: 'wikcionario_pt',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function createSqliteDictLookup(db: ForjaDatabase | null) {
  if (!db) return null;
  return (norm: string) => {
    try {
      const sem = db.queryRows<{ lemma: string; pos: string; meaning_pt: string }>(
        'SELECT lemma, pos, meaning_pt FROM pt_word_semantics WHERE normalized = ? LIMIT 1',
        [norm]
      );
      if (sem.length > 0 && sem[0].meaning_pt) {
        return { lemma: sem[0].lemma, pos: sem[0].pos, definition: sem[0].meaning_pt };
      }
    } catch {
      // noop
    }
    try {
      const dict = db.queryRows<{ word: string; definition: string; synonyms: string }>(
        'SELECT word, definition, synonyms FROM pt_dictionary WHERE normalized = ? LIMIT 1',
        [norm]
      );
      if (dict.length > 0 && dict[0].definition) {
        return { word: dict[0].word, definition: dict[0].definition, synonyms: dict[0].synonyms };
      }
    } catch {
      // noop
    }
    try {
      const know = db.queryRows<{ term: string; description: string }>(
        'SELECT term, description FROM pt_knowledge WHERE lower(term) = ? LIMIT 1',
        [norm]
      );
      if (know.length > 0 && know[0].description) {
        return { word: know[0].term, definition: know[0].description };
      }
    } catch {
      // noop
    }
    return null;
  };
}

function getLastTopicFromHistory(history: { role: string; text: string }[]): string | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    if (h.role === 'assistant' && h.text) {
      const m = h.text.match(/^\*\*([^*]{2,60})\*\*/);
      if (m && !/kali-chat|tabuada|conjugação|posse|pose|charada/i.test(m[1])) {
        return m[1].replace(/\s*\([^)]*\)\s*$/, '').trim();
      }
    }
  }
  return null;
}

/**
 * Executa uma rodada conversacional no modelo kali-chat-100m.db:
 * 1. Consulta os 800 artigos offline (curados + Wikipédia PT-BR pré-indexada)
 * 2. Consulta o banco permanente IndexedDB (tudo o que já aprendeu da internet antes!)
 * 3. Quando necessário, busca ao vivo na Wikipédia PT-BR e no Wikcionário PT-BR (via API local ou CORS direto)
 * 4. Salva TUDO que aprendeu permanentemente no IndexedDB para ficar cada vez mais inteligente e offline!
 */
export async function runKaliChatTurn(params: {
  message: string;
  history: { role: string; text: string }[];
  db: ForjaDatabase | null;
  useWikipedia: boolean;
}): Promise<KaliChatResult> {
  const { message, history, db, useWikipedia } = params;
  const dictLookup = createSqliteDictLookup(db);

  const isMetaSimplify =
    /\b(n[aã]o\s+entendi|entendi\s+nada|nada\s+ver|explica\s+(?:melhor|mais\s+f[aá]cil|simples|de\s+novo|direito)|fala\s+(?:mais\s+f[aá]cil|simples|portugu[eê]s\s+claro)|como\s+assim|mais\s+f[aá]cil|traduz\s+isso)\b/i.test(message) ||
    /^\s*(?:(?:resume|resuma|resumo)(?:\s+(?:isso|tudo|ai|aí|em\s+\d+\s+pontos))?|mais\s+curto|em\s+\d+\s+pontos|\d+\s+pontos|direto\s+ao\s+ponto)[?.! ]*$/i.test(message);

  // Se o usuário pediu para simplificar/resumir a resposta anterior, processa direto localmente!
  if (isMetaSimplify) {
    return processKaliChatMessage({
      message,
      history,
      wikiResult: null,
      externalDictLookup: dictLookup,
    });
  }

  const isFollowUp = /^\s*(conta\s+mais|fala\s+mais|mais\s+detalhes|me\s+conta\s+mais\s+curiosidades|e\s+mais\??|aprofund.*)\s*$/i.test(message);
  const lastTopic = isFollowUp ? getLastTopicFromHistory(history) : null;
  const rawWikiQuery = extractEncyclopediaQuery(message) || lastTopic;
  const wikiQuery = rawWikiQuery ? rawWikiQuery.trim() : null;
  const wikiKey = wikiQuery ? normalizePt(wikiQuery) : null;
  const localArt = lookupLegalArticle(message) || findExactArticle(message);
  const explicitlyWantsWiki =
    isFollowUp ||
    /\b(wikipedia|wiki|pesquisa|busca|mais\s+detalhes|aprofund)\b/i.test(message);

  // 1. Verifica banco permanente IndexedDB (aprendizados anteriores salvos!)
  const learnedHit = wikiKey ? await getLearnedEntry(wikiKey) : null;

  // 2. Se ainda não temos localmente (ou pediu aprofundar/wiki), busca na internet e SALVA permanentemente!
  if (useWikipedia && wikiQuery && (!localArt || explicitlyWantsWiki) && !learnedHit) {
    // 2a. Tenta endpoint local /api/kali-chat.js
    try {
      const resp = await fetch('/api/kali-chat.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: isFollowUp && lastTopic ? `wikipedia ${lastTopic}` : message,
          history: history.slice(-10),
          useWikipedia: true,
        }),
      });
      if (resp.ok) {
        const ctype = resp.headers.get('content-type') || '';
        if (ctype.includes('application/json')) {
          const apiJson = (await resp.json()) as KaliChatResult;
          if (apiJson && apiJson.ok && (apiJson.wikiUsed || apiJson.source === 'duckduckgo') && apiJson.reply && wikiKey) {
            const firstBold = apiJson.reply.match(/^\*\*([^*]+)\*\*/);
            const cleanExtract = apiJson.reply
              .replace(/^\*\*[^*]+\*\*\s*\n\n/, '')
              .replace(/\n\n\*(?:Fonte:|Resumo |Definição )[\s\S]*$/, '')
              .trim();
            const title = firstBold ? firstBold[1] : wikiQuery;
            const isDdg = apiJson.source === 'duckduckgo';
            const isWikt = apiJson.source === 'wikcionario_pt' || /\(Wikcionário\)/i.test(title);
            const isEn = apiJson.source === 'wikipedia_en_pt';
            const srcType: 'wikipedia_pt' | 'wikipedia_en_pt' | 'wikcionario_pt' | 'duckduckgo' = isDdg
              ? 'duckduckgo'
              : isEn
                ? 'wikipedia_en_pt'
                : isWikt
                  ? 'wikcionario_pt'
                  : 'wikipedia_pt';
            await saveLearnedEntry({
              key: wikiKey,
              title,
              extract: cleanExtract,
              source: srcType,
              cachedAt: Date.now(),
            });
            // Salva também pelo título normalizado exato retornado
            const titleKey = normalizePt(title.replace(/\s*\(Wikcionário\)/i, ''));
            if (titleKey && titleKey !== wikiKey) {
              await saveLearnedEntry({
                key: titleKey,
                title,
                extract: cleanExtract,
                source: srcType,
                cachedAt: Date.now(),
              });
            }
            return apiJson;
          }
        }
      }
    } catch {
      // fallback direto via CORS
    }

    // 2b. Busca direta CORS na Wikipédia PT-BR
    const directWiki = await fetchWikipediaPtBrowser(wikiQuery);
    if (directWiki && directWiki.extract) {
      if (wikiKey) {
        await saveLearnedEntry({
          key: wikiKey,
          title: directWiki.title,
          extract: directWiki.extract,
          url: directWiki.url,
          source: 'wikipedia_pt',
          cachedAt: Date.now(),
        });
      }
      return processKaliChatMessage({
        message,
        history,
        wikiResult: directWiki,
        externalDictLookup: dictLookup,
      });
    }

    // 2c. Fallback internacional: Wikipédia EN traduzida automaticamente para PT-BR!
    const enWiki = await fetchWikipediaEnTranslatedBrowser(wikiQuery);
    if (enWiki && enWiki.extract) {
      if (wikiKey) {
        await saveLearnedEntry({
          key: wikiKey,
          title: enWiki.title,
          extract: enWiki.extract,
          url: enWiki.url,
          source: 'wikipedia_en_pt',
          cachedAt: Date.now(),
        });
      }
      return processKaliChatMessage({
        message,
        history,
        wikiResult: enWiki,
        externalDictLookup: dictLookup,
      });
    }

    // 2d. Fallback no Wikcionário PT-BR para palavras individuais desconhecidas
    if (!/\s/.test(wikiQuery)) {
      const wikt = await fetchWiktionaryPtBrowser(wikiQuery);
      if (wikt && wikt.extract) {
        if (wikiKey) {
          await saveLearnedEntry({
            key: wikiKey,
            title: wikt.title,
            extract: wikt.extract,
            url: wikt.url,
            source: 'wikcionario_pt',
            cachedAt: Date.now(),
          });
        }
        return processKaliChatMessage({
          message,
          history,
          wikiResult: wikt,
          externalDictLookup: dictLookup,
        });
      }
    }
  }

  // 3. Executa localmente usando os 1.694 artigos offline (PT-BR + EN traduzido) + IndexedDB + dicionário SQLite!
  return processKaliChatMessage({
    message,
    history,
    wikiResult: learnedHit
      ? {
          title: learnedHit.title,
          extract: learnedHit.extract,
          url: learnedHit.url,
          source: learnedHit.source,
          translatedFromEn: learnedHit.source === 'wikipedia_en_pt',
        }
      : null,
    externalDictLookup: dictLookup,
  });
}

export async function downloadKaliChatDbFile(): Promise<boolean> {
  return exportEnrichedKaliChatDb();
}
