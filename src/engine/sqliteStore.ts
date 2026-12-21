import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import type {
  BlueprintSummary,
  DatabaseStats,
  HtmlRuleRecord,
  SvgAssetRecord,
} from '../types';
import { localNN } from './neuralNet';
import { resetDeepResolverCache } from './ptDeepResolver';

const IDB_NAME = 'forja_sqlite_store';
const IDB_STORE = 'db_blobs';
const IDB_KEY = 'active_forjadb_pt';

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readSavedDb(): Promise<Uint8Array | null> {
  try {
    const idb = await openIdb();
    return await new Promise((resolve) => {
      const tx = idb.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => resolve(req.result instanceof Uint8Array ? req.result : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeSavedDb(bytes: Uint8Array): Promise<void> {
  try {
    const idb = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = idb.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(bytes, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignora falha silenciosa de IndexedDB (ex.: janela privada restrita)
  }
}

async function clearSavedDb(): Promise<void> {
  try {
    const idb = await openIdb();
    await new Promise<void>((resolve) => {
      const tx = idb.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // noop
  }
}

export function normalizePt(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

async function loadSqlJs(): Promise<SqlJsStatic> {
  const candidates = [sqlWasmUrl, '/sql-wasm-browser.wasm'];
  for (const url of candidates) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) continue;
      const buf = new Uint8Array(await resp.arrayBuffer());
      // Valida magic bytes WASM: 0x00 0x61 0x73 0x6d ("\0asm")
      if (
        buf.byteLength >= 4 &&
        buf[0] === 0x00 &&
        buf[1] === 0x61 &&
        buf[2] === 0x73 &&
        buf[3] === 0x6d
      ) {
        return await initSqlJs({
          wasmBinary: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
        });
      }
    } catch {
      // Tenta próximo caminho candidato
    }
  }
  throw new Error(
    'Não foi possível carregar o módulo WebAssembly do SQLite (sql-wasm-browser.wasm).'
  );
}

const SQLITE_MAGIC = 'SQLite format 3';

function isSqliteBytes(buf: Uint8Array): boolean {
  if (buf.byteLength < 16) return false;
  for (let i = 0; i < SQLITE_MAGIC.length; i++) {
    if (buf[i] !== SQLITE_MAGIC.charCodeAt(i)) return false;
  }
  return true;
}

function isGzipBytes(buf: Uint8Array): boolean {
  return buf.byteLength >= 2 && buf[0] === 0x1f && buf[1] === 0x8b;
}

async function gunzipBytes(gz: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Navegador sem suporte a DecompressionStream.');
  }
  const ab = new ArrayBuffer(gz.byteLength);
  new Uint8Array(ab).set(gz);
  const ds = new DecompressionStream('gzip');
  const stream = new Blob([ab]).stream().pipeThrough(ds);
  const out = await new Response(stream).arrayBuffer();
  return new Uint8Array(out);
}

async function fetchDefaultDbBytes(cacheMode: RequestCache = 'default'): Promise<Uint8Array> {
  const candidates = ['/forjadb_pt.db.gz', '/forjadb_pt.db'];
  let lastError = 'Arquivo do banco local não encontrado.';

  for (const url of candidates) {
    try {
      const resp = await fetch(url, { cache: cacheMode });
      if (!resp.ok) {
        lastError = `${url} retornou HTTP ${resp.status}`;
        continue;
      }
      const raw = new Uint8Array(await resp.arrayBuffer());
      const bytes = isGzipBytes(raw) ? await gunzipBytes(raw) : raw;
      if (isSqliteBytes(bytes)) {
        return bytes;
      }
      lastError = `${url} não contém um banco SQLite válido.`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  throw new Error(`Não foi possível carregar o arquivo local forjadb_pt.db (${lastError})`);
}

export class ForjaDatabase {
  private SQL: SqlJsStatic | null = null;
  public db: Database | null = null;
  public lastByteSize = 0;

  async init(): Promise<DatabaseStats> {
    if (!this.SQL) {
      this.SQL = await loadSqlJs();
    }

    const saved = await readSavedDb();
    if (saved && saved.byteLength > 1000 && isSqliteBytes(saved)) {
      try {
        const candidate = new this.SQL.Database(saved);
        // Valida que é a versão mais recente do banco com todas as tabelas inteligentes
        candidate.exec('SELECT COUNT(*) FROM app_blueprints');
        candidate.exec('SELECT COUNT(*) FROM component_library');
        candidate.exec('SELECT COUNT(*) FROM blueprint_variants');
        candidate.exec('SELECT COUNT(*) FROM site_domains');
        candidate.exec('SELECT COUNT(*) FROM domain_variants');
        candidate.exec('SELECT COUNT(*) FROM chat_intents');
        candidate.exec('SELECT COUNT(*) FROM edit_commands');
        candidate.exec('SELECT COUNT(*) FROM pt_knowledge');
        candidate.exec('SELECT COUNT(*) FROM pt_dictionary');
        candidate.exec('SELECT COUNT(*) FROM pt_vocab');
        candidate.exec('SELECT COUNT(*) FROM pt_word_semantics');
        candidate.exec('SELECT COUNT(*) FROM pt_lemma_map');
        candidate.exec('SELECT COUNT(*) FROM pt_feature_modules');
        candidate.exec('SELECT COUNT(*) FROM pt_colloquial_map');
        candidate.exec('SELECT COUNT(*) FROM pt_intent_synonyms');
        candidate.exec('SELECT COUNT(*) FROM nn_weights');
        candidate.exec('SELECT COUNT(*) FROM nn_examples');
        candidate.exec('SELECT COUNT(*) FROM word_connections');
        candidate.exec('SELECT COUNT(*) FROM superbase_concepts');
        candidate.exec('SELECT COUNT(*) FROM superbase_combinations');
        candidate.exec('SELECT COUNT(*) FROM superbase_synonyms');
        const verRes = candidate.exec("SELECT value FROM model_meta WHERE key = 'db_schema_version'");
        const ver = String(verRes[0]?.values[0]?.[0] ?? '');
        if (ver !== 'v10-superbase-generalist') {
          throw new Error('Versão antiga do banco em cache.');
        }
        this.db = candidate;
        this.lastByteSize = saved.byteLength;
        this.reapplyLocalTraining();
        localNN.reset();
        resetDeepResolverCache();
        return this.getStats();
      } catch {
        await clearSavedDb();
      }
    }

    const buf = await fetchDefaultDbBytes('no-cache');
    this.db = new this.SQL.Database(buf);
    this.lastByteSize = buf.byteLength;
    this.reapplyLocalTraining();
    localNN.reset();
    resetDeepResolverCache();
    return this.getStats();
  }

  private ensureDb(): Database {
    if (!this.db) throw new Error('Banco de dados .db ainda não carregado.');
    return this.db;
  }

  async persist(): Promise<void> {
    const db = this.ensureDb();
    const bytes = db.export();
    this.lastByteSize = bytes.byteLength;
    await writeSavedDb(bytes);
  }

  exportBytes(): Uint8Array {
    const db = this.ensureDb();
    const bytes = db.export();
    this.lastByteSize = bytes.byteLength;
    return bytes;
  }

  async importBytes(bytes: Uint8Array): Promise<DatabaseStats> {
    if (!this.SQL) {
      this.SQL = await loadSqlJs();
    }
    const raw = isGzipBytes(bytes) ? await gunzipBytes(bytes) : bytes;
    if (!isSqliteBytes(raw)) {
      throw new Error('O arquivo selecionado não é um banco SQLite (.db) válido.');
    }
    const candidate = new this.SQL.Database(raw);
    // Verifica tabelas mínimas
    candidate.exec('SELECT COUNT(*) FROM lexicon');
    candidate.exec('SELECT COUNT(*) FROM app_blueprints');
    this.db?.close();
    this.db = candidate;
    this.lastByteSize = raw.byteLength;
    await writeSavedDb(raw);
    localNN.reset();
    resetDeepResolverCache();
    return this.getStats();
  }

  async resetToDefault(): Promise<DatabaseStats> {
    await clearSavedDb();
    if (!this.SQL) {
      this.SQL = await loadSqlJs();
    }
    const buf = await fetchDefaultDbBytes('no-store');
    this.db?.close();
    this.db = new this.SQL.Database(buf);
    this.lastByteSize = buf.byteLength;
    localNN.reset();
    resetDeepResolverCache();
    return this.getStats();
  }

  queryRows<T = Record<string, unknown>>(sql: string, params: (string | number | null)[] = []): T[] {
    const db = this.ensureDb();
    const stmt = db.prepare(sql);
    try {
      stmt.bind(params);
      const rows: T[] = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject() as T);
      }
      return rows;
    } finally {
      stmt.free();
    }
  }

  getStats(): DatabaseStats {
    const count = (table: string): number => {
      try {
        const res = this.ensureDb().exec(`SELECT COUNT(*) FROM ${table}`);
        return Number(res[0]?.values[0]?.[0] ?? 0);
      } catch {
        return 0;
      }
    };
    return {
      fileSizeBytes: this.lastByteSize,
      lexiconCount: count('lexicon'),
      phrasesCount: count('autocomplete_phrases'),
      ngramsCount: count('ngrams'),
      htmlRulesCount: count('html_rules'),
      svgAssetsCount: count('svg_assets'),
      blueprintsCount: count('app_blueprints'),
      codeBlocksCount: count('code_blocks'),
      historyCount: count('training_history'),
      variantsCount: count('blueprint_variants'),
      componentsCount: count('component_library'),
      referenceCount: count('web_reference'),
      domainsCount: count('site_domains'),
      domainVariantsCount: count('domain_variants'),
      chatIntentsCount: count('chat_intents'),
      editCommandsCount: count('edit_commands'),
      knowledgeCount: count('pt_knowledge'),
      dictionaryCount: count('pt_dictionary'),
      vocabCount: count('pt_vocab'),
      semanticCount: count('pt_word_semantics'),
      lemmaCount: count('pt_lemma_map'),
      featureModulesCount: count('pt_feature_modules'),
      colloquialCount: count('pt_colloquial_map'),
      intentSynonymsCount: count('pt_intent_synonyms'),
      nnExamplesCount: count('nn_examples'),
      nnTotalParams: (() => {
        try {
          const r = this.ensureDb().exec("SELECT value FROM nn_config WHERE key = 'total_params'");
          return Number(r[0]?.values[0]?.[0] ?? 0);
        } catch {
          return 0;
        }
      })(),
      nnAccuracy: (() => {
        try {
          const r = this.ensureDb().exec("SELECT value FROM nn_config WHERE key = 'train_accuracy'");
          return Number(r[0]?.values[0]?.[0] ?? 0);
        } catch {
          return 0;
        }
      })(),
      nnValAccuracy: (() => {
        try {
          const r = this.ensureDb().exec("SELECT value FROM nn_config WHERE key = 'val_accuracy'");
          return Number(r[0]?.values[0]?.[0] ?? 0);
        } catch {
          return 0;
        }
      })(),
      superbaseConceptsCount: count('superbase_concepts'),
      superbaseSynonymsCount: count('superbase_synonyms'),
      superbaseIntentsCount: count('superbase_intents'),
      superbaseEventsCount: count('superbase_events'),
      superbaseApisCount: count('superbase_apis'),
      superbaseRelationsCount: count('superbase_relations'),
      superbaseStrategiesCount: count('superbase_strategies'),
      superbaseErrorsCount: count('superbase_error_fixes'),
      superbaseCombosCount: count('superbase_combinations'),
      superbaseStylesCount: count('superbase_style_mappings'),
      superbaseExamplesCount: count('superbase_examples'),
      wordConnectionsCount: count('word_connections'),
    };
  }

  getBlueprints(): BlueprintSummary[] {
    return this.queryRows<BlueprintSummary>(
      'SELECT blueprint_id, title, category, keywords, description, required_assets FROM app_blueprints ORDER BY category, title'
    );
  }

  getAssets(): SvgAssetRecord[] {
    return this.queryRows<SvgAssetRecord>(
      'SELECT asset_key, display_name, category, keywords, width, height, svg_markup, data_uri_base64, description FROM svg_assets ORDER BY category, display_name'
    );
  }

  getHtmlRules(): HtmlRuleRecord[] {
    return this.queryRows<HtmlRuleRecord>(
      'SELECT step_order, rule_key, title, description, single_file_template, multi_file_template FROM html_rules ORDER BY step_order ASC'
    );
  }

  private readLocalTraining(): {
    words: { word: string; canonical: string; intent: string }[];
    phrases: { prefix: string; fullPhrase: string; category: string; blueprintId: string }[];
    assets: SvgAssetRecord[];
  } {
    try {
      const raw = localStorage.getItem('forja_user_training_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          words: Array.isArray(parsed.words) ? parsed.words : [],
          phrases: Array.isArray(parsed.phrases) ? parsed.phrases : [],
          assets: Array.isArray(parsed.assets) ? parsed.assets : [],
        };
      }
    } catch {
      // noop
    }
    return { words: [], phrases: [], assets: [] };
  }

  private saveLocalTraining(data: {
    words: { word: string; canonical: string; intent: string }[];
    phrases: { prefix: string; fullPhrase: string; category: string; blueprintId: string }[];
    assets: SvgAssetRecord[];
  }): void {
    try {
      localStorage.setItem('forja_user_training_v1', JSON.stringify(data));
    } catch {
      // noop
    }
  }

  private reapplyLocalTraining(): void {
    if (!this.db) return;
    const saved = this.readLocalTraining();
    for (const w of saved.words) {
      const clean = w.word.trim().toLowerCase();
      this.db.run(
        'INSERT OR REPLACE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?, ?, ?, ?, ?, ?)',
        [clean, normalizePt(clean), w.canonical.trim().toLowerCase() || clean, 'USER', w.intent || null, 14]
      );
    }
    for (const p of saved.phrases) {
      this.db.run(
        'INSERT OR REPLACE INTO autocomplete_phrases (trigger_prefix, full_phrase, category, blueprint_id, frequency) VALUES (?, ?, ?, ?, ?)',
        [normalizePt(p.prefix), p.fullPhrase.trim(), p.category, p.blueprintId, 110]
      );
    }
    for (const a of saved.assets) {
      this.db.run(
        'INSERT OR REPLACE INTO svg_assets (asset_key, display_name, category, keywords, width, height, svg_markup, data_uri_base64, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [a.asset_key, a.display_name, a.category, a.keywords, a.width, a.height, a.svg_markup, a.data_uri_base64, a.description]
      );
    }
  }

  async trainWord(word: string, canonical: string, intent: string): Promise<void> {
    const db = this.ensureDb();
    const clean = word.trim().toLowerCase();
    const norm = normalizePt(clean);
    db.run(
      'INSERT OR REPLACE INTO lexicon (word, normalized, canonical, pos, intent, weight) VALUES (?, ?, ?, ?, ?, ?)',
      [clean, norm, canonical.trim().toLowerCase() || clean, 'USER', intent || null, 14]
    );
    const local = this.readLocalTraining();
    local.words = [...local.words.filter((x) => normalizePt(x.word) !== norm), { word: clean, canonical, intent }];
    this.saveLocalTraining(local);
    await this.persist();
  }

  async trainPhrase(prefix: string, fullPhrase: string, category: string, blueprintId: string): Promise<void> {
    const db = this.ensureDb();
    db.run(
      'INSERT OR REPLACE INTO autocomplete_phrases (trigger_prefix, full_phrase, category, blueprint_id, frequency) VALUES (?, ?, ?, ?, ?)',
      [normalizePt(prefix), fullPhrase.trim(), category, blueprintId, 110]
    );
    const local = this.readLocalTraining();
    local.phrases = [...local.phrases.filter((x) => normalizePt(x.fullPhrase) !== normalizePt(fullPhrase)), { prefix, fullPhrase, category, blueprintId }];
    this.saveLocalTraining(local);
    await this.persist();
  }

  async saveSvgAsset(asset: SvgAssetRecord): Promise<void> {
    const db = this.ensureDb();
    db.run(
      'INSERT OR REPLACE INTO svg_assets (asset_key, display_name, category, keywords, width, height, svg_markup, data_uri_base64, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        asset.asset_key,
        asset.display_name,
        asset.category,
        asset.keywords,
        asset.width,
        asset.height,
        asset.svg_markup,
        asset.data_uri_base64,
        asset.description,
      ]
    );
    const local = this.readLocalTraining();
    local.assets = [...local.assets.filter((x) => x.asset_key !== asset.asset_key), asset];
    this.saveLocalTraining(local);
    await this.persist();
  }

  async logGeneration(prompt: string, expanded: string, blueprintId: string, mode: string): Promise<void> {
    const db = this.ensureDb();
    db.run(
      'INSERT INTO training_history (prompt, expanded_prompt, blueprint_id, output_mode, created_at) VALUES (?, ?, ?, ?, ?)',
      [prompt, expanded, blueprintId, mode, Date.now()]
    );
    // Reforça a frequência da frase se já existir no autocompletar
    db.run(
      'UPDATE autocomplete_phrases SET frequency = frequency + 1 WHERE lower(full_phrase) = lower(?)',
      [expanded]
    );
    await this.persist();
  }

  runCustomSql(sql: string): { columns: string[]; values: unknown[][]; message: string } {
    const db = this.ensureDb();
    const res = db.exec(sql);
    if (!res.length) {
      return { columns: [], values: [], message: 'Comando executado sem linhas de retorno.' };
    }
    return {
      columns: res[0].columns,
      values: res[0].values,
      message: `${res[0].values.length} linha(s) retornada(s).`,
    };
  }

  lookupVocab(rawWord: string): { word: string; normalized: string } | null {
    const norm = normalizePt(rawWord);
    if (!norm) return null;
    try {
      const rows = this.queryRows<{ word: string; normalized: string }>(
        'SELECT word, normalized FROM pt_vocab WHERE normalized = ? LIMIT 1',
        [norm]
      );
      return rows[0] || null;
    } catch {
      return null;
    }
  }

  suggestVocab(prefix: string, limit = 8): string[] {
    const norm = normalizePt(prefix);
    if (norm.length < 2) return [];
    try {
      const rows = this.queryRows<{ word: string }>(
        'SELECT word FROM pt_vocab WHERE normalized LIKE ? LIMIT ?',
        [`${norm}%`, limit]
      );
      return rows.map((r) => r.word);
    } catch {
      return [];
    }
  }

  querySuperbaseContext(prompt: string): {
    synonyms: { phrase: string; canonical_concept: string; slot_type: string; weight: number }[];
    concepts: { concept_id: string; name: string; category: string }[];
    combinations: { combo_id: string; title: string; trigger_id: string; composition_pattern: string }[];
    styles: { adjective: string; visual_props_json: string; behavior_props_json: string }[];
    errorFixes: { signature: string; root_cause: string; fix_strategy: string }[];
    examples: { prompt_pt: string; trigger_key: string; actions_json: string }[];
  } {
    const norm = normalizePt(prompt);
    const empty = { synonyms: [], concepts: [], combinations: [], styles: [], errorFixes: [], examples: [] };
    if (!norm || !this.db) return empty;
    try {
      const allSyns = this.queryRows<{ phrase: string; normalized: string; canonical_concept: string; slot_type: string; weight: number }>(
        'SELECT phrase, normalized, canonical_concept, slot_type, weight FROM superbase_synonyms'
      );
      const synonyms = allSyns.filter((s) => s.normalized && norm.includes(s.normalized));

      const tokens = Array.from(new Set(norm.split(/[^a-z0-9]+/).filter((t) => t.length >= 4))).slice(0, 12);
      const allConcepts = this.queryRows<{ concept_id: string; name: string; category: string; keywords: string }>(
        'SELECT concept_id, name, category, keywords FROM superbase_concepts'
      );
      const concepts = allConcepts
        .filter((c) => tokens.some((t) => c.keywords.includes(t) || normalizePt(c.name).includes(t)))
        .slice(0, 10)
        .map(({ concept_id, name, category }) => ({ concept_id, name, category }));

      const trigKeys = new Set(synonyms.filter((s) => s.slot_type === 'trigger').map((s) => s.canonical_concept.replace(/^event_/, '')));
      const allCombos = this.queryRows<{ combo_id: string; title: string; trigger_id: string; composition_pattern: string }>(
        'SELECT combo_id, title, trigger_id, composition_pattern FROM superbase_combinations'
      );
      const combinations = allCombos.filter(
        (c) => trigKeys.has(c.trigger_id) || tokens.some((t) => normalizePt(`${c.title} ${c.composition_pattern}`).includes(t))
      ).slice(0, 5);

      const allStyles = this.queryRows<{ adjective: string; normalized: string; visual_props_json: string; behavior_props_json: string }>(
        'SELECT adjective, normalized, visual_props_json, behavior_props_json FROM superbase_style_mappings'
      );
      const styles = allStyles.filter((st) => norm.includes(st.normalized));

      const allErrs = this.queryRows<{ signature: string; normalized_sig: string; root_cause: string; fix_strategy: string }>(
        'SELECT signature, normalized_sig, root_cause, fix_strategy FROM superbase_error_fixes'
      );
      const errorFixes = allErrs.filter((er) => er.normalized_sig && norm.includes(er.normalized_sig));

      const allEx = this.queryRows<{ prompt_pt: string; trigger_key: string; actions_json: string }>(
        'SELECT prompt_pt, trigger_key, actions_json FROM superbase_examples'
      );
      const examples = allEx.filter((ex) => trigKeys.has(ex.trigger_key)).slice(0, 4);

      return { synonyms, concepts, combinations, styles, errorFixes, examples };
    } catch {
      return empty;
    }
  }
}

export const forjaDb = new ForjaDatabase();
