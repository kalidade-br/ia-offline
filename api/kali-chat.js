// API Conversacional — POST /api/kali-chat.js (e /api/kali-chat)
// Modelo kali-chat-100m.db: conversa livre em português, estudo, cálculos, histórias e Wikipedia PT-BR ao vivo.
// Zero geração de código, zero chaves externas obrigatórias.

import { KALI_CHAT_MODEL_INFO, processKaliChatMessage } from './_kaliChatCore.js';
import {
  KALI_ARTICLES,
  KALI_EN_WIKI_SEED_COUNT,
  KALI_WIKI_SEED_COUNT,
  extractEncyclopediaQuery,
  findExactArticle,
} from './_kaliKnowledgeBase.js';
import { lookupLegalArticle } from './_kaliLegalArticles.js';

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const WIKI_TIMEOUT_MS = 5000;

function setHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    if (req.body.length > MAX_BODY_BYTES) throw new Error('PAYLOAD_TOO_LARGE');
    return JSON.parse(req.body);
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY_BYTES) reject(new Error('PAYLOAD_TOO_LARGE'));
    });
    req.on('end', () => {
      if (!raw.trim()) { resolve({}); return; }
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('INVALID_JSON')); }
    });
    req.on('error', reject);
  });
}

async function fetchWikipediaPt(query) {
  const clean = String(query || '').trim();
  if (!clean || clean.length < 2) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_TIMEOUT_MS);

  try {
    // 1. Busca os títulos mais relevantes na Wikipédia em português
    const searchUrl =
      `https://pt.wikipedia.org/w/api.php?action=query&list=search&srlimit=4&format=json&origin=*&srsearch=${encodeURIComponent(clean)}`;
    const sResp = await fetch(searchUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'ForjaKaliChat/1.0 (offline-study-assistant)' },
    });
    if (!sResp.ok) return null;
    const sJson = await sResp.json();
    const hits = sJson?.query?.search;
    if (!Array.isArray(hits) || hits.length === 0) return null;

    // 2. Tenta os primeiros resultados (evitando páginas de desambiguação)
    for (const hit of hits.slice(0, 3)) {
      const title = hit.title;
      try {
        const sumUrl = `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, '_'))}`;
        const rResp = await fetch(sumUrl, {
          signal: controller.signal,
          headers: { 'User-Agent': 'ForjaKaliChat/1.0 (offline-study-assistant)' },
        });
        if (rResp.ok) {
          const data = await rResp.json();
          if (data?.type !== 'disambiguation' && data?.extract && typeof data.extract === 'string' && data.extract.trim().length >= 30) {
            return {
              title: data.title || title,
              extract: data.extract.trim(),
              url: data.content_urls?.desktop?.page || `https://pt.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`,
            };
          }
        }
      } catch {
        // tenta próximo hit ou fallback extracts
      }
    }

    // 3. Fallback direto via MediaWiki extracts
    const topTitle = hits[0].title;
    const exUrl =
      `https://pt.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(topTitle)}`;
    const eResp = await fetch(exUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'ForjaKaliChat/1.0 (offline-study-assistant)' },
    });
    if (!eResp.ok) return null;
    const eJson = await eResp.json();
    const pages = eJson?.query?.pages || {};
    const firstPage = Object.values(pages)[0];
    if (firstPage && typeof firstPage.extract === 'string' && firstPage.extract.trim().length >= 25) {
      return {
        title: firstPage.title || topTitle,
        extract: firstPage.extract.trim().slice(0, 900),
        url: `https://pt.wikipedia.org/wiki/${encodeURIComponent((firstPage.title || topTitle).replace(/\s+/g, '_'))}`,
      };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function translateEnToPt(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  const trimmed = clean.length > 440 ? `${clean.slice(0, 440).replace(/\s+\S*$/, '')}…` : clean;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_TIMEOUT_MS);
  try {
    // 1. FTAPI (grátis e confiável)
    try {
      const fResp = await fetch(
        `https://ftapi.pythonanywhere.com/translate?sl=en&dl=pt&text=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal, headers: { 'User-Agent': 'ForjaKaliChat/1.0' } }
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
      // tenta próximo
    }
    // 2. MyMemory (fallback)
    try {
      const mResp = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|pt-BR`,
        { signal: controller.signal, headers: { 'User-Agent': 'ForjaKaliChat/1.0' } }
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

async function fetchWikipediaEnTranslated(query) {
  const clean = String(query || '').trim();
  if (!clean || clean.length < 2) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_TIMEOUT_MS);
  try {
    const searchUrl =
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=3&format=json&origin=*&srsearch=${encodeURIComponent(clean)}`;
    const sResp = await fetch(searchUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'ForjaKaliChat/1.0 (offline-study-assistant)' },
    });
    if (!sResp.ok) return null;
    const sJson = await sResp.json();
    const hits = sJson?.query?.search;
    if (!Array.isArray(hits) || hits.length === 0) return null;

    let enTitle = '';
    let enExtract = '';
    let enUrl = '';
    for (const hit of hits.slice(0, 2)) {
      const title = hit.title;
      try {
        const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, '_'))}`;
        const rResp = await fetch(sumUrl, {
          signal: controller.signal,
          headers: { 'User-Agent': 'ForjaKaliChat/1.0 (offline-study-assistant)' },
        });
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

    const ptExtract = await translateEnToPt(enExtract);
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

async function fetchWiktionaryPt(query) {
  const clean = String(query || '').trim().split(/\s+/)[0];
  if (!clean || clean.length < 2) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_TIMEOUT_MS);
  try {
    const url =
      `https://pt.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(clean.toLowerCase())}`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'ForjaKaliChat/1.0 (offline-study-assistant)' },
    });
    if (!resp.ok) return null;
    const json = await resp.json();
    const pages = Object.values(json?.query?.pages || {});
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

async function fetchDuckDuckGo(query) {
  const clean = String(query || '').trim();
  if (!clean || clean.length < 2) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WIKI_TIMEOUT_MS);
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(clean)}&format=json&no_html=1&skip_disambig=1&kl=br-pt`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'ForjaKaliChat/1.0 (offline-study-assistant)' },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const text = typeof data?.AbstractText === 'string' && data.AbstractText.trim().length >= 30
      ? data.AbstractText.trim()
      : '';
    if (!text) return null;
    return {
      title: data.Heading || clean,
      extract: text,
      url: data.AbstractURL || undefined,
      source: 'duckduckgo',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  setHeaders(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === 'GET') {
    res.statusCode = 200;
    res.end(
      JSON.stringify(
        {
          ok: true,
          ...KALI_CHAT_MODEL_INFO,
          articlesOffline: KALI_ARTICLES.length + KALI_WIKI_SEED_COUNT + KALI_EN_WIKI_SEED_COUNT,
          articlesCurated: KALI_ARTICLES.length,
          articlesWikipediaSeed: KALI_WIKI_SEED_COUNT,
          articlesEnTranslated: KALI_EN_WIKI_SEED_COUNT,
          sources: ['kali_chat_pt.db', 'duckduckgo', 'wikipedia_pt', 'wikipedia_en_pt', 'wikcionario_pt'],
          usage: {
            message: 'receita de pão de queijo',
            history: [{ role: 'user', text: 'oi' }],
            useWikipedia: true,
          },
          examples: [
            'receita de pão de queijo',
            'treino para iniciantes',
            'regras do vôlei',
            'como guardar dinheiro',
            'qual a diferença entre pose e posse?',
            'quanto é 20% de 350?',
            'não entendi, explica mais fácil',
          ],
        },
        null,
        2
      )
    );
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Use método POST (ou GET para documentação).' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const message = typeof body?.message === 'string' ? body.message.slice(0, 6000) : '';
    const history = Array.isArray(body?.history) ? body.history.slice(-20) : [];
    const useWikipedia = body?.useWikipedia !== false;

    if (!message.trim()) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'Envie o campo "message" com uma frase em português.' }));
      return;
    }

    // Não busca online se o usuário está pedindo para simplificar/resumir a resposta anterior
    const isMetaSimplify = /\b(n[aã]o\s+entendi|entendi\s+nada|explica\s+(?:melhor|mais\s+f[aá]cil|simples|de\s+novo)|como\s+assim|resume\s+isso|em\s+3\s+pontos)\b/i.test(message);

    // Se há consulta factual e busca web está ativa, tenta múltiplas fontes:
    // Wikipedia PT-BR -> DuckDuckGo Instant Answer -> Wikipedia EN (traduzida!) -> Wikcionário PT-BR
    // Todas passam pelo simplificador/resumidor em português claro dentro de processKaliChatMessage!
    let wikiResult = null;
    const wikiQuery = isMetaSimplify ? null : extractEncyclopediaQuery(message);
    const localArt = lookupLegalArticle(message) || findExactArticle(message);
    const explicitlyWantsWiki = /\b(wikipedia|wiki|pesquisa|busca|mais\s+detalhes|aprofund)\b/i.test(message);

    if (useWikipedia && wikiQuery && (!localArt || explicitlyWantsWiki)) {
      wikiResult = await fetchWikipediaPt(wikiQuery);
      if (wikiResult) wikiResult.source = 'wikipedia_pt';
      if (!wikiResult) {
        wikiResult = await fetchDuckDuckGo(wikiQuery);
      }
      if (!wikiResult) {
        wikiResult = await fetchWikipediaEnTranslated(wikiQuery);
      }
      if (!wikiResult && !/\s/.test(wikiQuery.trim())) {
        wikiResult = await fetchWiktionaryPt(wikiQuery);
      }
    }

    const result = processKaliChatMessage({ message, history, wikiResult });
    res.statusCode = result.ok ? 200 : 400;
    res.end(JSON.stringify(result));
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === 'PAYLOAD_TOO_LARGE') {
      res.statusCode = 413;
      res.end(JSON.stringify({ ok: false, error: 'Payload excede o limite de 2 MB.' }));
      return;
    }
    if (msg === 'INVALID_JSON') {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'JSON malformado.' }));
      return;
    }
    res.statusCode = 500;
    res.end(JSON.stringify({ ok: false, error: 'Erro interno no Kali Chat.' }));
  }
}
