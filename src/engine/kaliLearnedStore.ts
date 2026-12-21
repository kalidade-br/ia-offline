// Armazenamento permanente em IndexedDB para tudo o que o kali-chat-100m.db aprende na internet
// (Wikipédia PT-BR, Wikcionário PT-BR e fatos ensinados) — sem limite rígido de 200 itens!

import initSqlJs from 'sql.js';
import { normalizePt } from './sqliteStore';

export interface LearnedKnowledgeEntry {
  key: string; // normalizePt(query ou título)
  title: string;
  extract: string;
  url?: string;
  source: 'wikipedia_pt' | 'wikipedia_en_pt' | 'wikcionario_pt' | 'duckduckgo' | 'manual';
  cachedAt: number;
}

const IDB_NAME = 'kali_chat_knowledge_db';
const IDB_VERSION = 1;
const STORE_NAME = 'learned_entries';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openKnowledgeIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('cachedAt', 'cachedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function getLearnedEntry(query: string): Promise<LearnedKnowledgeEntry | null> {
  const key = normalizePt(query);
  if (!key) return null;
  const db = await openKnowledgeIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as LearnedKnowledgeEntry) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveLearnedEntry(entry: LearnedKnowledgeEntry): Promise<void> {
  const key = normalizePt(entry.key || entry.title);
  if (!key || !entry.extract) return;
  const db = await openKnowledgeIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ ...entry, key, cachedAt: entry.cachedAt || Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getAllLearnedEntries(): Promise<LearnedKnowledgeEntry[]> {
  const db = await openKnowledgeIdb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const list = (req.result as LearnedKnowledgeEntry[]) || [];
        list.sort((a, b) => (b.cachedAt || 0) - (a.cachedAt || 0));
        resolve(list);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function getLearnedCount(): Promise<number> {
  const db = await openKnowledgeIdb();
  if (!db) return 0;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => resolve(Number(req.result) || 0);
      req.onerror = () => resolve(0);
    } catch {
      resolve(0);
    }
  });
}

export const EXTRA_WIKI_PACK_TOPICS = [
  // Temas extras de famosos, cantores, comunidades, cultura atual e história para expandir ainda mais
  'Glória Maria', 'Sandra Annenberg', 'Pedro Bial', 'Serginho Groisman', 'Fátima Bernardes',
  'Renata Vasconcellos', 'César Tralli', 'Maju Coutinho', 'Sabrina Sato', 'Angélica (apresentadora)',
  'Eliana', 'Maisa Silva', 'Larissa Manoela', 'Juliette Freire', 'Gil do Vigor', 'Camilla de Lucas',
  'MC Cabelinho', 'MC Daniel', 'MC Ryan SP', 'L7nnon', 'Orochi (rapper)', 'Filipe Ret', 'Baco Exu do Blues',
  'BK\' (rapper)', 'Tasha & Tracie', 'Liniker', 'Johnny Hooker', 'Gaby Amarantos', 'Duda Beat',
  'Marina Sena', 'Vitor Kley', 'Melim', 'Lagum', 'Anavitória', 'Tiago Iorc', 'Rubel',
  'Maneva', 'Armandinho (cantor)', 'Chorão', 'Detonautas', 'CPM 22', 'NX Zero', 'Fresno',
  'Raimundos', 'Ultraje a Rigor', 'Ira!', 'Biquini Cavadão', 'Nenhum de Nós', 'Cidade Negra',
  'Banda Eva', 'Chiclete com Banana', 'É o Tchan!', 'Harmonia do Samba', 'Psirico', 'Léo Santana',
  'Xand Avião', 'Solange Almeida', 'Zé Vaqueiro', 'Nattan', 'Mari Fernandez', 'Tarcísio do Acordeon',
  'Falamansa', 'Luiz Caldas', 'Moraes Moreira', 'Baby do Brasil', 'Pepeu Gomes', 'Sá & Guarabyra',
  'Toquinho', 'Paulinho da Viola', 'Jorge Aragão', 'Arlindo Cruz', 'Diogo Nogueira', 'Ferrugem (cantor)',
  'Mumuzinho', 'Sorriso Maroto', 'Exaltasamba', 'Grupo Revelação', 'Raça Negra', 'Só Pra Contrariar',
  'Katinguelê', 'Pixote', 'Belo (cantor)', 'Alexandre Pires', 'Lulu Santos', 'Guilherme Arantes',
  'Ritchie (cantor)', 'Leo Jaime', 'Blitz (banda)', 'Kid Abelha', 'Paula Toller', 'Herbert Vianna',
  'Leoni', 'Lobão (músico)', 'Cazuza', 'Marina Lima', 'Simone (cantora)', 'Fafá de Belém',
  'Elba Ramalho', 'Geraldo Azevedo', 'Zizi Possi', 'Ângela Ro Ro', 'Wanderléa', 'Erasmo Carlos',
  'Reginaldo Faria', 'Sérgio Mendes', 'Hermeto Pascoal', 'Egberto Gismonti', 'Yamandu Costa',
  'Comunidade de prática', 'Crowdfunding', 'Economia criativa', 'Cultura digital', 'Inclusão digital',
  'Cidadania digital', 'Netiqueta', 'Open data', 'Creative Commons', 'Hackathon',
  'Startup', 'Unicórnio (finanças)', 'Fintech', 'Nômade digital', 'Trabalho remoto',
  'Minimalismo', 'Slow food', 'Veganismo', 'Vegetarianismo', 'Permacultura', 'Agroecologia',
  'Comunidade quilombola', 'Reserva extrativista', 'Parque Nacional do Iguaçu', 'Parque Nacional da Serra da Capivara',
  'Ouro Preto', 'Paraty', 'Tiradentes (Minas Gerais)', 'Gramado', 'Bonito (Mato Grosso do Sul)',
  'Lençóis Maranhenses', 'Fernando de Noronha', 'Chapada Diamantina', 'Chapada dos Veadeiros',
  'Pão de Açúcar', 'Pedra da Gávea', 'Pico da Neblina', 'Ilha do Marajó', 'Sertão',
];

export async function enrichLearnedDbFromWikipedia(
  onProgress?: (done: number, total: number, added: number) => void
): Promise<{ added: number; total: number }> {
  const existing = await getAllLearnedEntries();
  const known = new Set(existing.map((e) => e.key));
  const queue = EXTRA_WIKI_PACK_TOPICS.filter((t) => !known.has(normalizePt(t)));
  const total = queue.length;
  let done = 0;
  let added = 0;
  const BATCH = 15;

  for (let i = 0; i < queue.length; i += BATCH) {
    const slice = queue.slice(i, i + BATCH);
    try {
      const url =
        `https://pt.wikipedia.org/w/api.php?action=query&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=max&redirects=1&format=json&origin=*&titles=${encodeURIComponent(slice.join('|'))}`;
      const resp = await fetch(url);
      if (resp.ok) {
        const json = await resp.json();
        const pages = Object.values(json?.query?.pages || {}) as Array<{
          title?: string;
          extract?: string;
          fullurl?: string;
          missing?: string;
        }>;
        for (const p of pages) {
          if (!p || p.missing !== undefined || !p.title || typeof p.extract !== 'string') continue;
          const clean = p.extract.replace(/\s+/g, ' ').trim();
          if (clean.length < 35) continue;
          const short = clean.length > 560 ? `${clean.slice(0, 560).replace(/\s+\S*$/, '')}…` : clean;
          const key = normalizePt(p.title);
          if (!known.has(key)) {
            await saveLearnedEntry({
              key,
              title: p.title,
              extract: short,
              url: p.fullurl,
              source: 'wikipedia_pt',
              cachedAt: Date.now(),
            });
            known.add(key);
            added++;
          }
        }
      }
    } catch {
      // ignora erro temporário de rede
    }
    done = Math.min(total, i + slice.length);
    onProgress?.(done, total, added);
  }

  return { added, total: await getLearnedCount() };
}

/**
 * Baixa um arquivo SQLite binário real (`kali-chat-100m.db`) contendo:
 * - TODO o banco base (`/kali_chat_pt.db.gz`, com 800 artigos offline + verbos + sons + histórias)
 * - MAIS todas as páginas novas que o usuário aprendeu da Wikipédia/Wikcionário no navegador!
 */
export async function exportEnrichedKaliChatDb(): Promise<boolean> {
  try {
    const resp = await fetch('/kali_chat_pt.db.gz');
    if (!resp.ok) return false;
    const gz = new Uint8Array(await resp.arrayBuffer());
    let rawBytes = gz;
    if (gz.byteLength >= 2 && gz[0] === 0x1f && gz[1] === 0x8b && typeof DecompressionStream !== 'undefined') {
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      await writer.write(gz);
      await writer.close();
      rawBytes = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    }

    const learned = await getAllLearnedEntries();
    let finalBytes: Uint8Array = rawBytes;

    if (learned.length > 0) {
      const SQL = await initSqlJs({ locateFile: () => '/sql-wasm-browser.wasm' });
      const db = new SQL.Database(rawBytes);
      const insWiki = db.prepare('INSERT OR REPLACE INTO wiki_cache VALUES (?, ?, ?, ?, ?)');
      const insEnc = db.prepare('INSERT OR REPLACE INTO encyclopedia VALUES (?, ?, ?, ?, ?)');
      for (const item of learned) {
        insWiki.run([item.key, item.title, item.extract, item.url || '', item.cachedAt || Date.now()]);
        const srcLabel =
          item.source === 'duckduckgo'
            ? 'DuckDuckGo (resumido em português claro)'
            : item.source === 'wikcionario_pt'
              ? 'Wikcionário em português'
              : item.source === 'wikipedia_en_pt'
                ? 'Wikipédia em inglês (traduzida automaticamente para português)'
                : 'Wikipédia em português';
        const catLabel =
          item.source === 'duckduckgo'
            ? 'Resumo Web'
            : item.source === 'wikcionario_pt'
              ? 'Dicionário Aprendido'
              : item.source === 'wikipedia_en_pt'
                ? 'Traduzido EN→PT'
                : 'Aprendido da Wikipédia';
        insEnc.run([
          `learned-${item.key.replace(/[^a-z0-9]+/g, '-').slice(0, 60)}`,
          catLabel,
          item.title,
          item.key,
          `**${item.title}**\n\n${item.extract}\n\n*Fonte: ${srcLabel}.*`,
        ]);
      }
      insWiki.free();
      insEnc.free();
      db.run('INSERT OR REPLACE INTO model_meta VALUES (?, ?)', ['learned_entries', String(learned.length)]);
      db.run('INSERT OR REPLACE INTO model_meta VALUES (?, ?)', ['exported_at', new Date().toISOString()]);
      finalBytes = new Uint8Array(db.export());
      db.close();
    }

    const copy = new Uint8Array(finalBytes.byteLength);
    copy.set(finalBytes);
    const blob = new Blob([copy], { type: 'application/x-sqlite3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kali-chat-100m.db';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}
