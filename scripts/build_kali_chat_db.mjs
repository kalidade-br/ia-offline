import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import initSqlJs from 'sql.js';
import { IRREGULAR_VERBS, ONOMATOPOEIAS, CORE_CONCEPTS, normalizePtChat } from '../api/_ptMorphologyEngine.js';
import { KALI_ARTICLES, CLASSIC_STORIES, JOKES, RIDDLES } from '../api/_kaliKnowledgeBase.js';
import { KALI_WIKI_SEED } from '../api/_kaliWikiSeed.js';
import { KALI_EN_WIKI_SEED } from '../api/_kaliEnWikiSeed.js';

async function main() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  db.run(`
    CREATE TABLE model_meta (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    CREATE TABLE verb_forms (
      form TEXT PRIMARY KEY,
      lemma TEXT,
      tense_person TEXT,
      meaning_pt TEXT,
      note TEXT
    );
    CREATE TABLE onomatopoeias (
      sound TEXT PRIMARY KEY,
      meaning_pt TEXT,
      origin TEXT,
      reply_pt TEXT
    );
    CREATE TABLE core_concepts (
      word TEXT PRIMARY KEY,
      pos TEXT,
      domain TEXT,
      meaning_pt TEXT,
      label TEXT
    );
    CREATE TABLE encyclopedia (
      id TEXT PRIMARY KEY,
      category TEXT,
      title TEXT,
      keywords TEXT,
      summary_pt TEXT
    );
    CREATE TABLE stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      keywords TEXT,
      body_pt TEXT
    );
    CREATE TABLE humor (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kind TEXT,
      prompt_pt TEXT,
      answer_pt TEXT
    );
    CREATE TABLE wiki_cache (
      query_norm TEXT PRIMARY KEY,
      title TEXT,
      extract_pt TEXT,
      url TEXT,
      cached_at INTEGER
    );
  `);

  db.run('INSERT INTO model_meta VALUES (?, ?)', ['model_id', 'kali-chat-100m.db']);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['model_name', 'Kali Chat 100M']);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['mode', 'conversation_only_no_code']);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['api_endpoint', '/api/kali-chat.js']);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['articles_curated', String(KALI_ARTICLES.length)]);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['articles_wikipedia_seed', String(KALI_WIKI_SEED.length)]);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['articles_en_translated', String(KALI_EN_WIKI_SEED.length)]);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['articles_total', String(KALI_ARTICLES.length + KALI_WIKI_SEED.length + KALI_EN_WIKI_SEED.length)]);
  db.run('INSERT INTO model_meta VALUES (?, ?)', ['built_at', new Date().toISOString()]);

  const insVerb = db.prepare('INSERT OR REPLACE INTO verb_forms VALUES (?, ?, ?, ?, ?)');
  for (const [form, [lemma, tense, meaning, note]] of Object.entries(IRREGULAR_VERBS)) {
    insVerb.run([form, lemma, tense, meaning, note]);
  }
  insVerb.free();

  const insSound = db.prepare('INSERT OR REPLACE INTO onomatopoeias VALUES (?, ?, ?, ?)');
  for (const [sound, data] of Object.entries(ONOMATOPOEIAS)) {
    insSound.run([sound, data.meaning, data.origin, data.reply]);
  }
  insSound.free();

  const insConcept = db.prepare('INSERT OR REPLACE INTO core_concepts VALUES (?, ?, ?, ?, ?)');
  for (const [word, c] of Object.entries(CORE_CONCEPTS)) {
    insConcept.run([word, c.pos, c.domain, c.meaning, c.label]);
  }
  insConcept.free();

  const insArt = db.prepare('INSERT OR REPLACE INTO encyclopedia VALUES (?, ?, ?, ?, ?)');
  for (const a of KALI_ARTICLES) {
    insArt.run([a.id, a.category, a.title, a.keywords.join(', '), a.summary]);
  }
  for (const w of KALI_WIKI_SEED) {
    insArt.run([w.id, w.category, w.title, w.keywords.join(', '), w.summary]);
  }
  for (const e of KALI_EN_WIKI_SEED) {
    insArt.run([e.id, e.category, e.title, e.keywords.join(', '), e.summary]);
  }
  insArt.free();

  const insStory = db.prepare('INSERT INTO stories (title, keywords, body_pt) VALUES (?, ?, ?)');
  for (const s of CLASSIC_STORIES) {
    insStory.run([s.title, s.keys.join(', '), s.text]);
  }
  insStory.free();

  const insHumor = db.prepare('INSERT INTO humor (kind, prompt_pt, answer_pt) VALUES (?, ?, ?)');
  for (const j of JOKES) {
    insHumor.run(['piada', j, '']);
  }
  for (const r of RIDDLES) {
    insHumor.run(['charada', r.q, r.a]);
  }
  insHumor.free();

  // Pré-indexa todos os resumos reais da Wikipédia PT-BR no wiki_cache
  const now = Date.now();
  const insWiki = db.prepare('INSERT OR REPLACE INTO wiki_cache VALUES (?, ?, ?, ?, ?)');
  for (const w of KALI_WIKI_SEED) {
    const cleanExtract = w.summary
      .replace(/^\*\*[^*]+\*\*\s*\n\n/, '')
      .replace(/\n\n\*Fonte:[\s\S]*$/, '')
      .trim();
    insWiki.run([normalizePtChat(w.title), w.title, cleanExtract, w.url || '', now]);
  }
  for (const e of KALI_EN_WIKI_SEED) {
    const cleanExtract = e.summary
      .replace(/^\*\*[^*]+\*\*\s*\n\n/, '')
      .replace(/\n\n\*Fonte:[\s\S]*$/, '')
      .trim();
    insWiki.run([normalizePtChat(e.title), e.title, cleanExtract, e.url || '', now]);
  }
  insWiki.free();

  const rawBytes = db.export();
  const gzBytes = gzipSync(Buffer.from(rawBytes), { level: 9 });
  const outPath = path.resolve('public/kali_chat_pt.db.gz');
  fs.writeFileSync(outPath, gzBytes);

  const totalArticles = KALI_ARTICLES.length + KALI_WIKI_SEED.length + KALI_EN_WIKI_SEED.length;
  console.log(`Built ${outPath}: raw=${(rawBytes.byteLength / 1024).toFixed(1)} KB, gz=${(gzBytes.byteLength / 1024).toFixed(1)} KB`);
  console.log(
    `Counts: verbs=${Object.keys(IRREGULAR_VERBS).length}, sounds=${Object.keys(ONOMATOPOEIAS).length}, concepts=${Object.keys(CORE_CONCEPTS).length}, curated=${KALI_ARTICLES.length}, wikiSeed=${KALI_WIKI_SEED.length}, enTranslated=${KALI_EN_WIKI_SEED.length}, totalArticles=${totalArticles}, stories=${CLASSIC_STORIES.length}, humor=${JOKES.length + RIDDLES.length}`
  );
  db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
