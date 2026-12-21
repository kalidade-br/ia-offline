import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import initSqlJs from 'sql.js';
import { BASE_LEXICON, EXTRA_PT_VOCABULARY, AUTOCOMPLETE_PHRASES, NGRAM_TRANSITIONS } from './db_data/lexicon_data.mjs';
import { SVG_ASSETS } from './db_data/svg_assets_data.mjs';
import { HTML_RULES, CODE_BLOCKS } from './db_data/html_rules_and_blocks.mjs';
import { GAME_BLUEPRINTS } from './db_data/blueprints_games.mjs';
import { APP_BLUEPRINTS } from './db_data/blueprints_apps.mjs';
import { EXTRA_BLUEPRINTS } from './db_data/blueprints_extras.mjs';
import {
  EXTRA_DEV_LEXICON,
  EXTRA_AUTOCOMPLETE,
  buildWebReferenceRows,
  buildComponentLibraryRows,
} from './db_data/knowledge_expansion.mjs';
import { EXTRA_SVG_ASSETS } from './db_data/svg_assets_extra.mjs';
import { SITE_DOMAINS } from './db_data/site_domains_data.mjs';
import { buildMegaLexiconRows } from './db_data/pt_dictionary_mega.mjs';
import { CHAT_INTENTS, EDIT_COMMANDS, buildKnowledgeRows } from './db_data/chat_and_edits_data.mjs';
import {
  EXTRA_SITE_DOMAINS,
  EXTRA_PRECOMPILED_THEMES,
  buildMegaExpansionLexicon,
} from './db_data/mega_pt_expansion.mjs';
import { RARE_PT_DICTIONARY } from './db_data/rare_pt_dictionary.mjs';
import { trainNeuralClassifier } from './db_data/neural_trainer.mjs';
import { PT_WORD_SEMANTICS, PT_FEATURE_MODULES } from './db_data/pt_word_semantics_data.mjs';
import { PT_COLLOQUIAL_MAP, PT_INTENT_SYNONYMS } from './db_data/pt_deep_lexicon.mjs';
import {
  SUPERBASE_INTENTS,
  SUPERBASE_CONCEPTS,
  SUPERBASE_SYNONYMS,
  SUPERBASE_EVENTS,
  SUPERBASE_APIS,
  SUPERBASE_RELATIONS,
  SUPERBASE_STRATEGIES,
  SUPERBASE_ERROR_FIXES,
  SUPERBASE_COMBINATIONS,
  SUPERBASE_STYLE_MAPPINGS,
  SUPERBASE_EXAMPLES,
} from './db_data/superbase_knowledge.mjs';

function inferPtMorphology(word, norm) {
  // Analisa a forma da palavra em português (radical/lema, classe gramatical, traço morfológico)
  if (norm.length >= 6 && norm.endsWith('mente')) {
    return [norm.slice(0, -5), 'ADVERBIO', 'Advérbio de modo (-mente)'];
  }
  if (norm.length >= 6 && (norm.endsWith('ando') || norm.endsWith('endo') || norm.endsWith('indo'))) {
    const stem = norm.slice(0, -3);
    const vowel = norm.slice(-4, -3);
    return [`${stem}${vowel}r`, 'VERBO', 'Gerúndio (ação contínua)'];
  }
  if (norm.length >= 6 && (norm.endsWith('aram') || norm.endsWith('eram') || norm.endsWith('iram'))) {
    return [`${norm.slice(0, -3)}r`, 'VERBO', 'Pretérito perfeito (3ª pl.)'];
  }
  if (norm.length >= 7 && (norm.endsWith('avam') || norm.endsWith('iam'))) {
    const lemma = norm.endsWith('avam') ? `${norm.slice(0, -4)}ar` : `${norm.slice(0, -3)}ir`;
    return [lemma, 'VERBO', 'Pretérito imperfeito (3ª pl.)'];
  }
  if (norm.length >= 6 && (norm.endsWith('ado') || norm.endsWith('ada') || norm.endsWith('idos') || norm.endsWith('idas') || norm.endsWith('ido') || norm.endsWith('ida'))) {
    const base = norm.replace(/(ados|adas|idos|idas|ado|ada|ido|ida)$/, '');
    const suff = norm.includes('id') ? 'ir' : 'ar';
    return [`${base}${suff}`, 'VERBO/ADJ', 'Particípio passado'];
  }
  if (norm.length >= 5 && (norm.endsWith('cao') || norm.endsWith('sao') || norm.endsWith('coes') || norm.endsWith('soes'))) {
    return [norm, 'SUBSTANTIVO', 'Substantivo de ação/resultado'];
  }
  if (norm.length >= 6 && (norm.endsWith('dade') || norm.endsWith('dades') || norm.endsWith('mento') || norm.endsWith('mentos') || norm.endsWith('ismo') || norm.endsWith('ista'))) {
    return [norm, 'SUBSTANTIVO', 'Substantivo derivado (conceito/qualidade)'];
  }
  if (norm.length >= 6 && (norm.endsWith('avel') || norm.endsWith('ivel') || norm.endsWith('oso') || norm.endsWith('osa') || norm.endsWith('osos') || norm.endsWith('osas') || norm.endsWith('ivo') || norm.endsWith('iva'))) {
    return [norm, 'ADJETIVO', 'Adjetivo qualificativo'];
  }
  if (norm.length >= 5 && (norm.endsWith('ar') || norm.endsWith('er') || norm.endsWith('ir') || norm.endsWith('or'))) {
    return [norm, 'VERBO', 'Infinitivo ou agente'];
  }
  if (norm.length >= 6 && (norm.endsWith('inho') || norm.endsWith('inha') || norm.endsWith('zinhos') || norm.endsWith('zinhas'))) {
    return [norm.replace(/(zinhos|zinhas|inho|inha)$/, ''), 'DIMINUTIVO', 'Diminutivo afetivo/tamanho menor'];
  }
  if (norm.length >= 6 && (norm.endsWith('ao') || norm.endsWith('ona') || norm.endsWith('oes')) && !norm.endsWith('cao') && !norm.endsWith('sao')) {
    return [norm, 'SUBSTANTIVO/AUM', 'Possível aumentativo ou plural -ões'];
  }
  if (norm.length >= 4 && norm.endsWith('s') && !norm.endsWith('ss')) {
    return [norm.slice(0, -1), 'PLURAL', 'Forma plural (provável singular sem -s)'];
  }
  return [norm, 'LEXEMA', 'Forma lexical base do português brasileiro'];
}

function normalizeWord(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escapeHtmlBasic(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const PRECOMPILED_THEMES = EXTRA_PRECOMPILED_THEMES;

async function main() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  db.run(`
    CREATE TABLE lexicon (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT UNIQUE NOT NULL,
      normalized TEXT NOT NULL,
      canonical TEXT NOT NULL,
      pos TEXT NOT NULL,
      intent TEXT,
      weight INTEGER DEFAULT 5
    );
    CREATE INDEX idx_lex_norm ON lexicon(normalized);

    CREATE TABLE autocomplete_phrases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trigger_prefix TEXT NOT NULL,
      full_phrase TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      blueprint_id TEXT NOT NULL,
      frequency INTEGER DEFAULT 1
    );
    CREATE INDEX idx_ac_prefix ON autocomplete_phrases(trigger_prefix);

    CREATE TABLE ngrams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prev_token TEXT NOT NULL,
      next_token TEXT NOT NULL,
      weight INTEGER DEFAULT 1,
      UNIQUE(prev_token, next_token)
    );
    CREATE INDEX idx_ng_prev ON ngrams(prev_token);

    CREATE TABLE html_rules (
      step_order INTEGER PRIMARY KEY,
      rule_key TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      single_file_template TEXT NOT NULL,
      multi_file_template TEXT NOT NULL
    );

    CREATE TABLE svg_assets (
      asset_key TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      category TEXT NOT NULL,
      keywords TEXT NOT NULL,
      width INTEGER NOT NULL,
      height INTEGER NOT NULL,
      svg_markup TEXT NOT NULL,
      data_uri_base64 TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE code_blocks (
      block_key TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      keywords TEXT NOT NULL,
      css_snippet TEXT NOT NULL,
      html_snippet TEXT NOT NULL,
      js_snippet TEXT NOT NULL
    );

    CREATE TABLE app_blueprints (
      blueprint_id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      keywords TEXT NOT NULL,
      description TEXT NOT NULL,
      required_assets TEXT NOT NULL,
      html_body TEXT NOT NULL,
      css_code TEXT NOT NULL,
      js_code TEXT NOT NULL
    );

    CREATE TABLE web_reference (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_name TEXT NOT NULL,
      token TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      snippet TEXT NOT NULL
    );
    CREATE INDEX idx_ref_group ON web_reference(group_name);

    CREATE TABLE component_library (
      component_id TEXT PRIMARY KEY,
      pattern_key TEXT NOT NULL,
      title TEXT NOT NULL,
      theme_key TEXT NOT NULL,
      theme_name TEXT NOT NULL,
      keywords TEXT NOT NULL,
      description TEXT NOT NULL,
      html_code TEXT NOT NULL,
      css_code TEXT NOT NULL,
      js_code TEXT NOT NULL,
      full_example TEXT NOT NULL
    );
    CREATE INDEX idx_comp_pattern ON component_library(pattern_key);

    CREATE TABLE blueprint_variants (
      variant_id TEXT PRIMARY KEY,
      blueprint_id TEXT NOT NULL,
      theme_key TEXT NOT NULL,
      title TEXT NOT NULL,
      single_html TEXT NOT NULL,
      index_html TEXT NOT NULL,
      style_css TEXT NOT NULL,
      script_js TEXT NOT NULL
    );
    CREATE INDEX idx_bv_bp ON blueprint_variants(blueprint_id);

    CREATE TABLE training_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prompt TEXT NOT NULL,
      expanded_prompt TEXT NOT NULL,
      blueprint_id TEXT NOT NULL,
      output_mode TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE site_domains (
      domain_key TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      keywords TEXT NOT NULL,
      theme_id TEXT NOT NULL,
      primary_color TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      bg_color TEXT NOT NULL,
      surface_color TEXT NOT NULL,
      text_color TEXT NOT NULL,
      asset_key TEXT NOT NULL,
      secondary_asset TEXT NOT NULL,
      hero_title TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      cta_primary TEXT NOT NULL,
      cta_secondary TEXT NOT NULL,
      widget_type TEXT NOT NULL,
      section_title TEXT NOT NULL,
      list_title TEXT NOT NULL,
      features_json TEXT NOT NULL,
      items_json TEXT NOT NULL,
      checklist_json TEXT NOT NULL
    );

    CREATE TABLE chat_intents (
      intent_key TEXT PRIMARY KEY,
      patterns TEXT NOT NULL,
      category TEXT NOT NULL,
      responses_json TEXT NOT NULL
    );

    CREATE TABLE edit_commands (
      command_key TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      example_pt TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE pt_knowledge (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      term TEXT NOT NULL,
      description TEXT NOT NULL
    );
    CREATE INDEX idx_know_cat ON pt_knowledge(category);

    CREATE TABLE domain_variants (
      variant_id TEXT PRIMARY KEY,
      domain_key TEXT NOT NULL,
      theme_key TEXT NOT NULL,
      title TEXT NOT NULL,
      single_html TEXT NOT NULL,
      index_html TEXT NOT NULL,
      style_css TEXT NOT NULL,
      script_js TEXT NOT NULL
    );
    CREATE INDEX idx_dv_dom ON domain_variants(domain_key);

    CREATE TABLE pt_dictionary (
      word TEXT PRIMARY KEY,
      normalized TEXT NOT NULL,
      definition TEXT NOT NULL,
      synonyms TEXT NOT NULL,
      rarity TEXT NOT NULL
    );
    CREATE INDEX idx_dict_norm ON pt_dictionary(normalized);

    CREATE TABLE pt_vocab (
      word TEXT PRIMARY KEY,
      normalized TEXT NOT NULL,
      lemma TEXT NOT NULL,
      pos TEXT NOT NULL,
      trait TEXT NOT NULL
    );
    CREATE INDEX idx_vocab_norm ON pt_vocab(normalized);

    CREATE VIEW pt_lemma_map AS
      SELECT word, normalized, lemma, pos, trait FROM pt_vocab;

    CREATE TABLE pt_word_semantics (
      word TEXT PRIMARY KEY,
      normalized TEXT NOT NULL,
      lemma TEXT NOT NULL,
      pos TEXT NOT NULL,
      role TEXT NOT NULL,
      meaning_pt TEXT NOT NULL,
      slot_effect TEXT NOT NULL
    );
    CREATE INDEX idx_ws_norm ON pt_word_semantics(normalized);

    CREATE TABLE pt_feature_modules (
      feature_key TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      keywords TEXT NOT NULL,
      css_code TEXT NOT NULL,
      html_code TEXT NOT NULL,
      js_code TEXT NOT NULL
    );

    CREATE TABLE pt_colloquial_map (
      abbr TEXT PRIMARY KEY,
      normalized TEXT NOT NULL,
      expanded TEXT NOT NULL,
      category TEXT NOT NULL
    );
    CREATE INDEX idx_colloq_norm ON pt_colloquial_map(normalized);

    CREATE TABLE pt_intent_synonyms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      synonym TEXT NOT NULL,
      normalized TEXT NOT NULL,
      target_key TEXT NOT NULL,
      category TEXT NOT NULL
    );
    CREATE INDEX idx_isyn_norm ON pt_intent_synonyms(normalized);

    CREATE TABLE nn_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE nn_weights (
      layer_name TEXT PRIMARY KEY,
      rows INTEGER NOT NULL,
      cols INTEGER NOT NULL,
      data_blob BLOB NOT NULL
    );

    CREATE TABLE nn_examples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL,
      text TEXT NOT NULL
    );

    CREATE TABLE model_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  db.run('BEGIN TRANSACTION');

  const insLex = db.prepare(
    'INSERT OR REPLACE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const [word, canonical, pos, intent, weight] of BASE_LEXICON) {
    insLex.run([word, normalizeWord(word), canonical, pos, intent, weight]);
  }
  for (const [word, intent] of EXTRA_PT_VOCABULARY) {
    const clean = word.replace(/_/g, ' ');
    insLex.run([clean, normalizeWord(clean), clean, 'WORD', intent, intent ? 7 : 3]);
  }
  // Vocabulário adicional de programação, saudações e novos apps sobrescreve com prioridade exata
  for (const [word, canonical, pos, intent, weight] of EXTRA_DEV_LEXICON) {
    insLex.run([word, normalizeWord(word), canonical, pos, intent, weight]);
  }
  // Verbos variados e expressões coloquiais/educadas de criação em português
  const extraBuildVerbs = [
    'faz', 'faze', 'faca', 'faça', 'fazer', 'cria', 'crie', 'criar', 'gera', 'gere', 'gerar',
    'monta', 'monte', 'montar', 'constroi', 'constrói', 'construa', 'construir',
    'desenvolve', 'desenvolva', 'desenvolver', 'programa', 'programe', 'programar',
    'codifica', 'codifique', 'codificar', 'coda', 'code', 'escreve', 'escreva', 'escrever',
    'elabora', 'elabore', 'elaborar', 'prepara', 'prepare', 'preparar',
    'produz', 'produza', 'produzir', 'projeta', 'projete', 'projetar',
    'arquiteta', 'arquitetar', 'desenha', 'desenhe', 'desenhar',
    'inventa', 'invente', 'inventar', 'bola', 'bole', 'bolar',
    'arruma', 'arrume', 'arrumar', 'apronta', 'apronte', 'aprontar',
    'manda', 'mande', 'mandar', 'solta', 'solte', 'soltar',
    'lanca', 'lança', 'lance', 'lancar', 'lançar', 'bota', 'bote', 'botar', 'poe', 'põe', 'ponha',
    'bora', 'vamo', 'vamos', 'consegue', 'pode', 'poderia',
  ];
  for (const v of extraBuildVerbs) {
    insLex.run([v, normalizeWord(v), v, 'VERB', 'ACTION_BUILD', 9]);
  }
  insLex.free();

  // Mescla léxico massivo em português sem sobrescrever intenções específicas de apps/jogos/temas
  const existingIntentRows = db.exec('SELECT normalized, intent FROM lexicon')[0]?.values || [];
  const existingIntents = new Map();
  for (const [normKey, intVal] of existingIntentRows) {
    existingIntents.set(normKey, intVal);
  }
  const insMegaDomain = db.prepare(
    'INSERT OR REPLACE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insMegaIgnore = db.prepare(
    'INSERT OR IGNORE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const [word, canonical, pos, intent, weight] of [...buildMegaLexiconRows(), ...buildMegaExpansionLexicon()]) {
    const norm = normalizeWord(word);
    if (!norm) continue;
    if (intent) {
      const prev = existingIntents.get(norm);
      if (!existingIntents.has(norm) || !prev || prev === 'APP_LANDING') {
        insMegaDomain.run([word, norm, canonical, pos, intent, weight]);
        existingIntents.set(norm, intent);
      }
    } else {
      insMegaIgnore.run([word, norm, canonical, pos, null, weight]);
    }
  }
  insMegaDomain.free();
  insMegaIgnore.free();

  // Popula intenções conversacionais, comandos de edição ao vivo e base de conhecimento técnico
  const insChat = db.prepare(
    'INSERT OR REPLACE INTO chat_intents (intent_key, patterns, category, responses_json) VALUES (?, ?, ?, ?)'
  );
  for (const [k, pat, cat, resps] of CHAT_INTENTS) {
    insChat.run([k, pat, cat, JSON.stringify(resps)]);
  }
  insChat.free();

  const insEdit = db.prepare(
    'INSERT OR REPLACE INTO edit_commands (command_key, category, example_pt, description) VALUES (?, ?, ?, ?)'
  );
  for (const row of EDIT_COMMANDS) {
    insEdit.run(row);
  }
  insEdit.free();

  const insKnow = db.prepare(
    'INSERT INTO pt_knowledge (category, term, description) VALUES (?, ?, ?)'
  );
  for (const row of buildKnowledgeRows()) {
    insKnow.run(row);
  }
  insKnow.free();

  // Dicionário de palavras raras / eruditas do português (com definições reais) + léxico
  const insDict = db.prepare(
    'INSERT OR REPLACE INTO pt_dictionary (word, normalized, definition, synonyms, rarity) VALUES (?, ?, ?, ?, ?)'
  );
  const insRareLex = db.prepare(
    'INSERT OR IGNORE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const [word, def, syn] of RARE_PT_DICTIONARY) {
    const norm = normalizeWord(word);
    insDict.run([word, norm, def, syn, 'Rara / Erudita']);
    insRareLex.run([word, norm, word, 'RARE', null, 5]);
  }
  insDict.free();
  insRareLex.free();

  // Semântica palavra-por-palavra (verbos, conectores "com"/"sem"/"mas"/"para", recursos, temas)
  const insWs = db.prepare(
    'INSERT OR REPLACE INTO pt_word_semantics (word, normalized, lemma, pos, role, meaning_pt, slot_effect) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  for (const [word, lemma, pos, role, meaning, slot] of PT_WORD_SEMANTICS) {
    insWs.run([word, normalizeWord(word), lemma, pos, role, meaning, slot]);
  }
  insWs.free();

  // Módulos reais injetáveis ("com busca", "com avaliações", "com relógio", etc.)
  const insFm = db.prepare(
    'INSERT OR REPLACE INTO pt_feature_modules (feature_key, title, keywords, css_code, html_code, js_code) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const fm of PT_FEATURE_MODULES) {
    insFm.run([fm.feature_key, fm.title, fm.keywords, fm.css, fm.html, fm.js]);
  }
  insFm.free();

  // Gírias, abreviações e correções comuns do PT-BR
  const insColloq = db.prepare(
    'INSERT OR REPLACE INTO pt_colloquial_map (abbr, normalized, expanded, category) VALUES (?, ?, ?, ?)'
  );
  for (const [abbr, expanded, category] of PT_COLLOQUIAL_MAP) {
    insColloq.run([abbr, normalizeWord(abbr), expanded, category]);
  }
  insColloq.free();

  // Sinônimos de intenção (domínios e recursos)
  const insISyn = db.prepare(
    'INSERT INTO pt_intent_synonyms (synonym, normalized, target_key, category) VALUES (?, ?, ?, ?)'
  );
  for (const [synonym, targetKey, category] of PT_INTENT_SYNONYMS) {
    insISyn.run([synonym, normalizeWord(synonym), targetKey, category]);
  }
  insISyn.free();

  // Vocabulário completo REAL em Português Brasileiro (IME-USP: 261 mil+ palavras com análise morfológica em tabela única!)
  const vocabPath = path.resolve('scripts', 'db_data', 'ime_br_words.txt');
  if (fs.existsSync(vocabPath)) {
    const rawWords = fs.readFileSync(vocabPath, 'utf8').split(/\r?\n/);
    const insVocab = db.prepare(
      'INSERT OR IGNORE INTO pt_vocab (word, normalized, lemma, pos, trait) VALUES (?, ?, ?, ?, ?)'
    );
    let loadedVocab = 0;
    for (let i = 0; i < rawWords.length; i++) {
      const w = rawWords[i].trim();
      if (!w) continue;
      const nw = normalizeWord(w);
      const [lemma, pos, trait] = inferPtMorphology(w, nw);
      insVocab.run([w, nw, lemma, pos, trait]);
      loadedVocab++;
    }
    insVocab.free();
    console.log(`Vocabulário + morfologia PT-BR importados (IME-USP): ${loadedVocab} palavras.`);
  }

  // Vocabulário extra: gírias modernas, controles de jogos, posicionamento de tela, confirmações e tipografia
  const extraEverydayWords = [
    ['isso', 'CON', 'PRON'], ['sim', 'ADV', 'ADV'], ['nao', 'ADV', 'ADV'], ['pode', 'VERB', 'ACTION_CONFIRM'],
    ['bora', 'INTJ', 'ACTION_CONFIRM'], ['manda', 'VERB', 'ACTION_CONFIRM'], ['fechou', 'INTJ', 'ACTION_CONFIRM'],
    ['exato', 'ADJ', 'ADJ'], ['exatamente', 'ADV', 'ADV'], ['aham', 'INTJ', 'ACTION_CONFIRM'],
    ['uhum', 'INTJ', 'ACTION_CONFIRM'], ['confirmo', 'VERB', 'ACTION_CONFIRM'], ['beleza', 'INTJ', 'CHAT'],
    ['blz', 'INTJ', 'CHAT'], ['top', 'ADJ', 'ADJ'], ['show', 'INTJ', 'CHAT'],
    ['movimentar', 'VERB', 'GAME_CTRL'], ['movimentacao', 'NOUN', 'GAME_CTRL'], ['movimento', 'NOUN', 'GAME_CTRL'],
    ['mover', 'VERB', 'GAME_CTRL'], ['andar', 'VERB', 'GAME_CTRL'], ['mexer', 'VERB', 'GAME_CTRL'],
    ['esquivar', 'VERB', 'GAME_CTRL'], ['atirar', 'VERB', 'GAME_CTRL'], ['disparar', 'VERB', 'GAME_CTRL'],
    ['pular', 'VERB', 'GAME_CTRL'], ['saltar', 'VERB', 'GAME_CTRL'], ['abaixar', 'VERB', 'GAME_CTRL'],
    ['voar', 'VERB', 'GAME_CTRL'], ['controlar', 'VERB', 'GAME_CTRL'], ['controle', 'NOUN', 'GAME_CTRL'],
    ['controles', 'NOUN', 'GAME_CTRL'], ['direcional', 'NOUN', 'GAME_CTRL'], ['direcionais', 'NOUN', 'GAME_CTRL'],
    ['dpad', 'NOUN', 'GAME_CTRL'], ['joystick', 'NOUN', 'GAME_CTRL'], ['analogico', 'NOUN', 'GAME_CTRL'],
    ['touch', 'ADJ', 'GAME_CTRL'], ['mobile', 'ADJ', 'GAME_CTRL'], ['celular', 'NOUN', 'GAME_CTRL'],
    ['wasd', 'NOUN', 'GAME_CTRL'], ['setas', 'NOUN', 'GAME_CTRL'], ['seta', 'NOUN', 'GAME_CTRL'],
    ['tecla', 'NOUN', 'GAME_CTRL'], ['teclas', 'NOUN', 'GAME_CTRL'], ['espaco', 'NOUN', 'GAME_CTRL'],
    ['boss', 'NOUN', 'GAME_BOSS'], ['chefao', 'NOUN', 'GAME_BOSS'], ['metralhadora', 'NOUN', 'GAME_WEAPON'],
    ['shotgun', 'NOUN', 'GAME_WEAPON'], ['respawn', 'NOUN', 'GAME_CTRL'], ['hitbox', 'NOUN', 'GAME_CTRL'],
    ['fps', 'NOUN', 'GAME_CTRL'], ['hud', 'NOUN', 'GAME_CTRL'], ['gameover', 'NOUN', 'GAME_CTRL'],
    ['canto', 'NOUN', 'UI_POS'], ['inferior', 'ADJ', 'UI_POS'], ['superior', 'ADJ', 'UI_POS'],
    ['embaixo', 'ADV', 'UI_POS'], ['abaixo', 'ADV', 'UI_POS'], ['cima', 'ADV', 'UI_POS'],
    ['acima', 'ADV', 'UI_POS'], ['topo', 'NOUN', 'UI_POS'], ['rodape', 'NOUN', 'UI_POS'],
    ['esquerda', 'NOUN', 'UI_POS'], ['direita', 'NOUN', 'UI_POS'], ['lateral', 'NOUN', 'UI_POS'],
    ['laterais', 'NOUN', 'UI_POS'], ['centro', 'NOUN', 'UI_POS'], ['centralizar', 'VERB', 'UI_STYLE'],
    ['centralizado', 'ADJ', 'UI_STYLE'], ['alinhar', 'VERB', 'UI_STYLE'], ['alinhamento', 'NOUN', 'UI_STYLE'],
    ['negrito', 'NOUN', 'UI_STYLE'], ['bold', 'ADJ', 'UI_STYLE'], ['italico', 'NOUN', 'UI_STYLE'],
    ['sublinhado', 'ADJ', 'UI_STYLE'], ['maiuscula', 'NOUN', 'UI_STYLE'], ['minuscula', 'NOUN', 'UI_STYLE'],
    ['tipografia', 'NOUN', 'UI_STYLE'], ['espacamento', 'NOUN', 'UI_STYLE'], ['padding', 'NOUN', 'UI_STYLE'],
    ['margin', 'NOUN', 'UI_STYLE'], ['flexbox', 'NOUN', 'UI_STYLE'], ['glassmorphism', 'NOUN', 'UI_STYLE'],
    ['responsivo', 'ADJ', 'UI_STYLE'], ['layout', 'NOUN', 'UI_STYLE'], ['pixel', 'NOUN', 'UI_STYLE'],
    ['pixels', 'NOUN', 'UI_STYLE'], ['tela', 'NOUN', 'UI_POS'], ['borda', 'NOUN', 'UI_STYLE'],
    ['sombra', 'NOUN', 'UI_STYLE'], ['gradiente', 'NOUN', 'UI_STYLE'], ['opacidade', 'NOUN', 'UI_STYLE'],
    ['transparencia', 'NOUN', 'UI_STYLE'], ['animacao', 'NOUN', 'UI_STYLE'], ['particula', 'NOUN', 'UI_STYLE'],
    ['particulas', 'NOUN', 'UI_STYLE'], ['parada', 'NOUN', 'COLLOQ'], ['negocio', 'NOUN', 'COLLOQ'],
    ['treco', 'NOUN', 'COLLOQ'], ['bagulho', 'NOUN', 'COLLOQ'], ['zika', 'ADJ', 'COLLOQ'],
    ['brabo', 'ADJ', 'COLLOQ'], ['massa', 'ADJ', 'COLLOQ'], ['daora', 'ADJ', 'COLLOQ'],
    ['maneiro', 'ADJ', 'COLLOQ'], ['sinistro', 'ADJ', 'COLLOQ'], ['firmeza', 'INTJ', 'COLLOQ'],
    ['tranquilo', 'ADJ', 'COLLOQ'], ['suave', 'ADJ', 'COLLOQ'], ['pfv', 'ADV', 'COLLOQ'],
    ['tbm', 'ADV', 'COLLOQ'], ['tmb', 'ADV', 'COLLOQ'], ['msg', 'NOUN', 'COLLOQ'],
    ['btn', 'NOUN', 'COLLOQ'], ['btns', 'NOUN', 'COLLOQ'], ['bg', 'NOUN', 'COLLOQ'],
    ['navbar', 'NOUN', 'UI_STYLE'], ['sidebar', 'NOUN', 'UI_STYLE'], ['modal', 'NOUN', 'UI_STYLE'],
    ['dropdown', 'NOUN', 'UI_STYLE'], ['tooltip', 'NOUN', 'UI_STYLE'], ['slider', 'NOUN', 'UI_STYLE'],
    ['checkbox', 'NOUN', 'UI_STYLE'], ['favicon', 'NOUN', 'UI_STYLE'], ['viewport', 'NOUN', 'UI_STYLE'],
  ];
  const insExtraVocab = db.prepare(
    'INSERT OR IGNORE INTO pt_vocab (word, normalized, lemma, pos, trait) VALUES (?, ?, ?, ?, ?)'
  );
  const insExtraLex = db.prepare(
    'INSERT OR IGNORE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const [w, pos, trait] of extraEverydayWords) {
    const nw = normalizeWord(w);
    insExtraVocab.run([w, nw, nw, pos, trait]);
    insExtraLex.run([w, nw, w, pos, trait.startsWith('ACTION') || trait.startsWith('GAME') || trait.startsWith('UI') ? trait : null, 8]);
  }
  insExtraVocab.free();
  insExtraLex.free();

  // Treina e salva uma Rede Neural Profunda REAL (3 camadas: 32768 → 768 → 256 → 34, >25M parâmetros, Int8 + Momentum + Cosine!)
  console.log('Treinando rede neural profunda local (25M+ parâmetros, 3D Three.js + conversa variada)...');
  const nn = trainNeuralClassifier();
  console.log(
    `Rede neural treinada: ${nn.config.totalParams.toLocaleString('pt-BR')} parâmetros · ${nn.config.sampleCount} exemplos · ${nn.config.numClasses} classes · treino: ${nn.config.trainAccuracy}% · validação (não vista): ${nn.config.valAccuracy}%`
  );

  const insNnCfg = db.prepare('INSERT OR REPLACE INTO nn_config (key, value) VALUES (?, ?)');
  insNnCfg.run(['architecture', nn.config.architecture]);
  insNnCfg.run(['buckets', String(nn.config.buckets)]);
  insNnCfg.run(['h1_size', String(nn.config.h1Size)]);
  insNnCfg.run(['h2_size', String(nn.config.h2Size)]);
  insNnCfg.run(['hidden_size', String(nn.config.h1Size)]);
  insNnCfg.run(['num_classes', String(nn.config.numClasses)]);
  insNnCfg.run(['total_params', String(nn.config.totalParams)]);
  insNnCfg.run(['quantization', nn.config.quantization]);
  insNnCfg.run(['scales_json', JSON.stringify(nn.config.scales)]);
  insNnCfg.run(['labels_json', JSON.stringify(nn.config.labels)]);
  insNnCfg.run(['epochs', String(nn.config.epochs)]);
  insNnCfg.run(['train_accuracy', String(nn.config.trainAccuracy)]);
  insNnCfg.run(['val_accuracy', String(nn.config.valAccuracy)]);
  insNnCfg.free();

  const insW = db.prepare('INSERT OR REPLACE INTO nn_weights (layer_name, rows, cols, data_blob) VALUES (?, ?, ?, ?)');
  const toBytes = (arr) => new Uint8Array(arr.buffer.slice(arr.byteOffset, arr.byteOffset + arr.byteLength));
  insW.run(['W1', nn.config.buckets, nn.config.h1Size, toBytes(nn.weights.W1)]);
  insW.run(['b1', 1, nn.config.h1Size, toBytes(nn.weights.b1)]);
  insW.run(['W2', nn.config.h1Size, nn.config.h2Size, toBytes(nn.weights.W2)]);
  insW.run(['b2', 1, nn.config.h2Size, toBytes(nn.weights.b2)]);
  insW.run(['W3', nn.config.h2Size, nn.config.numClasses, toBytes(nn.weights.W3)]);
  insW.run(['b3', 1, nn.config.numClasses, toBytes(nn.weights.b3)]);
  insW.free();

  const insEx = db.prepare('INSERT INTO nn_examples (label, text) VALUES (?, ?)');
  for (const [lbl, txt] of nn.samples) {
    insEx.run([lbl, txt]);
  }
  insEx.free();

  const domainAutocomplete = [
    ['faz um site bom', 'faz um site bom dia com mensagens e metas', 'Domínios', 'domain_bom_dia', 98],
    ['bom dia', 'faz um site bom dia com mensagens e metas', 'Domínios', 'domain_bom_dia', 96],
    ['boa noite', 'faz um site boa noite com reflexões e descanso', 'Domínios', 'domain_boa_noite', 88],
    ['faz um site para g', 'faz um site para gamer com catálogo e clã', 'Domínios', 'domain_gamer', 99],
    ['gamer', 'faz um site para gamer com catálogo e clã', 'Domínios', 'domain_gamer', 95],
    ['faz um site de a', 'faz um site de academia com ficha de treino', 'Domínios', 'domain_academia', 84],
    ['academia', 'faz um site de academia com ficha de treino', 'Domínios', 'domain_academia', 86],
    ['pet', 'faz um site de pet shop com serviços e banho', 'Domínios', 'domain_pet_shop', 85],
    ['futebol', 'faz um site de futebol com jogos e escalação', 'Domínios', 'domain_futebol', 84],
    ['bolo', 'faz um site de confeitaria e bolos artesanais', 'Domínios', 'domain_confeitaria', 82],
    ['cafe', 'faz um site de cafeteria com menu especial', 'Domínios', 'domain_cafeteria', 81],
    ['barbearia', 'faz um site de barbearia com tabela de cortes', 'Domínios', 'domain_barbearia', 83],
    ['musica', 'faz um site de música com playlists e shows', 'Domínios', 'domain_musica', 82],
    ['foto', 'faz um site de fotografia com pacotes de ensaio', 'Domínios', 'domain_fotografia', 80],
    ['carro', 'faz um site de carros e oficina automotiva', 'Domínios', 'domain_carros', 79],
    ['viagem', 'faz um site de viagens com roteiro e checklist', 'Domínios', 'domain_viagens', 81],
    ['livro', 'faz um site de livros com estante e metas', 'Domínios', 'domain_livros', 78],
    ['amor', 'faz um site romântico com mensagens e memórias', 'Domínios', 'domain_amor', 84],
    ['aniversario', 'faz um site de aniversário com homenagem especial', 'Domínios', 'domain_amor', 82],
    ['tech', 'faz um site de tecnologia e startup SaaS', 'Domínios', 'domain_tecnologia', 80],
    ['planta', 'faz um site de natureza e guia de plantas', 'Domínios', 'domain_natureza', 77],
    ['moda', 'faz um site de moda com coleção e catálogo', 'Domínios', 'domain_moda', 76],
    ['saude', 'faz um site de saúde e clínica médica', 'Domínios', 'domain_saude', 78],
    ['imovel', 'faz um site de imóveis com busca e visitas', 'Domínios', 'domain_imoveis', 79],
    ['filme', 'faz um site de filmes e séries para assistir', 'Domínios', 'domain_filmes', 83],
    ['pizza', 'faz um site de pizzaria com cardápio e pedido', 'Domínios', 'domain_pizzaria', 84],
    ['hamburguer', 'faz um site de hamburgueria artesanal com combos', 'Domínios', 'domain_hamburgueria', 82],
    ['escola', 'faz um site de escola e plano de estudos', 'Domínios', 'domain_escola', 80],
    ['receita', 'faz um site de receitas culinárias práticas', 'Domínios', 'domain_receitas', 81],
    ['evento', 'faz um site de evento e confirmação de presença', 'Domínios', 'domain_eventos', 79],
    ['podcast', 'faz um site de podcast com lista de episódios', 'Domínios', 'domain_podcast', 78],
    ['dentista', 'faz um site de dentista e clínica odontológica', 'Domínios', 'domain_dentista', 77],
    ['salao', 'faz um site de salão de beleza e estética', 'Domínios', 'domain_salao_beleza', 77],
    ['flor', 'faz um site de floricultura e buquês', 'Domínios', 'domain_floricultura', 76],
    ['arte', 'faz um site de artes e ilustrações autorais', 'Domínios', 'domain_artes', 77],
    ['curiosidade', 'faz um site de curiosidades do universo', 'Domínios', 'domain_curiosidades', 78],
    ['troca', 'troca o tema para escuro', 'Edição', 'edit_command', 97],
    ['trocar', 'trocar o tema para básico', 'Edição', 'edit_command', 99],
    ['muda', 'muda a cor principal para azul', 'Edição', 'edit_command', 95],
    ['adiciona', 'adiciona botão de tema claro e escuro', 'Edição', 'edit_command', 92],
    ['separa', 'separa os arquivos html css e js', 'Edição', 'edit_command', 93],
    ['tudo bem', 'oi, tudo bem? o que você sabe fazer?', 'Conversa', 'chat_intent', 90],
    ['faz', 'faz jogo do dino chrome', 'Criação', 'dino_chrome', 100],
    ['cria', 'cria um site para cafeteria no tema básico', 'Criação', 'domain_cafeteria', 99],
    ['gera', 'gera uma calculadora científica em HTML', 'Criação', 'scientific_calc', 96],
    ['monta', 'monta um site para gamer com catálogo', 'Criação', 'domain_gamer', 97],
    ['manda', 'manda um site bom dia com mensagens e metas', 'Criação', 'domain_bom_dia', 95],
    ['bora', 'bora fazer um jogo da cobrinha', 'Criação', 'snake_game', 94],
    ['vamo', 'vamo criar uma tela de login', 'Criação', 'login_page', 92],
    ['programa', 'programa um cronômetro pomodoro', 'Criação', 'pomodoro_timer', 93],
    ['codifica', 'codifica um hello world em HTML', 'Criação', 'hello_world', 94],
    ['prepara', 'prepara um painel financeiro completo', 'Criação', 'finance_dashboard', 91],
    ['elabora', 'elabora um cardápio de pizzaria', 'Criação', 'domain_pizzaria', 90],
    ['inventa', 'inventa um jogo 2048 colorido', 'Criação', 'game_2048', 91],
    ['bola', 'bola uma página de links para bio', 'Criação', 'link_bio', 89],
    ['arruma', 'arruma um site de barbearia', 'Criação', 'domain_barbearia', 88],
    ['bota', 'bota o tema básico no site', 'Edição', 'edit_command', 94],
    ['consegue', 'consegue criar um site de receitas?', 'Criação', 'domain_receitas', 90],
    ['pode', 'pode fazer uma calculadora?', 'Criação', 'scientific_calc', 90],
    ['tem como', 'tem como fazer um jogo do dino?', 'Criação', 'dino_chrome', 91],
    ['como se escreve', 'como se escreve exceção', 'Vocabulário', 'dict_check', 89],
    ['o que significa', 'o que significa efêmero?', 'Vocabulário', 'dict_check', 91],
  ];

  const insPhrase = db.prepare(
    'INSERT OR REPLACE INTO autocomplete_phrases (trigger_prefix, full_phrase, category, blueprint_id, frequency) VALUES (?, ?, ?, ?, ?)'
  );
  for (const [prefix, full, cat, bp, freq] of [...AUTOCOMPLETE_PHRASES, ...EXTRA_AUTOCOMPLETE, ...domainAutocomplete]) {
    insPhrase.run([normalizeWord(prefix), full, cat, bp, freq]);
  }
  insPhrase.free();

  const insNg = db.prepare(
    'INSERT OR IGNORE INTO ngrams (prev_token, next_token, weight) VALUES (?, ?, ?)'
  );
  const extraNgrams = [
    ['hello', 'world', 15], ['hello', 'word', 12], ['ola', 'mundo', 15], ['fazer', 'hello', 10],
    ['fazer', 'contador', 9], ['fazer', 'relogio', 9], ['fazer', 'login', 10], ['fazer', 'loja', 9],
    ['fazer', 'cardapio', 9], ['fazer', 'forca', 8], ['fazer', '2048', 9], ['fazer', 'bateria', 8],
    ['tela', 'de', 10], ['de', 'login', 10], ['contador', 'de', 10], ['de', 'cliques', 10],
    ['relogio', 'digital', 10], ['mini', 'loja', 10], ['loja', 'virtual', 10], ['campo', 'minado', 10],
    ['jogo', '2048', 10], ['de', 'forca', 9], ['de', 'tabuada', 9], ['paleta', 'de', 9],
    ['de', 'cores', 10], ['pagina', 'de', 10], ['de', 'links', 9], ['e', 'cadastro', 9],
    ['site', 'bom', 14], ['bom', 'dia', 15], ['boa', 'noite', 14], ['site', 'para', 12],
    ['para', 'gamer', 15], ['site', 'gamer', 15], ['site', 'de', 13], ['de', 'academia', 12],
    ['de', 'pet', 12], ['pet', 'shop', 13], ['de', 'futebol', 12], ['de', 'confeitaria', 11],
    ['de', 'barbearia', 11], ['de', 'musica', 11], ['de', 'fotografia', 11], ['de', 'viagens', 11],
    ['de', 'carros', 11], ['de', 'livros', 10], ['de', 'filmes', 11], ['de', 'imoveis', 10],
    ['bora', 'fazer', 14], ['bora', 'criar', 13], ['vamo', 'fazer', 13], ['manda', 'um', 14],
    ['manda', 'uma', 12], ['programa', 'um', 12], ['codifica', 'um', 12], ['prepara', 'um', 11],
    ['inventa', 'um', 12], ['bola', 'um', 11], ['consegue', 'criar', 13], ['consegue', 'fazer', 13],
    ['pode', 'fazer', 13], ['pode', 'criar', 12], ['tema', 'basico', 15], ['para', 'basico', 14],
  ];
  for (const [p, n, w] of [...NGRAM_TRANSITIONS, ...extraNgrams]) {
    insNg.run([normalizeWord(p), n, w]);
  }
  insNg.free();

  const insRule = db.prepare(
    'INSERT OR REPLACE INTO html_rules (step_order, rule_key, title, description, single_file_template, multi_file_template) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const row of HTML_RULES) {
    insRule.run(row);
  }
  insRule.free();

  const assetMap = new Map();
  const insAsset = db.prepare(
    'INSERT OR REPLACE INTO svg_assets (asset_key, display_name, category, keywords, width, height, svg_markup, data_uri_base64, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const a of [...SVG_ASSETS, ...EXTRA_SVG_ASSETS]) {
    assetMap.set(a.asset_key, a.data_uri_base64);
    insAsset.run([a.asset_key, a.display_name, a.category, a.keywords, a.width, a.height, a.svg_markup, a.data_uri_base64, a.description]);
  }
  insAsset.free();

  const allDomains = [...SITE_DOMAINS, ...EXTRA_SITE_DOMAINS];
  const insDomain = db.prepare(
    `INSERT OR REPLACE INTO site_domains (
      domain_key, name, keywords, theme_id, primary_color, accent_color, bg_color, surface_color, text_color,
      asset_key, secondary_asset, hero_title, hero_subtitle, cta_primary, cta_secondary, widget_type,
      section_title, list_title, features_json, items_json, checklist_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insDomVar = db.prepare(
    'INSERT OR REPLACE INTO domain_variants (variant_id, domain_key, theme_key, title, single_html, index_html, style_css, script_js) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const d of allDomains) {
    insDomain.run([
      d.domain_key,
      d.name,
      d.keywords,
      d.theme_id,
      d.primary,
      d.accent,
      d.bg,
      d.surface,
      d.text,
      d.asset_key,
      d.secondary_asset,
      d.hero_title,
      d.hero_subtitle,
      d.cta_primary,
      d.cta_secondary,
      d.widget_type,
      d.section_title,
      d.list_title,
      JSON.stringify(d.features),
      JSON.stringify(d.items),
      JSON.stringify(d.checklist),
    ]);

    // Pré-compila cada domínio nos 12 temas completos para consulta instantânea e banco robusto
    const mainUri = assetMap.get(d.asset_key) || '';
    const secUri = assetMap.get(d.secondary_asset) || '';
    for (const [tKey, tName, primary, accent, bg, surface, text] of PRECOMPILED_THEMES) {
      const css = `/* ${d.name} · Tema: ${tName} */\n:root{--primary:${primary};--accent:${accent};--bg:${bg};--surface:${surface};--text:${text}}\n*{box-sizing:border-box;margin:0;padding:0}\nbody{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);line-height:1.6;padding:24px}\n.wrap{max-width:980px;margin:0 auto;display:grid;gap:20px}\n.hero{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:18px;padding:30px;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}\n.card{background:var(--surface);border:1px solid rgba(100,116,139,.2);border-radius:14px;padding:18px}\n.btn{background:var(--primary);color:#fff;border:none;border-radius:10px;padding:10px 18px;font-weight:700;cursor:pointer}`;
      const body = `<main class="wrap"><section class="hero"><div><h1>${escapeHtmlBasic(d.hero_title)}</h1><p>${escapeHtmlBasic(d.hero_subtitle)}</p><button class="btn" id="ctaBtn">${escapeHtmlBasic(d.cta_primary)}</button></div><div>${mainUri ? `<img src="${mainUri}" alt="${escapeHtmlBasic(d.name)}" width="84" height="84"/>` : ''}${secUri ? `<img src="${secUri}" alt="" width="48" height="48"/>` : ''}</div></section><section class="grid">${d.features.map(([ft, fd]) => `<article class="card"><h3>${escapeHtmlBasic(ft)}</h3><p>${escapeHtmlBasic(fd)}</p></article>`).join('')}</section><section class="grid">${d.items.map((it) => `<div class="card">${escapeHtmlBasic(it)}</div>`).join('')}</section></main>`;
      const js = `document.getElementById('ctaBtn')?.addEventListener('click',function(){this.textContent='Explorando '+${JSON.stringify(d.name)};});`;
      const singleHtml = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${escapeHtmlBasic(d.name)}</title><style>${css}</style></head><body>${body}<script>${js}</script></body></html>`;
      const indexHtml = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${escapeHtmlBasic(d.name)}</title><link rel="stylesheet" href="style.css"/></head><body>${body}<script src="script.js"></script></body></html>`;
      insDomVar.run([`${d.domain_key}__${tKey}`, d.domain_key, tKey, `${d.name} (${tName})`, singleHtml, indexHtml, css, js]);
    }
  }
  insDomain.free();
  insDomVar.free();

  const insBlock = db.prepare(
    'INSERT OR REPLACE INTO code_blocks (block_key, title, keywords, css_snippet, html_snippet, js_snippet) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const b of CODE_BLOCKS) {
    insBlock.run([b.block_key, b.title, b.keywords, b.css_snippet, b.html_snippet, b.js_snippet]);
  }
  insBlock.free();

  const allBlueprints = [...GAME_BLUEPRINTS, ...APP_BLUEPRINTS, ...EXTRA_BLUEPRINTS];
  const insBp = db.prepare(
    'INSERT OR REPLACE INTO app_blueprints (blueprint_id, title, category, keywords, description, required_assets, html_body, css_code, js_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const insVar = db.prepare(
    'INSERT OR REPLACE INTO blueprint_variants (variant_id, blueprint_id, theme_key, title, single_html, index_html, style_css, script_js) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );

  for (const bp of allBlueprints) {
    insBp.run([
      bp.blueprint_id,
      bp.title,
      bp.category,
      bp.keywords,
      bp.description,
      bp.required_assets,
      bp.html_body,
      bp.css_code,
      bp.js_code,
    ]);

    // Pré-compila cada aplicação em 6 temas reais com sprites Base64 já embutidos!
    for (const [tKey, tName, primary, accent, bg, surface, text] of PRECOMPILED_THEMES) {
      const resolve = (s) =>
        s
          .replaceAll('{{TITLE}}', bp.title)
          .replaceAll('{{PRIMARY}}', primary)
          .replaceAll('{{ACCENT}}', accent)
          .replaceAll('{{BG}}', bg)
          .replaceAll('{{SURFACE}}', surface)
          .replaceAll('{{TEXT}}', text)
          .replaceAll('{{SOUND_ENABLED}}', 'true')
          .replaceAll('{{STORAGE_ENABLED}}', 'true')
          .replace(/\{\{ASSET_([a-z0-9_]+)\}\}/g, (_, k) => assetMap.get(k) || '');

      const css = `/* ${bp.title} · Tema: ${tName} */\n:root { --primary:${primary}; --accent:${accent}; --bg:${bg}; --surface:${surface}; --text:${text}; }\n* { box-sizing: border-box; margin: 0; padding: 0; }\n\n${resolve(bp.css_code)}`;
      const body = resolve(bp.html_body);
      const js = resolve(bp.js_code);
      const singleHtml = `<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${bp.title}</title>\n  <style>\n${css}\n  </style>\n</head>\n<body>\n${body}\n  <script>\n${js}\n  </script>\n</body>\n</html>`;
      const indexHtml = `<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${bp.title}</title>\n  <link rel="stylesheet" href="style.css" />\n</head>\n<body>\n${body}\n  <script src="script.js"></script>\n</body>\n</html>`;

      insVar.run([`${bp.blueprint_id}__${tKey}`, bp.blueprint_id, tKey, `${bp.title} (${tName})`, singleHtml, indexHtml, css, js]);
    }
  }
  insBp.free();
  insVar.free();

  const insRef = db.prepare(
    'INSERT INTO web_reference (group_name, token, title, description, snippet) VALUES (?, ?, ?, ?, ?)'
  );
  for (const row of buildWebReferenceRows()) {
    insRef.run(row);
  }
  insRef.free();

  const insComp = db.prepare(
    'INSERT OR REPLACE INTO component_library (component_id, pattern_key, title, theme_key, theme_name, keywords, description, html_code, css_code, js_code, full_example) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const row of buildComponentLibraryRows()) {
    insComp.run(row);
  }
  insComp.free();

  // Grafo semântico real conectando palavras, intenções, domínios, recursos e sinônimos!
  db.run(`
    CREATE TABLE IF NOT EXISTS word_connections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      src_word TEXT NOT NULL,
      dst_word TEXT NOT NULL,
      rel_type TEXT NOT NULL,
      weight REAL NOT NULL,
      UNIQUE(src_word, dst_word, rel_type)
    );
    CREATE INDEX IF NOT EXISTS idx_wc_src ON word_connections(src_word);
    CREATE INDEX IF NOT EXISTS idx_wc_dst ON word_connections(dst_word);
  `);

  const insWc = db.prepare(
    'INSERT OR IGNORE INTO word_connections (src_word, dst_word, rel_type, weight) VALUES (?, ?, ?, ?)'
  );
  const addEdge = (a, b, rel, w) => {
    const na = normalizeWord(String(a || '')).replace(/[^a-z0-9_]/g, '');
    const nb = normalizeWord(String(b || '')).replace(/[^a-z0-9_]/g, '');
    if (na.length >= 2 && nb.length >= 2 && na !== nb) {
      insWc.run([na, nb, rel, w]);
    }
  };

  // Conexões de sinônimos e gírias
  for (const [slang, exp] of PT_COLLOQUIAL_MAP) {
    const first = String(exp).split(/\s+/)[0];
    addEdge(slang, first, 'giria_para', 1.0);
    addEdge(first, slang, 'variante_giria', 0.7);
  }
  for (const syn of PT_INTENT_SYNONYMS) {
    const s = syn[0];
    const t = syn[1];
    addEdge(s, t, `sinonimo_${syn[2] || 'geral'}`, 0.95);
    addEdge(t, s, 'sinonimo_reverso', 0.8);
  }
  // Conexões semânticas palavra -> lema / papel / efeito
  for (const row of PT_WORD_SEMANTICS) {
    const w = row[0];
    const lemma = row[1];
    const role = row[3];
    const eff = row[5];
    if (lemma && lemma !== w) addEdge(w, lemma, 'lema', 0.95);
    if (role) addEdge(w, role.toLowerCase(), 'papel', 0.7);
    if (eff && eff !== 'none') addEdge(w, eff.replace(/[:]/g, '_'), 'efeito', 0.9);
  }
  // Co-ocorrência em frases de autocomplete e n-gramas
  for (const [prev, next, w] of NGRAM_TRANSITIONS) {
    addEdge(prev, next, 'transicao', Math.min(1, Number(w || 1) / 10));
  }
  // Conexões de domínios e blueprints (palavras-chave co-ocorrentes no mesmo conceito)
  const connectKeywordCluster = (keywordsStr, targetKey, rel) => {
    const toks = Array.from(new Set(normalizeWord(keywordsStr).split(/[^a-z0-9]+/).filter((t) => t.length >= 3)));
    for (const tok of toks.slice(0, 14)) {
      addEdge(tok, targetKey, rel, 0.88);
    }
    for (let i = 0; i < Math.min(toks.length, 8); i++) {
      for (let j = i + 1; j < Math.min(toks.length, 8); j++) {
        addEdge(toks[i], toks[j], 'conceito_irmao', 0.62);
        addEdge(toks[j], toks[i], 'conceito_irmao', 0.62);
      }
    }
  };
  for (const d of [...SITE_DOMAINS, ...EXTRA_SITE_DOMAINS]) {
    connectKeywordCluster(d.keywords || '', `domain_${d.domain_key}`, 'dominio');
  }
  for (const bp of [...GAME_BLUEPRINTS, ...APP_BLUEPRINTS, ...EXTRA_BLUEPRINTS]) {
    connectKeywordCluster(bp.keywords || '', `bp_${bp.blueprint_id}`, 'blueprint');
  }
  for (const fm of PT_FEATURE_MODULES) {
    connectKeywordCluster(String(fm.keywords || '').replace(/\|/g, ' '), `feat_${fm.feature_key}`, 'recurso');
  }
  // Conexões do dicionário erudito -> sinônimos
  for (const entry of RARE_PT_DICTIONARY) {
    const word = entry[0];
    const syns = String(entry[2] || '').split(/[,;]/).map((s) => s.trim()).filter(Boolean);
    for (const sy of syns) {
      addEdge(word, sy, 'sinonimo_erudito', 0.92);
      addEdge(sy, word, 'sinonimo_erudito', 0.82);
    }
  }
  // Conexões de estilos e limpeza ("somente texto", "sem fonte", "sem css", "sem nada")
  const manualGraph = [
    ['texto', 'somente', 'strip_texto', 1.0],
    ['texto', 'puro', 'strip_texto', 1.0],
    ['fonte', 'padrao', 'strip_fonte', 1.0],
    ['fonte', 'tipografia', 'estilo', 0.9],
    ['css', 'estilo', 'strip_css', 1.0],
    ['css', 'design', 'strip_css', 0.95],
    ['css', 'html', 'strip_css', 0.9],
    ['html', 'puro', 'strip_css', 1.0],
    ['html', 'cru', 'strip_css', 0.95],
    ['sombra', 'borda', 'estilo_visual', 0.8],
    ['cor', 'fundo', 'estilo_visual', 0.9],
    ['cor', 'paleta', 'estilo_visual', 0.95],
    ['chegada', 'vitoria', 'jogo_meta', 1.0],
    ['chegada', 'bandeira', 'jogo_meta', 0.95],
    ['chegada', 'meta', 'jogo_meta', 1.0],
    ['chegada', 'dino', 'jogo_meta', 0.92],
    ['chegada', 'confete', 'jogo_meta', 0.88],
    ['vidas', 'escudo', 'jogo_mecanica', 0.95],
    ['pausa', 'retomar', 'jogo_mecanica', 0.9],
    ['rapido', 'dificil', 'jogo_dificuldade', 0.9],
    ['devagar', 'facil', 'jogo_dificuldade', 0.9],
    ['movimentar', 'controles', 'jogo_controle', 1.0],
    ['mover', 'botoes', 'jogo_controle', 0.95],
    ['andar', 'setas', 'jogo_controle', 0.95],
    ['dpad', 'joystick', 'jogo_controle', 1.0],
    ['touch', 'celular', 'jogo_controle', 0.95],
    ['wasd', 'setas', 'jogo_controle', 1.0],
    ['atirar', 'tiro', 'jogo_controle', 1.0],
    ['boss', 'chefe', 'jogo_mecanica', 1.0],
    ['canto', 'inferior', 'ui_posicao', 0.9],
    ['canto', 'superior', 'ui_posicao', 0.9],
    ['embaixo', 'inferior', 'ui_posicao', 1.0],
    ['acima', 'topo', 'ui_posicao', 1.0],
    ['lateral', 'esquerda', 'ui_posicao', 0.9],
    ['lateral', 'direita', 'ui_posicao', 0.9],
    ['letra', 'texto', 'estilo_texto', 1.0],
    ['texto', 'vermelho', 'estilo_texto', 0.9],
    ['centralizar', 'centro', 'estilo_texto', 1.0],
    ['negrito', 'bold', 'estilo_texto', 1.0],
    ['isso', 'confirmar', 'conversa', 1.0],
    ['bora', 'confirmar', 'conversa', 0.95],
    ['fechou', 'confirmar', 'conversa', 0.95],
    ['pode', 'confirmar', 'conversa', 0.9],
    ['quando', 'evento', 'compilador_acao', 1.0],
    ['clicar', 'evento', 'compilador_acao', 1.0],
    ['apertar', 'tecla', 'compilador_acao', 0.95],
    ['confete', 'festa', 'compilador_acao', 0.9],
    ['sistema', 'login', 'sistema_modulo', 1.0],
    ['sistema', 'moedas', 'sistema_modulo', 1.0],
    ['sistema', 'loja', 'sistema_modulo', 1.0],
    ['sistema', 'ranking', 'sistema_modulo', 1.0],
    ['sistema', 'conquistas', 'sistema_modulo', 1.0],
    ['sistema', 'comentarios', 'sistema_modulo', 1.0],
    ['sistema', 'sorteio', 'sistema_modulo', 1.0],
    ['sistema', 'senha', 'sistema_modulo', 1.0],
  ];
  for (const [a, b, rel, w] of manualGraph) {
    addEdge(a, b, rel, w);
    addEdge(b, a, rel, w * 0.92);
  }
  insWc.free();

  // =========================================================================
  // SUPERBASE DE CAPACIDADES IA WEB (seções 0–24 estruturadas, sem apagar nada!)
  // =========================================================================
  db.run(`
    CREATE TABLE IF NOT EXISTS superbase_intents (
      intent_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      verbs TEXT NOT NULL,
      description TEXT NOT NULL,
      protocol_steps TEXT NOT NULL,
      default_target TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS superbase_concepts (
      concept_id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      keywords TEXT NOT NULL,
      priority INTEGER DEFAULT 5
    );
    CREATE INDEX IF NOT EXISTS idx_sb_conc_cat ON superbase_concepts(category);

    CREATE TABLE IF NOT EXISTS superbase_synonyms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phrase TEXT NOT NULL,
      normalized TEXT NOT NULL,
      canonical_concept TEXT NOT NULL,
      slot_type TEXT NOT NULL,
      weight INTEGER DEFAULT 8,
      UNIQUE(normalized, canonical_concept)
    );
    CREATE INDEX IF NOT EXISTS idx_sb_syn_norm ON superbase_synonyms(normalized);

    CREATE TABLE IF NOT EXISTS superbase_events (
      event_id TEXT PRIMARY KEY,
      domain TEXT NOT NULL,
      label_pt TEXT NOT NULL,
      triggers_pt TEXT NOT NULL,
      js_hooks_json TEXT NOT NULL,
      guard_strategy TEXT NOT NULL,
      example_condition TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS superbase_apis (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT NOT NULL,
      api_name TEXT NOT NULL,
      kind TEXT NOT NULL,
      signature TEXT NOT NULL,
      summary TEXT NOT NULL,
      caveat TEXT NOT NULL,
      UNIQUE(domain, api_name)
    );
    CREATE INDEX IF NOT EXISTS idx_sb_api_dom ON superbase_apis(domain);

    CREATE TABLE IF NOT EXISTS superbase_relations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      src_concept TEXT NOT NULL,
      dst_concept TEXT NOT NULL,
      relation_type TEXT NOT NULL,
      weight INTEGER DEFAULT 8,
      note TEXT NOT NULL,
      UNIQUE(src_concept, dst_concept, relation_type)
    );
    CREATE INDEX IF NOT EXISTS idx_sb_rel_src ON superbase_relations(src_concept);

    CREATE TABLE IF NOT EXISTS superbase_strategies (
      strategy_id TEXT PRIMARY KEY,
      domain TEXT NOT NULL,
      title TEXT NOT NULL,
      protocol_steps_json TEXT NOT NULL,
      preserve_rules TEXT NOT NULL,
      validation_checks TEXT NOT NULL,
      example_template TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS superbase_error_fixes (
      error_id TEXT PRIMARY KEY,
      signature TEXT NOT NULL,
      normalized_sig TEXT NOT NULL,
      category TEXT NOT NULL,
      root_cause TEXT NOT NULL,
      fix_strategy TEXT NOT NULL,
      verification_tip TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sb_err_norm ON superbase_error_fixes(normalized_sig);

    CREATE TABLE IF NOT EXISTS superbase_combinations (
      combo_id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      trigger_id TEXT NOT NULL,
      required_concepts_json TEXT NOT NULL,
      composition_pattern TEXT NOT NULL,
      description TEXT NOT NULL,
      code_blueprint TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sb_combo_trig ON superbase_combinations(trigger_id);

    CREATE TABLE IF NOT EXISTS superbase_style_mappings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      adjective TEXT UNIQUE NOT NULL,
      normalized TEXT NOT NULL,
      visual_props_json TEXT NOT NULL,
      behavior_props_json TEXT NOT NULL,
      audio_hint TEXT NOT NULL,
      description TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sb_style_norm ON superbase_style_mappings(normalized);

    CREATE TABLE IF NOT EXISTS superbase_examples (
      example_id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      prompt_pt TEXT NOT NULL,
      intent_id TEXT NOT NULL,
      trigger_key TEXT NOT NULL,
      actions_json TEXT NOT NULL,
      target_scope TEXT NOT NULL,
      preserve_hint TEXT NOT NULL,
      implementation_notes TEXT NOT NULL,
      code_template TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sb_ex_trig ON superbase_examples(trigger_key);
  `);

  const insSbInt = db.prepare('INSERT OR REPLACE INTO superbase_intents VALUES (?,?,?,?,?,?)');
  for (const r of SUPERBASE_INTENTS) insSbInt.run(r);
  insSbInt.free();

  const insSbConc = db.prepare('INSERT OR REPLACE INTO superbase_concepts VALUES (?,?,?,?,?,?,?)');
  const insSbKnow = db.prepare('INSERT INTO pt_knowledge (category, term, description) VALUES (?,?,?)');
  const insSbLex = db.prepare('INSERT OR IGNORE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?,?,?,?,?,?)');
  const insSbWc = db.prepare('INSERT OR IGNORE INTO word_connections (src_word, dst_word, rel_type, weight) VALUES (?,?,?,?)');
  const addSbEdge = (a, b, rel, w) => {
    const na = normalizeWord(String(a || '')).replace(/[^a-z0-9_]/g, '');
    const nb = normalizeWord(String(b || '')).replace(/[^a-z0-9_]/g, '');
    if (na.length >= 2 && nb.length >= 2 && na !== nb) insSbWc.run([na, nb, rel, w]);
  };

  for (const r of SUPERBASE_CONCEPTS) {
    insSbConc.run(r);
    insSbKnow.run([`Superbase · ${r[1].toUpperCase()}`, r[3], r[4]]);
    for (const kw of String(r[5] || '').split(/\s+/)) {
      const nk = normalizeWord(kw);
      if (nk.length >= 3) {
        insSbLex.run([kw, nk, r[0], 'CONCEPT', `SB_${r[1].toUpperCase()}`, r[6]]);
        addSbEdge(nk, r[0], 'superbase_conceito', 0.92);
      }
    }
  }
  insSbConc.free();

  const insSbSyn = db.prepare('INSERT OR REPLACE INTO superbase_synonyms (phrase, normalized, canonical_concept, slot_type, weight) VALUES (?,?,?,?,?)');
  for (const [phrase, target, slot, weight] of SUPERBASE_SYNONYMS) {
    const norm = normalizeWord(phrase);
    insSbSyn.run([phrase, norm, target, slot, weight]);
    const head = norm.split(/\s+/)[0];
    if (head && head.length >= 3) addSbEdge(head, target, `sb_${slot}`, Math.min(1, weight / 10));
  }
  insSbSyn.free();

  const insSbEvt = db.prepare('INSERT OR REPLACE INTO superbase_events VALUES (?,?,?,?,?,?,?)');
  for (const r of SUPERBASE_EVENTS) {
    insSbEvt.run(r);
    for (const t of String(r[3] || '').split(',')) {
      addSbEdge(t.trim().split(/\s+/)[0], `evt_${r[0]}`, 'sb_evento', 0.95);
    }
  }
  insSbEvt.free();

  const insSbApi = db.prepare('INSERT OR REPLACE INTO superbase_apis (domain, api_name, kind, signature, summary, caveat) VALUES (?,?,?,?,?,?)');
  for (const r of SUPERBASE_APIS) insSbApi.run(r);
  insSbApi.free();

  const insSbRel = db.prepare('INSERT OR REPLACE INTO superbase_relations (src_concept, dst_concept, relation_type, weight, note) VALUES (?,?,?,?,?)');
  for (const r of SUPERBASE_RELATIONS) {
    insSbRel.run(r);
    addSbEdge(r[0], r[1], `sb_${r[2]}`, Math.min(1, r[3] / 10));
  }
  insSbRel.free();

  const insSbStrat = db.prepare('INSERT OR REPLACE INTO superbase_strategies VALUES (?,?,?,?,?,?,?)');
  for (const r of SUPERBASE_STRATEGIES) {
    insSbStrat.run(r);
    insSbKnow.run(['Superbase · Estratégia', r[2], `${r[4]} | Validação: ${r[5]}`]);
  }
  insSbStrat.free();

  const insSbErr = db.prepare('INSERT OR REPLACE INTO superbase_error_fixes VALUES (?,?,?,?,?,?,?)');
  for (const r of SUPERBASE_ERROR_FIXES) {
    insSbErr.run(r);
    insSbKnow.run(['Superbase · Diagnóstico', r[1], `${r[4]} Correção: ${r[5]}`]);
  }
  insSbErr.free();

  const insSbCombo = db.prepare('INSERT OR REPLACE INTO superbase_combinations VALUES (?,?,?,?,?,?,?)');
  for (const r of SUPERBASE_COMBINATIONS) {
    insSbCombo.run(r);
    insSbKnow.run(['Superbase · Composição', r[1], `${r[4]} — ${r[5]}`]);
  }
  insSbCombo.free();

  const insSbStyle = db.prepare('INSERT OR REPLACE INTO superbase_style_mappings (adjective, normalized, visual_props_json, behavior_props_json, audio_hint, description) VALUES (?,?,?,?,?,?)');
  for (const r of SUPERBASE_STYLE_MAPPINGS) {
    insSbStyle.run(r);
    addSbEdge(r[1], `style_${r[1].replace(/\s+/g, '_')}`, 'sb_estilo', 0.9);
  }
  insSbStyle.free();

  const insSbEx = db.prepare('INSERT OR REPLACE INTO superbase_examples VALUES (?,?,?,?,?,?,?,?,?,?)');
  for (const r of SUPERBASE_EXAMPLES) insSbEx.run(r);
  insSbEx.free();

  insSbKnow.free();
  insSbLex.free();
  insSbWc.free();

  db.run("INSERT OR REPLACE INTO model_meta (key, value) VALUES ('model_name', 'Forja-PT Profunda 25M+ Superbase Generalista')");
  db.run("INSERT OR REPLACE INTO model_meta (key, value) VALUES ('db_schema_version', 'v10-superbase-generalist')");
  db.run("INSERT OR REPLACE INTO model_meta (key, value) VALUES ('language', 'pt-BR')");
  db.run("INSERT OR REPLACE INTO model_meta (key, value) VALUES ('built_at', ?)", [new Date().toISOString()]);

  db.run('COMMIT');
  db.run('VACUUM');

  const counts = {};
  for (const t of [
    'lexicon',
    'autocomplete_phrases',
    'ngrams',
    'html_rules',
    'svg_assets',
    'site_domains',
    'domain_variants',
    'chat_intents',
    'edit_commands',
    'pt_knowledge',
    'pt_dictionary',
    'pt_vocab',
    'pt_word_semantics',
    'pt_lemma_map',
    'pt_feature_modules',
    'pt_colloquial_map',
    'pt_intent_synonyms',
    'nn_examples',
    'code_blocks',
    'app_blueprints',
    'blueprint_variants',
    'web_reference',
    'component_library',
    'word_connections',
    'superbase_intents',
    'superbase_concepts',
    'superbase_synonyms',
    'superbase_events',
    'superbase_apis',
    'superbase_relations',
    'superbase_strategies',
    'superbase_error_fixes',
    'superbase_combinations',
    'superbase_style_mappings',
    'superbase_examples',
  ]) {
    counts[t] = db.exec(`SELECT COUNT(*) FROM ${t}`)[0].values[0][0];
  }

  const outPath = path.resolve('public', 'forjadb_pt.db');
  const gzPath = path.resolve('public', 'forjadb_pt.db.gz');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const binary = db.export();
  const rawBuf = Buffer.from(binary);
  const gzBuf = gzipSync(rawBuf, { level: 9 });
  fs.writeFileSync(gzPath, gzBuf);

  // Só mantém .db bruto em public/ se estiver abaixo do limite HTTP de 30 MB
  if (rawBuf.length < 30 * 1024 * 1024) {
    fs.writeFileSync(outPath, rawBuf);
    console.log('Banco SQLite bruto salvo em:', outPath);
  } else if (fs.existsSync(outPath)) {
    fs.unlinkSync(outPath);
    console.log('Removido .db bruto > 30 MB; usando apenas forjadb_pt.db.gz compacto para evitar limite HTTP.');
  }

  console.log('Banco compactado gerado em:', gzPath);
  console.log('Tamanho bruto (em memória no navegador):', (rawBuf.length / (1024 * 1024)).toFixed(2), 'MB');
  console.log('Tamanho transferido (.db.gz):', (gzBuf.length / (1024 * 1024)).toFixed(2), 'MB');
  console.log('Registros:', counts);

  db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
