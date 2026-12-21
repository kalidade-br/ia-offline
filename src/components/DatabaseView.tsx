import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Download, Globe, Loader2, Play, RotateCcw, Search, Upload } from 'lucide-react';
import type { BlueprintSummary, DatabaseStats, HtmlRuleRecord } from '../types';
import { CAPABILITIES_MATRIX, SVG_TOTAL_COMBINATIONS } from '../../api/_devIaCore.js';
import {
  KALI_ARTICLES,
  KALI_EN_WIKI_SEED_COUNT,
  KALI_WIKI_SEED_COUNT,
  searchKaliKnowledge,
} from '../../api/_kaliKnowledgeBase.js';
import {
  enrichLearnedDbFromWikipedia,
  exportEnrichedKaliChatDb,
  getAllLearnedEntries,
  type LearnedKnowledgeEntry,
} from '../engine/kaliLearnedStore';

interface DatabaseViewProps {
  stats: DatabaseStats;
  rules: HtmlRuleRecord[];
  blueprints: BlueprintSummary[];
  onDownloadDb: () => void;
  onImportDb: (file: File) => Promise<void>;
  onResetDb: () => Promise<void>;
  onTrainWord: (word: string, canonical: string, intent: string) => Promise<void>;
  onTrainPhrase: (
    prefix: string,
    fullPhrase: string,
    category: string,
    blueprintId: string
  ) => Promise<void>;
  onRunSql: (sql: string) => { columns: string[]; values: unknown[][]; message: string };
}

const SAMPLE_SQL = [
  'SELECT word, canonical, intent, weight FROM lexicon WHERE intent IS NOT NULL ORDER BY weight DESC LIMIT 20;',
  'SELECT word, definition, synonyms FROM pt_dictionary ORDER BY word LIMIT 25;',
  'SELECT word, normalized FROM pt_vocab WHERE normalized LIKE "efem%" LIMIT 30;',
  'SELECT word, lemma, pos, role, meaning_pt FROM pt_word_semantics LIMIT 30;',
  'SELECT word, lemma, pos, trait FROM pt_lemma_map WHERE pos = "VERBO" LIMIT 30;',
  'SELECT feature_key, title, keywords FROM pt_feature_modules;',
  'SELECT abbr, expanded, category FROM pt_colloquial_map LIMIT 40;',
  'SELECT synonym, target_key, category FROM pt_intent_synonyms LIMIT 40;',
  'SELECT key, value FROM nn_config;',
  'SELECT domain_key, name, widget_type, asset_key FROM site_domains ORDER BY name;',
  'SELECT intent_key, category, patterns FROM chat_intents ORDER BY category;',
  'SELECT command_key, category, example_pt FROM edit_commands;',
  'SELECT category, term, description FROM pt_knowledge LIMIT 25;',
  'SELECT trigger_prefix, full_phrase, category, frequency FROM autocomplete_phrases ORDER BY frequency DESC LIMIT 20;',
  'SELECT concept_id, category, name, priority FROM superbase_concepts ORDER BY category, priority DESC;',
  'SELECT phrase, canonical_concept, slot_type, weight FROM superbase_synonyms ORDER BY slot_type, weight DESC;',
  'SELECT combo_id, title, trigger_id, composition_pattern FROM superbase_combinations;',
  'SELECT prompt_pt, intent_id, trigger_key, target_scope FROM superbase_examples;',
  'SELECT signature, category, root_cause, fix_strategy FROM superbase_error_fixes;',
  'SELECT adjective, description, audio_hint FROM superbase_style_mappings;',
  'SELECT src_concept, relation_type, dst_concept, note FROM superbase_relations;',
];

export function DatabaseView({
  stats,
  rules,
  blueprints,
  onDownloadDb,
  onImportDb,
  onResetDb,
  onTrainWord,
  onTrainPhrase,
  onRunSql,
}: DatabaseViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [word, setWord] = useState('');
  const [canonical, setCanonical] = useState('');
  const [intent, setIntent] = useState('APP_DINO');
  const [wordMsg, setWordMsg] = useState('');

  const [prefix, setPrefix] = useState('');
  const [fullPhrase, setFullPhrase] = useState('');
  const [phraseBp, setPhraseBp] = useState('dino_chrome');
  const [phraseMsg, setPhraseMsg] = useState('');

  const [sql, setSql] = useState(SAMPLE_SQL[0]);
  const [sqlResult, setSqlResult] = useState<{
    columns: string[];
    values: unknown[][];
    message: string;
    error?: boolean;
  } | null>(null);

  const [dbFeedback, setDbFeedback] = useState('');
  const [capFilter, setCapFilter] = useState<'all' | 'done' | 'planned'>('all');
  const [learnedEntries, setLearnedEntries] = useState<LearnedKnowledgeEntry[]>([]);
  const [kaliSearch, setKaliSearch] = useState('');
  const [kaliSourceFilter, setKaliSourceFilter] = useState<'all' | 'pt' | 'en' | 'learned'>('all');
  const [enriching, setEnriching] = useState(false);
  const [enrichProgress, setEnrichProgress] = useState('');

  useEffect(() => {
    void getAllLearnedEntries().then(setLearnedEntries);
  }, []);

  const offlineTotal = KALI_ARTICLES.length + KALI_WIKI_SEED_COUNT + KALI_EN_WIKI_SEED_COUNT;
  const searchResults = useMemo(() => {
    const q = kaliSearch.trim().toLowerCase();
    const baseHits =
      kaliSourceFilter === 'learned'
        ? []
        : searchKaliKnowledge(kaliSearch, 120)
            .filter((a) => {
              const isEn = a.langOrigin === 'en->pt-BR' || a.id.startsWith('enwiki-');
              if (kaliSourceFilter === 'en') return isEn;
              if (kaliSourceFilter === 'pt') return !isEn;
              return true;
            })
            .slice(0, 24)
            .map((a) => {
              const isEn = a.langOrigin === 'en->pt-BR' || a.id.startsWith('enwiki-');
              return {
                key: a.id,
                title: a.title,
                category: isEn ? `EN→PT · ${a.category}` : a.category,
                snippet: a.summary.replace(/\*\*/g, '').replace(/^\s*[^.\n]+\n\n/, '').slice(0, 140),
                source: isEn ? 'en' : 'offline',
              };
            });
    const learnedHits =
      kaliSourceFilter === 'pt'
        ? []
        : learnedEntries
            .filter((e) => {
              if (kaliSourceFilter === 'en' && e.source !== 'wikipedia_en_pt') return false;
              return !q || e.title.toLowerCase().includes(q) || e.extract.toLowerCase().includes(q);
            })
            .slice(0, 16)
            .map((e) => ({
              key: `learned-${e.key}`,
              title: e.title,
              category:
                e.source === 'wikcionario_pt'
                  ? 'Wikcionário'
                  : e.source === 'wikipedia_en_pt'
                    ? 'Aprendido EN→PT'
                    : 'Aprendido da Wikipédia',
              snippet: e.extract.slice(0, 140),
              source: 'learned',
            }));
    return [...learnedHits, ...baseHits].slice(0, 24);
  }, [kaliSearch, kaliSourceFilter, learnedEntries]);

  const handleEnrichChatDb = async () => {
    if (enriching) return;
    setEnriching(true);
    setEnrichProgress('Conectando à Wikipédia PT-BR…');
    try {
      const res = await enrichLearnedDbFromWikipedia((done, total, added) => {
        setEnrichProgress(`Aprendendo da Wikipédia: ${done}/${total} temas (${added} novos salvos)…`);
      });
      const refreshed = await getAllLearnedEntries();
      setLearnedEntries(refreshed);
      setEnrichProgress(
        res.added > 0
          ? `Concluído! +${res.added} artigos novos salvos permanentemente (total aprendido: ${res.total}).`
          : 'Tudo deste pacote já está salvo no seu banco local!'
      );
    } catch {
      setEnrichProgress('Sem conexão com a Wikipédia agora — tente novamente quando estiver online.');
    } finally {
      setEnriching(false);
    }
  };

  const capDone = CAPABILITIES_MATRIX.filter((c) => c.status === 'done').length;
  const capPlanned = CAPABILITIES_MATRIX.filter((c) => c.status === 'planned').length;
  const visibleCaps = CAPABILITIES_MATRIX.filter((c) =>
    capFilter === 'all' ? true : c.status === capFilter
  );

  const handleTrainWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim()) return;
    await onTrainWord(word, canonical || word, intent);
    setWordMsg(`Palavra "${word}" adicionada ao dicionário do .db.`);
    setWord('');
    setCanonical('');
    setTimeout(() => setWordMsg(''), 3000);
  };

  const handleTrainPhrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prefix.trim() || !fullPhrase.trim()) return;
    const bp = blueprints.find((b) => b.blueprint_id === phraseBp);
    await onTrainPhrase(prefix, fullPhrase, bp?.category || 'Personalizado', phraseBp);
    setPhraseMsg(`Frase "${fullPhrase}" treinada para o prefixo "${prefix}".`);
    setPrefix('');
    setFullPhrase('');
    setTimeout(() => setPhraseMsg(''), 3000);
  };

  const handleExecSql = () => {
    try {
      const res = onRunSql(sql);
      setSqlResult(res);
    } catch (err) {
      setSqlResult({
        columns: [],
        values: [],
        message: err instanceof Error ? err.message : 'Erro ao executar SQL.',
        error: true,
      });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImportDb(file);
      setDbFeedback(`Banco "${file.name}" carregado com sucesso.`);
    } catch (err) {
      setDbFeedback(err instanceof Error ? err.message : 'Arquivo .db inválido.');
    } finally {
      e.target.value = '';
      setTimeout(() => setDbFeedback(''), 4000);
    }
  };

  const sizeLabel =
    stats.fileSizeBytes >= 1024 * 1024
      ? `${(stats.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(stats.fileSizeBytes / 1024).toFixed(1)} KB`;

  const statItems = [
    { label: 'Tamanho do arquivo .db', value: sizeLabel },
    { label: 'Palavras (intenções de código)', value: stats.lexiconCount.toLocaleString('pt-BR') },
    { label: 'Vocabulário PT-BR (IME-USP)', value: stats.vocabCount.toLocaleString('pt-BR') },
    { label: 'Morfologia (lemas/classes)', value: stats.lemmaCount.toLocaleString('pt-BR') },
    { label: 'Semântica palavra por palavra', value: stats.semanticCount.toLocaleString('pt-BR') },
    { label: 'Gírias / abreviações / typos', value: stats.colloquialCount.toLocaleString('pt-BR') },
    { label: 'Sinônimos de intenção', value: stats.intentSynonymsCount.toLocaleString('pt-BR') },
    { label: 'Módulos "com ..." injetáveis', value: stats.featureModulesCount.toLocaleString('pt-BR') },
    { label: 'Dicionário raro (definições)', value: stats.dictionaryCount.toLocaleString('pt-BR') },
    { label: 'Parâmetros da Rede Neural', value: stats.nnTotalParams ? stats.nnTotalParams.toLocaleString('pt-BR') : '—' },
    { label: 'Acurácia (treino / validação)', value: `${stats.nnAccuracy}% / ${stats.nnValAccuracy || stats.nnAccuracy}%` },
    { label: 'Páginas HTML pré-compiladas', value: (stats.variantsCount + stats.domainVariantsCount).toLocaleString('pt-BR') },
    { label: 'Superbase: conceitos / relações', value: `${stats.superbaseConceptsCount ?? 0} / ${stats.superbaseRelationsCount ?? 0}` },
    { label: 'Superbase: sinônimos / exemplos', value: `${stats.superbaseSynonymsCount ?? 0} / ${stats.superbaseExamplesCount ?? 0}` },
    { label: 'Superbase: composições / erros', value: `${stats.superbaseCombosCount ?? 0} / ${stats.superbaseErrorsCount ?? 0}` },
    { label: 'Grafo de conexões (.db)', value: (stats.wordConnectionsCount ?? 0).toLocaleString('pt-BR') },
    { label: 'Variantes SVG combinatórias', value: SVG_TOTAL_COMBINATIONS.toLocaleString('pt-BR') },
  ];

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 p-6">
      {/* Banco de Conhecimento Conversacional (kali-chat-100m.db) */}
      <section className="rounded-xl border border-sky-200/80 bg-white p-6 dark:border-sky-900/60 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Enciclopédia Conversacional (kali-chat-100m.db)
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Famosos, cantores, comunidades, ciências, história antiga e atual — incluindo temas internacionais traduzidos automaticamente do inglês para português e salvos no navegador.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={enriching}
              onClick={handleEnrichChatDb}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-100 disabled:opacity-60 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-950 whitespace-nowrap shrink-0"
            >
              {enriching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
              <span>{enriching ? 'Aprendendo…' : 'Aprender +120 cantores e comunidades'}</span>
            </button>
            <button
              type="button"
              onClick={() => void exportEnrichedKaliChatDb()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Baixar kali-chat-100m.db completo</span>
            </button>
          </div>
        </div>

        {enrichProgress && (
          <p className="mt-3 text-xs font-medium text-sky-700 dark:text-sky-300">{enrichProgress}</p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-5">
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Artigos offline totais</p>
            <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {(offlineTotal + learnedEntries.length).toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Wikipédia PT-BR</p>
            <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {KALI_WIKI_SEED_COUNT.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Traduzidos EN→PT</p>
            <p className="mt-1 text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {KALI_EN_WIKI_SEED_COUNT.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Artigos didáticos</p>
            <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {KALI_ARTICLES.length.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Aprendidos da web</p>
            <p className="mt-1 text-xl font-bold text-sky-600 tabular-nums dark:text-sky-400">
              {learnedEntries.length.toLocaleString('pt-BR')}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={kaliSearch}
                onChange={(e) => setKaliSearch(e.target.value)}
                placeholder="Buscar em 1.694+ artigos (ex.: anitta, taylor swift, hololive, scp, backrooms, silvio santos, matemática…)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 outline-none focus:border-sky-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
              {([
                ['all', 'Todos'],
                ['pt', 'PT-BR'],
                ['en', 'EN→PT'],
                ['learned', 'Web'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setKaliSourceFilter(id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    kaliSourceFilter === id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2">
            {searchResults.length === 0 ? (
              <p className="col-span-full py-4 text-center text-xs text-slate-400">
                Nenhum artigo offline encontrado para "{kaliSearch}" — pergunte no chat que eu busco na Wikipédia PT-BR ou em inglês (traduzo automaticamente!) e salvo para sempre!
              </p>
            ) : (
              searchResults.map((item) => (
                <div
                  key={item.key}
                  className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-slate-900 dark:text-slate-100">{item.title}</span>
                    <span
                      className={`shrink-0 text-[10px] font-medium ${
                        item.source === 'learned'
                          ? 'text-sky-600 dark:text-sky-400'
                          : item.source === 'en'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">{item.snippet}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Cabeçalho e ações do arquivo .db */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Banco de Dados de Código (kali-coder-20m.db)
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Todo o vocabulário, regras HTML, sprites Base64 e modelos ficam salvos neste arquivo binário. Zero APIs externas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".db,.sqlite,.sqlite3"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Importar .db</span>
            </button>
            <button
              onClick={async () => {
                await onResetDb();
                setDbFeedback('Banco restaurado para a versão padrão.');
                setTimeout(() => setDbFeedback(''), 3000);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restaurar padrão</span>
            </button>
            <button
              onClick={onDownloadDb}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Baixar .db</span>
            </button>
          </div>
        </div>

        {dbFeedback && (
          <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {dbFeedback}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {statItems.map((it) => (
            <div key={it.label} className="border-b border-slate-100 pb-3 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">{it.label}</p>
              <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {it.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Matriz de Capacidades: o que já faz × o que ainda não faz */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Lista de Capacidades &amp; Limitações Honestamente Mapeadas
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {capDone} recursos prontos · {capPlanned} itens no roadmap (ainda não faz 100% offline)
            </p>
          </div>
          <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
            {([
              ['all', `Todos (${CAPABILITIES_MATRIX.length})`],
              ['done', `Prontos (${capDone})`],
              ['planned', `Ainda não faz (${capPlanned})`],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCapFilter(id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  capFilter === id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {visibleCaps.map((cap) => (
            <div
              key={cap.id}
              className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
            >
              {cap.status === 'done' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              )}
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-slate-100">{cap.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {cap.category}
                  {cap.prompt ? ` · ex.: "${cap.prompt}"` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Treinamento local de novas palavras e frases */}
      <section className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleTrainWord}
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Ensinar nova palavra ou gíria
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ex.: mapear "dinossaurin" para a intenção do Jogo do Dino diretamente na tabela lexicon.
          </p>
          <div className="mt-4 grid gap-3">
            <input
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="Palavra digitada (ex.: navezinha)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              value={canonical}
              onChange={(e) => setCanonical(e.target.value)}
              placeholder="Forma normalizada (ex.: nave)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <select
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="DOMAIN_bom_dia">Site Bom Dia (DOMAIN_bom_dia)</option>
              <option value="DOMAIN_gamer">Portal Gamer (DOMAIN_gamer)</option>
              <option value="DOMAIN_academia">Academia (DOMAIN_academia)</option>
              <option value="DOMAIN_pet_shop">Pet Shop (DOMAIN_pet_shop)</option>
              <option value="DOMAIN_futebol">Futebol (DOMAIN_futebol)</option>
              <option value="APP_HELLO">Hello World (APP_HELLO)</option>
              <option value="APP_DINO">Jogo do Dino (APP_DINO)</option>
              <option value="APP_SNAKE">Cobrinha (APP_SNAKE)</option>
              <option value="APP_SPACE">Defesa Espacial (APP_SPACE)</option>
              <option value="APP_CALC">Calculadora (APP_CALC)</option>
              <option value="APP_TODO">Tarefas / Kanban (APP_TODO)</option>
              <option value="APP_FINANCE">Painel Financeiro (APP_FINANCE)</option>
              <option value="APP_PIXEL">Pixel Art SVG (APP_PIXEL)</option>
              <option value="THEME_DARK">Tema Escuro (THEME_DARK)</option>
              <option value="THEME_LIGHT">Tema Claro (THEME_LIGHT)</option>
            </select>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              Gravar palavra no .db
            </button>
            {wordMsg && (
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {wordMsg}
              </p>
            )}
          </div>
        </form>

        <form
          onSubmit={handleTrainPhrase}
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Treinar frase de autocompletar
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Quando você digitar o prefixo curto no chat, o banco sugere a frase inteira automaticamente.
          </p>
          <div className="mt-4 grid gap-3">
            <input
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="Prefixo curto (ex.: jog)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              value={fullPhrase}
              onChange={(e) => setFullPhrase(e.target.value)}
              placeholder="Frase completa (ex.: jogar dino modo escuro com som)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <select
              value={phraseBp}
              onChange={(e) => setPhraseBp(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {blueprints.map((b) => (
                <option key={b.blueprint_id} value={b.blueprint_id}>
                  {b.title} ({b.category})
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              Gravar frase no .db
            </button>
            {phraseMsg && (
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {phraseMsg}
              </p>
            )}
          </div>
        </form>
      </section>

      {/* Regras HTML salvas no banco */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Regras de Construção HTML Salvas no Banco
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Passo a passo armazenado na tabela html_rules que ensina o gerador a montar páginas do início ao fim.
        </p>
        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          {rules.map((r) => (
            <div key={r.rule_key} className="grid gap-3 py-4 lg:grid-cols-[260px_1fr_1fr]">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {r.title}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{r.description}</p>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-200">
                {r.single_file_template}
              </pre>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-sky-200">
                {r.multi_file_template}
              </pre>
            </div>
          ))}
        </div>
      </section>

      {/* Console SQL local */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Consulta SQL Direta no Arquivo .db
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Inspecione qualquer tabela do modelo SQLite diretamente no navegador.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['Palavras', 'Dicionário', 'Rede Neural', 'Domínios', 'Conversa', 'Edições', 'Conhecimento', 'Frases'].map((lbl, idx) => (
              <button
                key={lbl}
                onClick={() => setSql(SAMPLE_SQL[idx])}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <textarea
            rows={2}
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-slate-100 outline-none focus:border-sky-400 dark:border-slate-700"
          />
          <button
            onClick={handleExecSql}
            className="inline-flex items-center gap-1.5 self-start rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Executar</span>
          </button>
        </div>

        {sqlResult && (
          <div className="mt-4">
            <p
              className={`mb-2 text-xs font-medium ${
                sqlResult.error
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {sqlResult.message}
            </p>
            {sqlResult.columns.length > 0 && (
              <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
                    <tr>
                      {sqlResult.columns.map((c) => (
                        <th
                          key={c}
                          className="border-b border-slate-200 px-3 py-2 font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                        >
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sqlResult.values.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b border-slate-100 hover:bg-slate-50 dark:border-slate-800/70 dark:hover:bg-slate-800/40"
                      >
                        {row.map((val, cIdx) => (
                          <td
                            key={cIdx}
                            className="max-w-xs truncate px-3 py-2 font-mono text-[11px] text-slate-600 dark:text-slate-300"
                          >
                            {val === null ? 'NULL' : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
