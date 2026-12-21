// Coletor de Leis do Brasil e do Mundo (Wikipédia PT-BR) para enriquecer kali-chat-100m.db
// Busca códigos, estatutos, leis brasileiras, direitos fundamentais, tratados internacionais
// e constituições/sistemas jurídicos de dezenas de países.
// Uso: node scripts/expand_wiki_laws.mjs

import fs from 'node:fs';
import path from 'node:path';
import { cleanRawEncyclopediaText, simplifyJargonPt } from '../api/_textSimplifier.js';

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function slug(s) {
  return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

function cleanSummary(extract) {
  let text = simplifyJargonPt(cleanRawEncyclopediaText(extract));
  if (!text) return '';
  if (text.length > 420) {
    const cut = text.slice(0, 420);
    const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.'));
    if (lastDot > 130) text = cut.slice(0, lastDot + 1).trim();
    else {
      const lastSpace = cut.lastIndexOf(' ');
      text = `${cut.slice(0, lastSpace > 110 ? lastSpace : 420).trim().replace(/[,;:\s]+$/, '')}…`;
    }
  }
  return text;
}

function buildKeywords(title) {
  const kws = new Set();
  const cleanTitle = String(title || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
  const tNorm = norm(cleanTitle);
  const fullNorm = norm(title);
  if (tNorm.length >= 2) kws.add(tNorm);
  if (fullNorm.length >= 2 && fullNorm !== tNorm) kws.add(fullNorm);
  return Array.from(kws);
}

const HEADERS = {
  'User-Agent': 'ForjaKaliChatLawsBuilder/1.0 (https://pt.wikipedia.org; offline-laws-study)',
};

async function fetchPages(url, category) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const resp = await fetch(url, { headers: HEADERS, signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return [];
    const data = await resp.json();
    const pages = Object.values(data?.query?.pages || {});
    const out = [];
    for (const p of pages) {
      if (!p || p.missing !== undefined || typeof p.extract !== 'string') continue;
      const finalTitle = String(p.title || '').trim();
      if (!finalTitle || /^(Lista de|Anexo:|Categoria:|Predefinição:|Wikipédia:)/i.test(finalTitle)) continue;
      if (/desambigua[çc][aã]o|pode referir-se/i.test(p.extract.slice(0, 140))) continue;
      const short = cleanSummary(p.extract);
      if (short.length < 55) continue;
      out.push({
        id: `wiki-${slug(finalTitle)}`,
        category,
        title: finalTitle,
        keywords: buildKeywords(finalTitle),
        summary: `**${finalTitle}**\n\n${short}\n\n*Fonte: Wikipédia em português.*`,
        url: p.fullurl || `https://pt.wikipedia.org/wiki/${encodeURIComponent(finalTitle.replace(/\s+/g, '_'))}`,
      });
    }
    return out;
  } catch {
    return [];
  }
}

const LAW_CATEGORIES = [
  'Leis do Brasil',
  'Legislação do Brasil',
  'Códigos do Brasil',
  'Constituições do Brasil',
  'Direito constitucional',
  'Direito penal',
  'Direito civil',
  'Direito do trabalho no Brasil',
  'Direito do consumidor',
  'Direito tributário no Brasil',
  'Direito administrativo',
  'Direito internacional',
  'Direitos humanos',
  'Tratados internacionais',
  'Constituições por país',
  'Sistemas jurídicos',
  'Crimes',
  'Tribunais do Brasil',
  'Supremo Tribunal Federal',
  'Leis trabalhistas',
  'Direito ambiental',
  'Direito digital',
  'Propriedade intelectual',
];

const LAW_SEARCHES = [
  'lei federal brasil estatuto código',
  'constituição brasileira 1988 emenda constitucional',
  'código penal civil processo trabalho consumidor trânsito',
  'lei maria da penha ficha limpa lgpd marco civil',
  'lei áurea ventre livre sexagenários eusébio de queirós',
  'lei de diretrizes e bases educação sus sistema único',
  'lei de responsabilidade fiscal licitações improbidade',
  'lei do inquilinato falência recuperação judicial',
  'lei de crimes hediondos ambientais drogas desarmamento',
  'constituição dos estados unidos emenda bill of rights',
  'constituição de portugal frança alemanha espanha itália',
  'constituição do japão china índia rússia canadá',
  'constituição da argentina uruguai chile méxico',
  'declaração universal direitos humanos convenção genebra',
  'código de hamurabi lei das doze tábuas magna carta',
  'código napoleônico common law civil law sharia',
  'imposto tributo brasil icms iptu ipva irpf iss iof',
  'estatuto criança adolescente idoso igualdade racial pessoa com deficiência',
  'tribunal penal internacional corte internacional de justiça',
  'direito do consumidor garantias código de defesa',
  'habeas corpus mandado de segurança ação popular',
  'direito trabalhista férias fgts salário mínimo 13º',
  'lei de segurança nacional antiterrorismo anticorrupção',
  'tratado de versalhes tordesilhas paris mercosul onu',
];

async function main() {
  const outPath = path.resolve('api/_kaliWikiSeed.js');
  const map = new Map();

  if (fs.existsSync(outPath)) {
    const mod = await import(`file://${outPath}?t=${Date.now()}`);
    if (Array.isArray(mod.KALI_WIKI_SEED)) {
      for (const it of mod.KALI_WIKI_SEED) {
        if (it?.id) map.set(it.id, it);
      }
    }
  }

  const startCount = map.size;
  console.log(`Loaded ${startCount} existing articles. Fetching laws from ${LAW_CATEGORIES.length} categories + ${LAW_SEARCHES.length} searches...`);

  const CONCURRENCY = 5;
  for (let i = 0; i < LAW_CATEGORIES.length; i += CONCURRENCY) {
    const slice = LAW_CATEGORIES.slice(i, i + CONCURRENCY);
    const urls = slice.map((c) =>
      `https://pt.wikipedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent('Categoria:' + c)}&gcmtype=page&gcmnamespace=0&gcmlimit=50&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=50&redirects=1&format=json&origin=*`
    );
    const results = await Promise.all(urls.map((u, idx) => fetchPages(u, slice[idx].includes('internacion') || slice[idx].includes('país') || slice[idx].includes('Sistemas') ? 'Leis do Mundo' : 'Leis & Direito')));
    for (const arr of results) {
      for (const art of arr) {
        if (art.id && art.id !== 'wiki-' && !map.has(art.id)) map.set(art.id, art);
      }
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  for (let i = 0; i < LAW_SEARCHES.length; i += CONCURRENCY) {
    const slice = LAW_SEARCHES.slice(i, i + CONCURRENCY);
    const urls = slice.map((q) =>
      `https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=0&gsrlimit=25&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=25&redirects=1&format=json&origin=*`
    );
    const results = await Promise.all(urls.map((u) => fetchPages(u, 'Leis & Direito')));
    for (const arr of results) {
      for (const art of arr) {
        if (art.id && art.id !== 'wiki-' && !map.has(art.id)) map.set(art.id, art);
      }
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  const finalResults = Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const content =
    `// Gerado automaticamente de pt.wikipedia.org (resumos limpos e simplificados em português)\n` +
    `// Total: ${finalResults.length} artigos verificados.\n\n` +
    `export const KALI_WIKI_SEED = ${JSON.stringify(finalResults, null, 0)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`LAWS DONE! Added ${finalResults.length - startCount} NEW law/legal articles. Total: ${finalResults.length} articles (${(content.length / 1024 / 1024).toFixed(2)} MB raw JS)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
