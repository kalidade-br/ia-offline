// Busca artigos reais em inglês (temas sem página em português ou mais completos na Wikipédia EN),
// traduz automaticamente para português (PT-BR) via MyMemory e salva offline em api/_kaliEnWikiSeed.js
// Uso: node scripts/fetch_kali_en_translated_pack.mjs

import fs from 'node:fs';
import path from 'node:path';

// Tópicos globais, comunidades, criadores, subculturas, fenômenos atuais e históricos
// (muitos não existem ou são curtos em português — traduzimos direto do inglês!)
const EN_TOPICS = [
  // Comunidades da Internet & Subculturas
  { title: 'Hololive Production', category: 'Comunidades & Criadores', ptKeywords: ['hololive', 'vtubers hololive'] },
  { title: 'Nijisanji', category: 'Comunidades & Criadores', ptKeywords: ['nijisanji'] },
  { title: 'SCP Foundation', category: 'Comunidades & Ficção', ptKeywords: ['scp', 'scp foundation', 'fundacao scp'] },
  { title: 'The Backrooms', category: 'Comunidades & Ficção', ptKeywords: ['backrooms', 'the backrooms'] },
  { title: 'Liminal space (aesthetic)', category: 'Comunidades & Cultura', ptKeywords: ['liminal space', 'espaco liminar'] },
  { title: 'Solarpunk', category: 'Comunidades & Cultura', ptKeywords: ['solarpunk'] },
  { title: 'Cottagecore', category: 'Comunidades & Cultura', ptKeywords: ['cottagecore'] },
  { title: 'Dark academia', category: 'Comunidades & Cultura', ptKeywords: ['dark academia'] },
  { title: 'Furry fandom', category: 'Comunidades & Cultura', ptKeywords: ['furry', 'furry fandom'] },
  { title: 'Brony', category: 'Comunidades & Cultura', ptKeywords: ['brony', 'bronies'] },
  { title: 'Vocaloid', category: 'Cantores & Música', ptKeywords: ['vocaloid'] },
  { title: 'Hatsune Miku', category: 'Cantores & Música', ptKeywords: ['hatsune miku', 'miku'] },
  { title: 'Phonk', category: 'Cantores & Música', ptKeywords: ['phonk', 'brazilian phonk'] },
  { title: 'Hyperpop', category: 'Cantores & Música', ptKeywords: ['hyperpop'] },
  { title: 'Shoegaze', category: 'Cantores & Música', ptKeywords: ['shoegaze'] },
  { title: 'City pop', category: 'Cantores & Música', ptKeywords: ['city pop'] },
  { title: 'Afrobeats', category: 'Cantores & Música', ptKeywords: ['afrobeats'] },
  { title: 'Burna Boy', category: 'Cantores & Música', ptKeywords: ['burna boy'] },
  { title: 'Central Cee', category: 'Cantores & Música', ptKeywords: ['central cee'] },
  { title: 'Ice Spice', category: 'Cantores & Música', ptKeywords: ['ice spice'] },
  { title: 'Chappell Roan', category: 'Cantores & Música', ptKeywords: ['chappell roan'] },
  { title: 'NewJeans', category: 'Cantores & Música', ptKeywords: ['newjeans'] },
  { title: 'Peso Pluma', category: 'Cantores & Música', ptKeywords: ['peso pluma'] },
  { title: 'Fred again', category: 'Cantores & Música', ptKeywords: ['fred again', 'fred again..'] },

  // Criadores, Streamers, Famosos & Cultura Digital Atual
  { title: 'IShowSpeed', category: 'Famosos & Criadores', ptKeywords: ['ishowspeed', 'speed streamer'] },
  { title: 'Kai Cenat', category: 'Famosos & Criadores', ptKeywords: ['kai cenat'] },
  { title: 'xQc', category: 'Famosos & Criadores', ptKeywords: ['xqc'] },
  { title: 'Pokimane', category: 'Famosos & Criadores', ptKeywords: ['pokimane'] },
  { title: 'Ironmouse', category: 'Comunidades & Criadores', ptKeywords: ['ironmouse'] },
  { title: 'VSauce', category: 'Famosos & Criadores', ptKeywords: ['vsauce'] },
  { title: 'Kurzgesagt', category: 'Comunidades & Criadores', ptKeywords: ['kurzgesagt'] },
  { title: 'Linus Tech Tips', category: 'Famosos & Criadores', ptKeywords: ['linus tech tips'] },
  { title: 'Dream (YouTuber)', category: 'Famosos & Criadores', ptKeywords: ['dream minecraft', 'dream youtuber'] },
  { title: 'Hermitcraft', category: 'Comunidades & Games', ptKeywords: ['hermitcraft'] },
  { title: 'Speedrunning', category: 'Comunidades & Games', ptKeywords: ['speedrunning', 'speedrun'] },
  { title: 'Modding', category: 'Comunidades & Games', ptKeywords: ['modding', 'mods de jogos'] },
  { title: 'ROM hacking', category: 'Comunidades & Games', ptKeywords: ['rom hacking', 'rom hack'] },
  { title: 'Game jam', category: 'Comunidades & Games', ptKeywords: ['game jam'] },
  { title: 'Demoscene', category: 'Comunidades & Tecnologia', ptKeywords: ['demoscene'] },
  { title: 'Alternate reality game', category: 'Comunidades & Ficção', ptKeywords: ['alternate reality game', 'arg'] },
  { title: 'Analog horror', category: 'Comunidades & Ficção', ptKeywords: ['analog horror', 'terror analogico'] },
  { title: 'Skibidi Toilet', category: 'Comunidades & Cultura', ptKeywords: ['skibidi toilet'] },
  { title: 'Wojak', category: 'Comunidades & Cultura', ptKeywords: ['wojak'] },
  { title: 'Pepe the Frog', category: 'Comunidades & Cultura', ptKeywords: ['pepe the frog', 'pepe meme'] },
  { title: 'Rickrolling', category: 'Comunidades & Cultura', ptKeywords: ['rickroll', 'rickrolling'] },
  { title: 'Lost media', category: 'Comunidades & Cultura', ptKeywords: ['lost media', 'midia perdida'] },

  // Tendências, IA, Games & Tecnologia Atual (frequentemente sem artigo completo em PT)
  { title: 'Retrieval-augmented generation', category: 'Tecnologia', ptKeywords: ['rag', 'retrieval augmented generation'] },
  { title: 'Stable Diffusion', category: 'Tecnologia', ptKeywords: ['stable diffusion'] },
  { title: 'Midjourney', category: 'Tecnologia', ptKeywords: ['midjourney'] },
  { title: 'Anthropic', category: 'Tecnologia', ptKeywords: ['anthropic', 'claude ia'] },
  { title: 'DeepMind', category: 'Tecnologia', ptKeywords: ['deepmind', 'google deepmind'] },
  { title: 'Bluesky', category: 'Comunidades & Cultura', ptKeywords: ['bluesky'] },
  { title: 'Mastodon (social network)', category: 'Comunidades & Cultura', ptKeywords: ['mastodon', 'fediverso'] },
  { title: 'Fediverse', category: 'Comunidades & Cultura', ptKeywords: ['fediverse', 'fediverso'] },
  { title: 'Indie game', category: 'Games & E-sports', ptKeywords: ['indie game', 'jogo indie'] },
  { title: 'Palworld', category: 'Games & E-sports', ptKeywords: ['palworld'] },
  { title: 'Helldivers 2', category: 'Games & E-sports', ptKeywords: ['helldivers 2', 'helldivers'] },
  { title: 'Lethal Company', category: 'Games & E-sports', ptKeywords: ['lethal company'] },
  { title: 'Pizza Tower', category: 'Games & E-sports', ptKeywords: ['pizza tower'] },
  { title: 'Ultrakill', category: 'Games & E-sports', ptKeywords: ['ultrakill'] },
  { title: 'Deltarune', category: 'Games & E-sports', ptKeywords: ['deltarune'] },
  { title: 'Omori', category: 'Games & E-sports', ptKeywords: ['omori'] },
  { title: 'Hades (video game)', category: 'Games & E-sports', ptKeywords: ['hades jogo', 'hades game'] },
  { title: 'Black Myth: Wukong', category: 'Games & E-sports', ptKeywords: ['black myth wukong', 'wukong'] },
  { title: 'Hazbin Hotel', category: 'Cinema, Séries & Anime', ptKeywords: ['hazbin hotel'] },
  { title: 'The Amazing Digital Circus', category: 'Cinema, Séries & Anime', ptKeywords: ['the amazing digital circus', 'digital circus'] },
  { title: 'Murder Drones', category: 'Cinema, Séries & Anime', ptKeywords: ['murder drones'] },
  { title: 'Bluey (2018 TV series)', category: 'Cinema, Séries & Anime', ptKeywords: ['bluey'] },
  { title: 'Bocci the Rock!', category: 'Cinema, Séries & Anime', ptKeywords: ['bocchi the rock'] },
  { title: 'Frieren', category: 'Cinema, Séries & Anime', ptKeywords: ['frieren'] },
  { title: 'Dandadan', category: 'Cinema, Séries & Anime', ptKeywords: ['dandadan'] },

  // Mistérios Históricos, Ciências & Cultura Antiga pouco traduzida
  { title: 'Voynich manuscript', category: 'História & Mistérios', ptKeywords: ['manuscrito voynich', 'voynich'] },
  { title: 'Antikythera mechanism', category: 'História & Mistérios', ptKeywords: ['mecanismo de anticítera', 'antikythera'] },
  { title: 'Göbekli Tepe', category: 'História & Atualidades', ptKeywords: ['gobekli tepe'] },
  { title: 'Bronze Age collapse', category: 'História & Atualidades', ptKeywords: ['colapso da idade do bronze', 'bronze age collapse'] },
  { title: 'Dyatlov Pass incident', category: 'História & Mistérios', ptKeywords: ['passo dyatlov', 'dyatlov'] },
  { title: 'Wow! signal', category: 'Astronomia & Mistérios', ptKeywords: ['sinal wow', 'wow signal'] },
  { title: 'Dyson sphere', category: 'Astronomia & Espaço', ptKeywords: ['esfera de dyson', 'dyson sphere'] },
  { title: 'Kardashev scale', category: 'Astronomia & Espaço', ptKeywords: ['escala de kardashev', 'kardashev'] },
  { title: 'Great Filter', category: 'Astronomia & Espaço', ptKeywords: ['grande filtro', 'great filter'] },
  { title: 'Dead Internet theory', category: 'Comunidades & Cultura', ptKeywords: ['teoria da internet morta', 'dead internet theory'] },
  { title: 'Mandela effect', category: 'Comunidades & Cultura', ptKeywords: ['efeito mandela', 'mandela effect'] },
  { title: 'Uncanny valley', category: 'Tecnologia & Psicologia', ptKeywords: ['vale da estranheza', 'uncanny valley'] },
  { title: 'Dunning–Kruger effect', category: 'Psicologia & Estudo', ptKeywords: ['efeito dunning kruger', 'dunning kruger'] },
  { title: 'Baader–Meinhof phenomenon', category: 'Psicologia & Estudo', ptKeywords: ['efeito baader meinhof', 'ilusao de frequencia'] },

  // Expansão EN 2: Mais Comunidades, Cantores, Famosos, Games & Cultura Mundial
  { title: 'Tate McRae', category: 'Cantores & Música', ptKeywords: ['tate mcrae'] },
  { title: 'Benson Boone', category: 'Cantores & Música', ptKeywords: ['benson boone'] },
  { title: 'Mitski', category: 'Cantores & Música', ptKeywords: ['mitski'] },
  { title: 'Tv Girl', category: 'Cantores & Música', ptKeywords: ['tv girl'] },
  { title: 'Mac DeMarco', category: 'Cantores & Música', ptKeywords: ['mac demarco'] },
  { title: 'Cigarettes After Sex', category: 'Cantores & Música', ptKeywords: ['cigarettes after sex'] },
  { title: 'Tame Impala', category: 'Cantores & Música', ptKeywords: ['tame impala'] },
  { title: 'Kendrick Lamar–Drake feud', category: 'Cantores & Cultura', ptKeywords: ['treta drake kendrick', 'kendrick drake'] },
  { title: 'Coachella', category: 'Cantores & Cultura', ptKeywords: ['coachella'] },
  { title: 'Rock in Rio', category: 'Cantores & Cultura', ptKeywords: ['rock in rio'] },
  { title: 'Eurovision Song Contest', category: 'Cantores & Cultura', ptKeywords: ['eurovision', 'festival eurovisao'] },
  { title: 'K-pop fandom', category: 'Comunidades & Música', ptKeywords: ['fandom kpop', 'k-pop fandom'] },
  { title: 'ARMY (BTS fandom)', category: 'Comunidades & Música', ptKeywords: ['bts army', 'army bts'] },
  { title: 'Swifties', category: 'Comunidades & Música', ptKeywords: ['swifties', 'fas taylor swift'] },
  { title: 'Otome game', category: 'Games & Comunidades', ptKeywords: ['otome game', 'otome'] },
  { title: 'Cozy game', category: 'Games & Comunidades', ptKeywords: ['cozy game', 'jogos relaxantes'] },
  { title: 'Roguelike', category: 'Games & E-sports', ptKeywords: ['roguelike'] },
  { title: 'Metroidvania', category: 'Games & E-sports', ptKeywords: ['metroidvania'] },
  { title: 'Soulslike', category: 'Games & E-sports', ptKeywords: ['soulslike'] },
  { title: 'Visual novel', category: 'Games & Cultura', ptKeywords: ['visual novel'] },
  { title: 'Gacha game', category: 'Games & Comunidades', ptKeywords: ['gacha', 'gacha game'] },
  { title: 'Esports World Cup', category: 'Games & E-sports', ptKeywords: ['esports world cup'] },
  { title: 'The Game Awards', category: 'Games & E-sports', ptKeywords: ['the game awards', 'tga'] },
  { title: 'Comic-Con', category: 'Comunidades & Cultura', ptKeywords: ['comic con', 'ccxp'] },
  { title: 'Anime Expo', category: 'Comunidades & Anime', ptKeywords: ['anime expo'] },
  { title: 'Letterboxd', category: 'Comunidades & Cinema', ptKeywords: ['letterboxd'] },
  { title: 'Goodreads', category: 'Comunidades & Livros', ptKeywords: ['goodreads'] },
  { title: 'Substack', category: 'Comunidades & Tecnologia', ptKeywords: ['substack'] },
  { title: 'Patreon', category: 'Comunidades & Criadores', ptKeywords: ['patreon'] },
  { title: 'Fan fiction', category: 'Comunidades & Ficção', ptKeywords: ['fanfic', 'fan fiction', 'fanfiction'] },
  { title: 'Archive of Our Own', category: 'Comunidades & Ficção', ptKeywords: ['ao3', 'archive of our own'] },
  { title: 'Worldbuilding', category: 'Comunidades & Ficção', ptKeywords: ['worldbuilding', 'construcao de mundo'] },
  { title: 'Solitude', category: 'Psicologia & Filosofia', ptKeywords: ['solitude'] },
  { title: 'Stoicism', category: 'Filosofia & Estudo', ptKeywords: ['estoicismo', 'stoicism'] },
  { title: 'Flow (psychology)', category: 'Psicologia & Estudo', ptKeywords: ['estado de flow', 'flow psicologia'] },
  { title: 'Fermi paradox', category: 'Astronomia & Mistérios', ptKeywords: ['paradoxo de fermi', 'fermi paradox'] },
  { title: 'Simulation hypothesis', category: 'Filosofia & Ciência', ptKeywords: ['teoria da simulacao', 'simulation hypothesis'] },
  { title: 'Library of Alexandria', category: 'História & Mistérios', ptKeywords: ['biblioteca de alexandria'] },
  { title: 'Atlantis', category: 'História & Mistérios', ptKeywords: ['atlantida', 'atlantis'] },
  { title: 'Bermuda Triangle', category: 'História & Mistérios', ptKeywords: ['triangulo das bermudas'] },
  { title: 'Area 51', category: 'História & Mistérios', ptKeywords: ['area 51'] },
  { title: 'Roswell incident', category: 'História & Mistérios', ptKeywords: ['caso roswell', 'roswell'] },
  { title: 'Machu Picchu', category: 'História & Geografia', ptKeywords: ['machu picchu'] },
  { title: 'Nazca Lines', category: 'História & Mistérios', ptKeywords: ['linhas de nazca', 'nazca lines'] },
  { title: 'Stonehenge', category: 'História & Mistérios', ptKeywords: ['stonehenge'] },
  { title: 'Moai', category: 'História & Mistérios', ptKeywords: ['moai', 'ilha de pascoa'] },
  { title: 'Pompeii', category: 'História & Atualidades', ptKeywords: ['pompeia', 'pompeii'] },
  { title: 'Chernobyl disaster', category: 'História & Atualidades', ptKeywords: ['chernobyl', 'desastre de chernobyl'] },
];

// Corrige typo no título se houver
for (const t of EN_TOPICS) {
  if (t.title === 'Bocci the Rock!') t.title = 'Bocchi the Rock!';
}

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function slug(s) {
  return norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function trimSentence(text, maxLen = 400) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.'));
  return lastDot > 140 ? cut.slice(0, lastDot + 1) : `${cut.trim()}…`;
}

async function fetchEnBatch(titles) {
  const url =
    `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=max&redirects=1&format=json&origin=*&titles=${encodeURIComponent(titles.join('|'))}`;
  const resp = await fetch(url, {
    headers: { 'User-Agent': 'ForjaKaliChatBuilder/1.0 (https://en.wikipedia.org; educational-study-db)' },
  });
  if (!resp.ok) return new Map();
  const data = await resp.json();
  const redirectMap = new Map();
  for (const n of data?.query?.normalized || []) redirectMap.set(n.to, n.from);
  for (const r of data?.query?.redirects || []) {
    const orig = redirectMap.get(r.from) || r.from;
    redirectMap.set(r.to, orig);
  }
  const map = new Map();
  for (const p of Object.values(data?.query?.pages || {})) {
    if (!p || p.missing !== undefined || typeof p.extract !== 'string') continue;
    const shortEn = trimSentence(p.extract, 400);
    if (shortEn.length < 40) continue;
    const origTitle = redirectMap.get(p.title) || p.title;
    map.set(norm(origTitle), {
      enTitle: p.title,
      enExtract: shortEn,
      url: p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/\s+/g, '_'))}`,
    });
    map.set(norm(p.title), {
      enTitle: p.title,
      enExtract: shortEn,
      url: p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/\s+/g, '_'))}`,
    });
  }
  return map;
}

async function translateEnToPt(text) {
  const q = trimSentence(text, 430);
  // 1. FTAPI (grátis, ótima qualidade em português, sem travar em 5k palavras)
  try {
    const url = `https://ftapi.pythonanywhere.com/translate?sl=en&dl=pt&text=${encodeURIComponent(q)}`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'ForjaKaliChatBuilder/1.0' },
    });
    if (resp.ok) {
      const json = await resp.json();
      const translated = json?.['destination-text'];
      if (typeof translated === 'string' && translated.trim().length > 25) {
        return translated.trim();
      }
    }
  } catch {
    // tenta fallback
  }
  // 2. MyMemory (fallback)
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|pt-BR`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'ForjaKaliChatBuilder/1.0' },
    });
    if (resp.ok) {
      const json = await resp.json();
      const translated = json?.responseData?.translatedText;
      if (
        !json?.quotaFinished &&
        typeof translated === 'string' &&
        translated.trim().length > 25 &&
        !/MYMEMORY WARNING/i.test(translated)
      ) {
        return translated.trim();
      }
    }
  } catch {
    // fallback esgotado
  }
  return null;
}

async function main() {
  const outPath = path.resolve('api/_kaliEnWikiSeed.js');
  const map = new Map();

  // Reaproveita traduções já salvas
  if (fs.existsSync(outPath)) {
    try {
      const mod = await import(`file://${outPath}?t=${Date.now()}`);
      if (Array.isArray(mod.KALI_EN_WIKI_SEED)) {
        for (const it of mod.KALI_EN_WIKI_SEED) {
          if (it?.id) map.set(it.id, it);
        }
      }
    } catch {
      // ignora
    }
  }

  const todo = EN_TOPICS.filter((t) => !map.has(`enwiki-${slug(t.title)}`));
  console.log(`Already translated ${map.size}, remaining EN topics: ${todo.length}`);

  // Baixa resumos em inglês em lotes de 20
  const enData = new Map();
  for (let i = 0; i < todo.length; i += 20) {
    const slice = todo.slice(i, i + 20).map((t) => t.title);
    const batch = await fetchEnBatch(slice);
    for (const [k, v] of batch.entries()) enData.set(k, v);
    await new Promise((r) => setTimeout(r, 300));
  }
  console.log(`Fetched EN summaries for ${todo.filter((t) => enData.has(norm(t.title))).length}/${todo.length} topics`);

  let translatedCount = 0;
  let quotaHit = false;
  for (let i = 0; i < todo.length; i++) {
    const item = todo[i];
    const hit = enData.get(norm(item.title));
    if (!hit) continue;
    const ptText = quotaHit ? null : await translateEnToPt(hit.enExtract);
    if (!ptText) {
      if (!quotaHit) {
        console.warn(`Translation stopped/unavailable at #${i + 1} (${item.title}); saving remaining as skipped.`);
        quotaHit = true;
      }
      continue;
    }
    const cleanTitle = hit.enTitle.replace(/\s*\([^)]*\)\s*/g, '').trim();
    const kws = Array.from(new Set([
      norm(cleanTitle),
      norm(hit.enTitle),
      ...(item.ptKeywords || []).map(norm),
    ])).filter((k) => k.length >= 2);
    const entry = {
      id: `enwiki-${slug(item.title)}`,
      category: item.category,
      title: hit.enTitle,
      keywords: kws,
      summary: `**${hit.enTitle}**\n\n${ptText}\n\n*Fonte: Wikipédia em inglês (traduzida automaticamente para português).*`,
      url: hit.url,
      langOrigin: 'en->pt-BR',
    };
    map.set(entry.id, entry);
    translatedCount++;
    if (translatedCount % 10 === 0 || i === todo.length - 1) {
      console.log(`Translated ${translatedCount} (${i + 1}/${todo.length}): ${hit.enTitle}`);
    }
    // Pausa educada para respeitar limite da API gratuita
    await new Promise((r) => setTimeout(r, 250));
  }

  const results = Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const content =
    `// Gerado automaticamente de en.wikipedia.org e traduzido para PT-BR (kali-chat-100m.db)\n` +
    `// Total: ${results.length} artigos internacionais traduzidos e verificados.\n\n` +
    `export const KALI_EN_WIKI_SEED = ${JSON.stringify(results, null, 0)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`Saved ${results.length} translated EN->PT-BR articles to ${outPath} (${(content.length / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
