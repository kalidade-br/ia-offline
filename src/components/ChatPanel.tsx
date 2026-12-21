import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  CornerDownLeft,
  FileCode2,
  FolderCode,
  GitCompare,
  Globe,
  LayoutGrid,
  Loader2,
  MessageCircle,
  Paperclip,
  PenLine,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  ActiveModel,
  ChatMessage,
  CodeTab,
  GenerationPlan,
  OutputMode,
  PendingAction,
  UploadedFilePayload,
} from '../types';
import { ForjaDatabase } from '../engine/sqliteStore';
import { getContextualSuggestions } from '../engine/ptSlangAndIntent';
import {
  SUGGESTION_CATEGORIES,
  getCatalogByCategory,
  getHtmlMasterCommandCount,
  searchLiveSuggestions,
  type LiveSuggestionResult,
  type SuggestionCategoryId,
} from '../engine/htmlSuggestionCatalog';

function renderProse(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? (
      <strong key={i} className="font-semibold text-slate-900 dark:text-neutral-50">
        {p.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}

interface ChatPanelProps {
  db: ForjaDatabase | null;
  messages: ChatMessage[];
  activeMessageId: string | null;
  artifactOpen: boolean;
  mode: OutputMode;
  activeModel: ActiveModel;
  useWikipedia: boolean;
  isThinking?: boolean;
  thinkingStage?: string;
  liveSteps?: { title: string; status: 'done' | 'running' | 'pending' }[];
  pendingAction?: PendingAction | null;
  activePlan?: GenerationPlan | null;
  onModeChange: (mode: OutputMode) => void;
  onModelChange: (model: ActiveModel) => void;
  onToggleWikipedia: () => void;
  onSubmitPrompt: (prompt: string, attachment?: UploadedFilePayload | null) => void;
  onSelectMessage: (msg: ChatMessage, preferredTab?: CodeTab) => void;
}

const STARTER_PROMPTS = [
  {
    title: 'Script para baixar MP4 da página',
    prompt: 'cria um javascript que ao executar na página ele baixa um mp4 da página',
    detail: 'Gera arquivo .js e Bookmarklet pronto para copiar',
  },
  {
    title: 'Script para baixar HTML da página',
    prompt: 'cria um javascript que baixa o html da página',
    detail: 'Salva o DOM completo atual em .html',
  },
  {
    title: 'Jogo do Dino Chrome',
    prompt: 'faz jogo do dino chrome com som e recorde',
    detail: 'Peça depois: "câmera em primeira pessoa" ou "coloca 3 vidas"',
  },
  {
    title: 'Quero um site',
    prompt: 'quero um site',
    detail: 'Pergunta antes sem adivinhar e monta sob medida',
  },
];

const CHAT_STARTER_PROMPTS = [
  {
    title: 'História de Albert Einstein',
    prompt: 'eu quero a história de albert einstein',
    detail: 'Biografia precisa e estudo passo a passo',
  },
  {
    title: 'Conversa livre ("Eu tenho uma irmã")',
    prompt: 'eu tenho uma irmã',
    detail: 'Entende cada palavra, flexões de "ter" e responde com contexto',
  },
  {
    title: 'Sons e onomatopeias ("piu")',
    prompt: 'piu',
    detail: 'Reconhece até sons curtos e sabe o que responder',
  },
  {
    title: 'Português: pose ou posse?',
    prompt: 'qual a diferença entre pose e posse?',
    detail: 'Explica conjugações, verbos e significados',
  },
  {
    title: 'Cálculo exato (20% de 350)',
    prompt: 'quanto é 20% de 350?',
    detail: 'Resolve contas, raízes, Bhaskara e tabuada',
  },
  {
    title: 'Flores e curiosidades (Girassol)',
    prompt: 'fala sobre a flor girassol',
    detail: 'Botânica, ciências, países, folclore e histórias originais',
  },
];

const CHAT_QUICK_CHIPS = [
  'História de Albert Einstein',
  'Fala sobre flores',
  'Conta uma história no espaço',
  'Conjuga o verbo ter',
  'Quanto é 15% de 240?',
  'Me conta uma piada',
];

const ACCEPTED_EXT = /\.(html?|css|js|mjs|cjs|ts|tsx|jsx|json|svg|txt|png|jpe?g|webp|gif|avif)$/i;
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif)$/i;

function detectFileLang(name: string): string {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (ext === 'html' || ext === 'htm') return 'html';
  if (ext === 'css') return 'css';
  if (ext === 'js' || ext === 'mjs' || ext === 'cjs' || ext === 'jsx') return 'javascript';
  if (ext === 'ts' || ext === 'tsx') return 'typescript';
  if (ext === 'json') return 'json';
  if (ext === 'svg') return 'svg';
  return 'text';
}

export function ChatPanel({
  db,
  messages,
  activeMessageId,
  artifactOpen,
  mode,
  activeModel,
  useWikipedia,
  isThinking = false,
  thinkingStage = 'Pensando na resposta…',
  liveSteps = [],
  pendingAction = null,
  activePlan = null,
  onModeChange,
  onModelChange,
  onToggleWikipedia,
  onSubmitPrompt,
  onSelectMessage,
}: ChatPanelProps) {
  const isChatMode = activeModel === 'chat';
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const [dismissedQuery, setDismissedQuery] = useState<string | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogCategory, setCatalogCategory] = useState<SuggestionCategoryId>('recomendadas');
  const [catalogFilter, setCatalogFilter] = useState('');
  const [expandedThinking, setExpandedThinking] = useState<Record<string, boolean>>({});
  const [attachment, setAttachment] = useState<UploadedFilePayload | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target as Node)) {
        setModelMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [modelMenuOpen]);

  const toggleThinking = (id: string) => {
    setExpandedThinking((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyText = async (txt: string, key: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // noop
    }
  };

  const [fileError, setFileError] = useState<string | null>(null);

  const formatFileSize = (bytes: number) =>
    bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;

  const readFileAttachment = async (file: File) => {
    setFileError(null);
    const isRasterImage = IMAGE_EXT.test(file.name) || (file.type.startsWith('image/') && !file.type.includes('svg'));
    if (isRasterImage) {
      if (file.size > 6_000_000) {
        setFileError(`"${file.name}" tem ${formatFileSize(file.size)}. Imagens até 6 MB podem ser embutidas em Base64.`);
        return;
      }
      const dataUri = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
        reader.readAsDataURL(file);
      });
      setAttachment({
        name: file.name,
        content: dataUri,
        size: file.size,
        language: 'image',
        isImage: true,
        dataUri,
        targetHint: 'fundo',
      });
      inputRef.current?.focus();
      return;
    }
    if (file.size > 10_000_000) {
      setFileError(`"${file.name}" tem ${formatFileSize(file.size)}. O limite local é 10 MB.`);
      return;
    }
    if (!ACCEPTED_EXT.test(file.name) && file.size > 2_000_000) {
      setFileError(`Formato não suportado para arquivo grande (${file.name}). Envie .html, .css, .js, .json, .svg, .txt ou imagem.`);
      return;
    }
    const content = await file.text();
    const isSvg = /\.svg$/i.test(file.name);
    const svgDataUri = isSvg
      ? `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(content)))}`
      : undefined;
    setAttachment({
      name: file.name,
      content,
      size: file.size,
      language: detectFileLang(file.name),
      isImage: false,
      dataUri: svgDataUri,
    });
    inputRef.current?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void readFileAttachment(file);
          return;
        }
      }
    }
  };

  const isEmpty = messages.length === 0;

  const suggestions: LiveSuggestionResult[] = useMemo(() => {
    if (isChatMode || !input.trim() || dismissedQuery === input) return [];
    return searchLiveSuggestions(input, activePlan ?? null, db, 8);
  }, [db, input, activePlan, dismissedQuery, isChatMode]);

  const catalogItems = useMemo(() => {
    const q = catalogFilter.trim();
    if (q) {
      return searchLiveSuggestions(q, activePlan ?? null, db, 24);
    }
    return getCatalogByCategory(catalogCategory, activePlan ?? null).map((it) => ({
      id: it.id,
      label: it.label,
      phrase: it.phrase,
      category: it.category,
      description: it.description,
      rare: it.rare,
      insertOnly: it.insertOnly,
      score: 100,
      source: 'catalog' as const,
    }));
  }, [catalogCategory, catalogFilter, activePlan, db]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isThinking, liveSteps.length]);

  const handleSend = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text && !attachment) return;
    onSubmitPrompt(text || 'revisa esse código e me mostra o que posso melhorar', attachment);
    setInput('');
    setAttachment(null);
    setSelectedIdx(-1);
    setDismissedQuery(null);
    setCatalogOpen(false);
    inputRef.current?.focus();
  };

  const applySuggestion = (phrase: string) => {
    setInput(phrase);
    setSelectedIdx(-1);
    setDismissedQuery(phrase);
    setCatalogOpen(false);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      const emptyQuoteIdx = phrase.indexOf('""');
      if (emptyQuoteIdx >= 0) {
        el.setSelectionRange(emptyQuoteIdx + 1, emptyQuoteIdx + 1);
      } else {
        el.setSelectionRange(phrase.length, phrase.length);
      }
    });
  };

  const handlePickSuggestion = (item: Pick<LiveSuggestionResult, 'phrase' | 'insertOnly'>) => {
    if (item.insertOnly) {
      applySuggestion(item.phrase);
      return;
    }
    handleSend(item.phrase);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (suggestions.length > 0 && focused) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDismissedQuery(input);
        setSelectedIdx(-1);
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const target = selectedIdx >= 0 ? suggestions[selectedIdx] : suggestions[0];
        if (target) applySuggestion(target.phrase);
        return;
      }
      if (e.key === 'ArrowUp' && input.indexOf('\n') === -1) {
        e.preventDefault();
        setSelectedIdx((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
        return;
      }
      if (e.key === 'ArrowDown' && input.indexOf('\n') === -1) {
        e.preventDefault();
        setSelectedIdx((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
        return;
      }
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (suggestions.length > 0 && focused && selectedIdx >= 0 && suggestions[selectedIdx]) {
        handlePickSuggestion(suggestions[selectedIdx]);
        return;
      }
      handleSend();
    }
  };

  const catalogDrawer = catalogOpen && !isThinking ? (
    <div className="mb-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-neutral-700 dark:bg-[#262626]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 dark:border-neutral-700/80">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-neutral-100">
          <LayoutGrid className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>HTML5 · CSS3 · JS · {getHtmlMasterCommandCount().toLocaleString('pt-BR')}+ comandos</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2 h-3 w-3 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={catalogFilter}
              onChange={(e) => setCatalogFilter(e.target.value)}
              placeholder="Filtrar…"
              className="h-7 w-36 rounded-lg border border-slate-200 bg-slate-50 pr-2 pl-6 text-[11px] text-slate-800 outline-none focus:border-emerald-400 dark:border-neutral-700 dark:bg-[#1f1f1f] dark:text-neutral-100"
            />
          </div>
          <button
            type="button"
            onClick={() => setCatalogOpen(false)}
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
            aria-label="Fechar catálogo"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!catalogFilter.trim() && (
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-2.5 py-1.5 dark:border-neutral-700/80">
          {SUGGESTION_CATEGORIES.map((cat) => {
            const active = catalogCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCatalogCategory(cat.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-neutral-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-neutral-300 dark:hover:bg-neutral-700/60'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid max-h-60 grid-cols-1 gap-1.5 overflow-y-auto p-2.5 sm:grid-cols-2">
        {catalogItems.length === 0 ? (
          <p className="col-span-full py-4 text-center text-xs text-slate-400 dark:text-neutral-500">
            Nenhuma sugestão encontrada para "{catalogFilter}".
          </p>
        ) : (
          catalogItems.map((item) => (
            <button
              key={`${item.source}-${item.id}`}
              type="button"
              onClick={() => handlePickSuggestion(item)}
              className="group flex flex-col items-start rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 dark:border-neutral-700/70 dark:bg-[#2f2f2f] dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-slate-900 dark:text-neutral-100">
                  {item.label}
                </span>
                {item.rare && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    Rara
                  </span>
                )}
              </div>
              <span className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-neutral-400">
                {item.description}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  ) : null;

  const composer = (
    <div className="relative w-full">
      {catalogDrawer}

      {focused && suggestions.length > 0 && !catalogOpen && (
        <div
          className="absolute inset-x-0 bottom-full z-20 mb-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-neutral-700 dark:bg-[#2a2a2a]"
          role="listbox"
          aria-label="Sugestões ao digitar"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-1.5 text-[11px] font-medium text-slate-500 dark:border-neutral-700/70 dark:text-neutral-400">
            <span>Sugestões ao digitar · Tab completa · ↑↓ navega · Esc fecha</span>
            <span className="tabular-nums text-[10px] opacity-75">{suggestions.length}</span>
          </div>
          <div className="max-h-72 overflow-y-auto">
            {suggestions.map((s, i) => {
              const active = i === selectedIdx;
              return (
                <div
                  key={`${s.source}-${s.id}-${s.phrase}`}
                  onMouseEnter={() => setSelectedIdx(i)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 transition-colors ${
                    active
                      ? 'bg-emerald-50/80 text-slate-900 dark:bg-emerald-950/40 dark:text-white'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-neutral-200 dark:hover:bg-neutral-700/40'
                  }`}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handlePickSuggestion(s);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13px] font-medium">{s.label}</span>
                      {s.rare && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                          <Sparkles className="h-2.5 w-2.5" />
                          Rara
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-500 dark:text-neutral-400">
                      {s.description}
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-neutral-800 dark:text-neutral-400 sm:inline">
                      {s.category}
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applySuggestion(s.phrase);
                      }}
                      title="Inserir no campo para editar"
                      aria-label={`Inserir ${s.label} no campo`}
                      className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-neutral-700 dark:hover:text-white"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handlePickSuggestion(s);
                      }}
                      title={s.insertOnly ? 'Preencher' : 'Executar agora'}
                      aria-label={s.insertOnly ? `Preencher ${s.label}` : `Executar ${s.label}`}
                      className="rounded-lg p-1 text-emerald-600 transition-colors hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-900/50"
                    >
                      <CornerDownLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-slate-200/90 bg-white px-4 pt-3 pb-2.5 shadow-sm transition-shadow focus-within:border-slate-300 focus-within:shadow-md dark:border-neutral-700 dark:bg-[#2f2f2f] dark:focus-within:border-neutral-600">
        {fileError && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-1.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <span className="truncate">{fileError}</span>
            <button
              type="button"
              onClick={() => setFileError(null)}
              className="rounded p-0.5 hover:bg-amber-200/60 dark:hover:bg-amber-900/60"
              aria-label="Fechar aviso"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {attachment && (
          <div className="mb-2 space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {attachment.dataUri ? (
                  <img
                    src={attachment.dataUri}
                    alt={attachment.name}
                    className="h-9 w-9 shrink-0 rounded-lg border border-emerald-300/70 bg-white object-contain p-0.5 [image-rendering:pixelated] dark:border-emerald-800 dark:bg-slate-900"
                  />
                ) : (
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="truncate font-semibold">{attachment.name}</div>
                  <div className="text-[11px] opacity-75 tabular-nums">
                    {attachment.isImage ? 'BASE64 PRONTO' : attachment.language.toUpperCase()} · {formatFileSize(attachment.size)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                className="rounded p-0.5 hover:bg-emerald-200/60 dark:hover:bg-emerald-900/60"
                aria-label="Remover arquivo anexado"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {(attachment.isImage || attachment.language === 'svg') && (
              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                {[
                  ['fundo', 'Fundo'],
                  ['personagem', 'Player'],
                  ['inimigo', 'Inimigo'],
                  ['logo', 'Logo/Ícone'],
                  ['banner', 'Banner'],
                  ['base64', 'Só Base64'],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAttachment({ ...attachment, targetHint: val })}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                      attachment.targetHint === val
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white/80 text-emerald-800 hover:bg-white dark:bg-emerald-900/40 dark:text-emerald-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <textarea
          ref={inputRef}
          rows={isEmpty ? 2 : 1}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setSelectedIdx(-1);
            setDismissedQuery(null);
          }}
          onPaste={handlePaste}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 160)}
          onKeyDown={handleKeyDown}
          placeholder={
            isChatMode
              ? 'Converse livremente em português — pergunte histórias, cálculos, palavras, flores ou qualquer assunto…'
              : attachment
                ? attachment.isImage
                  ? `Onde colocar ${attachment.name}? (ex.: "coloque o fundo do jogo com essa imagem", "usa como player" ou "só base64")`
                  : `O que modificar em ${attachment.name}? (ex.: "vida ilimitada", "revisa esse código" ou "muda o fundo para preto")`
                : pendingAction?.kind === 'await_value'
                  ? pendingAction.hint || 'Digite só a sua resposta aqui…'
                  : pendingAction?.kind === 'choice'
                    ? 'Clique numa opção acima, digite o número (1, 2, 3...) ou escreva direto o que quer…'
                    : pendingAction
                      ? 'Responda "sim" para aplicar, "não" para cancelar ou escreva outra coisa…'
                      : 'Fale do seu jeito (gírias, frases longas ou comandos diretos) — eu entendo e aplico…'
          }
          className="max-h-40 w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-900 outline-none placeholder:text-slate-400 dark:text-neutral-100 dark:placeholder:text-neutral-400"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Seletor de modelo sempre visível dentro do chat */}
            <div ref={modelMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setModelMenuOpen((v) => !v)}
                className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isChatMode
                    ? 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-950'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-950'
                }`}
                aria-haspopup="listbox"
                aria-expanded={modelMenuOpen}
                title="Escolher qual modelo usar neste chat"
              >
                {isChatMode ? (
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                ) : (
                  <Code2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                <span className="max-w-[130px] truncate sm:max-w-none">
                  {isChatMode ? 'kali-chat-100m.db' : 'kali-coder-20m.db'}
                </span>
                <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${modelMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {modelMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Selecionar modelo"
                  className="absolute bottom-full left-0 z-40 mb-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-neutral-700 dark:bg-[#262626]"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={!isChatMode}
                    onClick={() => {
                      onModelChange('coder');
                      setModelMenuOpen(false);
                    }}
                    className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      !isChatMode
                        ? 'bg-emerald-50 text-slate-900 dark:bg-emerald-950/50 dark:text-white'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-neutral-200 dark:hover:bg-neutral-700/50'
                    }`}
                  >
                    <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">kali-coder-20m.db</span>
                        {!isChatMode && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-neutral-400">
                        Sites, jogos, HTML, CSS, JavaScript e scripts.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="option"
                    aria-selected={isChatMode}
                    onClick={() => {
                      onModelChange('chat');
                      setModelMenuOpen(false);
                    }}
                    className={`mt-1 flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      isChatMode
                        ? 'bg-sky-50 text-slate-900 dark:bg-sky-950/50 dark:text-white'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-neutral-200 dark:hover:bg-neutral-700/50'
                    }`}
                  >
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">kali-chat-100m.db</span>
                        {isChatMode && <Check className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-neutral-400">
                        Conversa livre em português, estudos, cálculos, histórias e Wikipédia.
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {isChatMode ? (
              <button
                type="button"
                onClick={onToggleWikipedia}
                className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  useWikipedia
                    ? 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800'
                }`}
                title="Quando ligado, pesquisa na Wikipédia PT-BR temas que não estejam na enciclopédia offline"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{useWikipedia ? 'Wikipédia ligada' : 'Só offline'}</span>
              </button>
            ) : (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".html,.htm,.css,.js,.mjs,.cjs,.ts,.tsx,.jsx,.json,.svg,.txt,.png,.jpg,.jpeg,.webp,.gif,.avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void readFileAttachment(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
                  title="Enviar código (.html, .css, .js, .json, .svg) ou imagem (.png, .jpg, .webp) para converter em Base64"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>Enviar arquivo / img</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogOpen((prev) => !prev)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    catalogOpen
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800'
                  }`}
                  title={`Explorar ${getHtmlMasterCommandCount().toLocaleString('pt-BR')}+ comandos e demos de HTML5, CSS3 e JavaScript (100% offline)`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Ideias & HTML</span>
                </button>
                <div
                  className="hidden sm:flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-neutral-800"
                  role="group"
                  aria-label="Formato de saída"
                >
                  <button
                    type="button"
                    onClick={() => onModeChange('single')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      mode === 'single'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-neutral-600 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                    }`}
                  >
                    Arquivo único
                  </button>
                  <button
                    type="button"
                    onClick={() => onModeChange('separated')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      mode === 'separated'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-neutral-600 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                    }`}
                  >
                    HTML + CSS + JS
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim() && !attachment}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white transition-opacity hover:opacity-85 disabled:opacity-25 dark:bg-white dark:text-neutral-900"
            title="Enviar mensagem"
            aria-label="Enviar mensagem"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  // Tela inicial estilo ChatGPT / Claude com seletor de modelo
  if (isEmpty) {
    const prompts = isChatMode ? CHAT_STARTER_PROMPTS : STARTER_PROMPTS;
    return (
      <div className="flex h-full flex-col items-center justify-center px-5 pb-12">
        <div className="w-full max-w-2xl">
          <div className="mb-5 flex justify-center">
            <div
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-neutral-700 dark:bg-neutral-800"
              role="group"
              aria-label="Escolher modelo"
            >
              <button
                type="button"
                onClick={() => onModelChange('coder')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  !isChatMode
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-neutral-600 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                }`}
              >
                <Code2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>kali-coder-20m.db</span>
              </button>
              <button
                type="button"
                onClick={() => onModelChange('chat')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isChatMode
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-neutral-600 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                <span>kali-chat-100m.db</span>
              </button>
            </div>
          </div>

          <h1 className="text-center text-3xl font-semibold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl [text-wrap:balance]">
            {isChatMode ? 'Sobre o que vamos conversar?' : 'O que vamos construir hoje?'}
          </h1>
          <p className="mt-2.5 text-center text-sm text-slate-500 dark:text-neutral-400">
            {isChatMode
              ? 'Modo conversa pura em português (sem código) — estudo, cálculos, histórias, gramática e Wikipédia PT-BR.'
              : 'Digite em português — sites, apps, jogos e scripts gerados localmente pelo kali-coder-20m.db.'}
          </p>

          <div className="mt-7">{composer}</div>
          {isThinking && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-neutral-400">
              <Brain className="h-3.5 w-3.5 animate-pulse" />
              <span>{thinkingStage}</span>
            </div>
          )}

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {prompts.map((item) => (
              <button
                key={item.prompt}
                onClick={() => handleSend(item.prompt)}
                className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-left transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-neutral-800 dark:bg-[#272727] dark:hover:border-neutral-700 dark:hover:bg-[#2d2d2d]"
              >
                <p className="text-sm font-medium text-slate-900 dark:text-neutral-100">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                  {item.detail}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Conversa ativa estilo ChatGPT / Claude com cartões Artifact embutidos + Drag & Drop
  return (
    <div
      className="relative flex h-full min-h-0 flex-col"
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragActive(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        const f = e.dataTransfer.files?.[0];
        if (f) void readFileAttachment(f);
      }}
    >
      {dragActive && (
        <div className="pointer-events-none absolute inset-3 z-30 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500 bg-emerald-50/90 text-emerald-900 dark:bg-emerald-950/85 dark:text-emerald-100">
          <Paperclip className="mb-2 h-8 w-8" />
          <p className="text-sm font-semibold">Solte seu arquivo estático aqui</p>
          <p className="text-xs opacity-75">.html, .css, .js, .ts, .json, .svg ou .txt (até 10 MB)</p>
        </div>
      )}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-7">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex flex-col items-end gap-1.5">
                  {msg.attachment && (
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-300">
                      <FileCode2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-medium">{msg.attachment.name}</span>
                      <span className="opacity-60">({formatFileSize(msg.attachment.size)})</span>
                    </div>
                  )}
                  <div className="max-w-[82%] rounded-3xl bg-slate-100 px-4 py-2.5 text-[15px] leading-relaxed text-slate-900 dark:bg-[#2f2f2f] dark:text-neutral-100">
                    {msg.text}
                  </div>
                </div>
              );
            }

            const plan = msg.plan;
            const isSelected = artifactOpen && msg.id === activeMessageId;

            return (
              <div key={msg.id} className="flex items-start gap-3.5">
                <div
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                    msg.modelId === 'kali-chat-100m.db'
                      ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200'
                      : 'border-slate-200 bg-white text-slate-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100'
                  }`}
                  aria-hidden="true"
                >
                  {msg.modelId === 'kali-chat-100m.db' ? 'K' : 'F'}
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400 dark:text-neutral-500">
                    <span className={msg.modelId === 'kali-chat-100m.db' ? 'text-sky-600 dark:text-sky-400' : 'text-emerald-600 dark:text-emerald-400'}>
                      {msg.modelId === 'kali-chat-100m.db' ? 'kali-chat-100m.db' : 'kali-coder-20m.db'}
                    </span>
                    {msg.wikiUsed && (
                      <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400">
                        <Globe className="h-3 w-3" />
                        Wikipédia PT-BR
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-line text-[15px] leading-7 text-slate-800 dark:text-neutral-200">
                    {renderProse(msg.text)}
                  </p>

                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {msg.quickReplies.map((qr) => (
                        <button
                          key={qr}
                          type="button"
                          disabled={isThinking}
                          onClick={() => {
                            if (/^trocar\s+para\s+kali-coder/i.test(qr)) {
                              onModelChange('coder');
                              return;
                            }
                            if (/^trocar\s+para\s+kali-chat/i.test(qr)) {
                              onModelChange('chat');
                              return;
                            }
                            handleSend(qr);
                          }}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
                            /^trocar\s+para\s+kali-coder/i.test(qr)
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                              : /^trocar\s+para\s+kali-chat/i.test(qr)
                                ? 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-200 dark:hover:border-neutral-600 dark:hover:bg-[#333333]'
                          }`}
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}

                  {(() => {
                    const steps = msg.thinkingSteps || plan?.thinkingSteps;
                    if (!steps || steps.length === 0) return null;
                    return (
                      <div className="max-w-xl">
                        <button
                          type="button"
                          onClick={() => toggleThinking(msg.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 whitespace-nowrap"
                          aria-expanded={!!expandedThinking[msg.id]}
                        >
                          <Brain className="h-3.5 w-3.5" />
                          <span>
                            Pensamento · {steps.length} etapa(s){plan ? ` · ${plan.elapsedMs} ms` : ''}
                          </span>
                          {expandedThinking[msg.id] ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {expandedThinking[msg.id] && (
                          <div className="mt-1.5 space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 text-xs leading-relaxed text-slate-600 dark:border-neutral-800 dark:bg-[#262626] dark:text-neutral-300">
                            {steps.map((st) => (
                              <div key={st.step} className="space-y-0.5">
                                <p className="font-semibold text-slate-800 dark:text-neutral-100">
                                  {st.step}. {st.title}
                                </p>
                                <p className="text-slate-600 dark:text-neutral-400">{st.detail}</p>
                              </div>
                            ))}
                            {msg.wordBreakdown && msg.wordBreakdown.length > 0 && (
                              <div className="border-t border-slate-200/80 pt-2.5 dark:border-neutral-700/80">
                                <p className="mb-1.5 font-semibold text-slate-800 dark:text-neutral-100">
                                  Análise palavra por palavra
                                </p>
                                <div className="space-y-1">
                                  {msg.wordBreakdown.map((wb, i) => (
                                    <p key={`${wb.word}-${i}`} className="text-[11px] text-slate-600 dark:text-neutral-400">
                                      <strong className="text-slate-800 dark:text-neutral-200">{wb.word}</strong>
                                      {wb.lemma && wb.lemma.toLowerCase() !== wb.word.toLowerCase() ? ` → ${wb.lemma}` : ''}{' '}
                                      <span className="opacity-75">
                                        ({wb.pos}{wb.tense ? ` · ${wb.tense}` : ''})
                                      </span>
                                      : {wb.meaning}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {plan && (!plan.thinkingSteps || plan.thinkingSteps.length === 0) && (
                    <div className="space-y-1.5 text-xs text-slate-500 dark:text-neutral-400">
                      {plan.expandedPrompt.toLowerCase() !== plan.originalPrompt.toLowerCase() && (
                        <p>
                          Entendi como:{' '}
                          <span className="font-medium text-slate-700 dark:text-neutral-300">
                            {plan.expandedPrompt}
                          </span>
                        </p>
                      )}
                      <p>
                        {plan.detectedTokens
                          .map((t) =>
                            t.raw.toLowerCase() !== t.canonical.toLowerCase()
                              ? `${t.raw} → ${t.canonical}`
                              : t.canonical
                          )
                          .join(' · ')}
                      </p>
                    </div>
                  )}

                  {/* Ações rápidas para Script / Bookmarklet */}
                  {(msg.bookmarklet || plan?.bookmarklet) && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(msg.bookmarklet || plan?.bookmarklet || '', `bm-${msg.id}`)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-900/50"
                      >
                        {copiedId === `bm-${msg.id}` ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Bookmarklet copiado!</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5" />
                            <span>Copiar Bookmarklet</span>
                          </>
                        )}
                      </button>
                      {msg.files?.scriptJs && (
                        <button
                          type="button"
                          onClick={() => handleCopyText(msg.files?.scriptJs || '', `js-${msg.id}`)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-200 dark:hover:bg-[#333333]"
                        >
                          {copiedId === `js-${msg.id}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span>JS copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar JS</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Cartão Artifact clicável + Botão de Diff quando houve alteração */}
                  {plan && msg.files && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => onSelectMessage(msg)}
                        className={`flex w-full max-w-md items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                          isSelected
                            ? 'border-slate-400 bg-slate-50 dark:border-neutral-500 dark:bg-[#2a2a2a]'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-neutral-800 dark:bg-[#262626] dark:hover:border-neutral-700 dark:hover:bg-[#2c2c2c]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-200">
                            {plan.mode === 'single' ? (
                              <FileCode2 className="h-4.5 w-4.5" />
                            ) : (
                              <FolderCode className="h-4.5 w-4.5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-neutral-100">
                              {plan.customTitle}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400 tabular-nums">
                              {plan.filename
                                ? plan.filename
                                : plan.mode === 'single'
                                  ? 'index.html'
                                  : 'index.html · style.css · script.js'}
                              {plan.includedAssets.length > 0
                                ? ` · ${plan.includedAssets.length} SVG/Base64`
                                : ''}
                              {' · '}
                              {plan.elapsedMs} ms
                            </p>
                          </div>
                        </div>
                        <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                          <span>{isSelected ? 'Aberto' : 'Abrir'}</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      </button>

                      {plan.diff?.changed && (
                        <button
                          type="button"
                          onClick={() => onSelectMessage(msg, 'diff')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-[#303030] tabular-nums"
                        >
                          <GitCompare className="h-3.5 w-3.5" />
                          <span className="text-emerald-600 dark:text-emerald-400">+{plan.diff.added}</span>
                          <span className="text-red-500">-{plan.diff.removed}</span>
                          <span>Ver Diff</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {isThinking && (
            <div className="flex items-start gap-3.5">
              <div
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white dark:border-neutral-700 dark:bg-neutral-800"
                aria-hidden="true"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0 flex-1 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs dark:border-neutral-800 dark:bg-[#262626]">
                <p className="font-semibold text-slate-800 dark:text-neutral-100">{thinkingStage}</p>
                {liveSteps.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {liveSteps.map((st, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-slate-600 dark:text-neutral-300">
                        {st.status === 'done' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        ) : st.status === 'running' ? (
                          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-blue-500" />
                        ) : (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300 dark:bg-neutral-600" />
                        )}
                        <span className={st.status === 'pending' ? 'opacity-50' : 'font-medium'}>
                          {st.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Composer fixo inferior */}
      <div className="shrink-0 bg-gradient-to-t from-white via-white to-white/80 px-4 pt-2 pb-4 dark:from-[#212121] dark:via-[#212121] dark:to-[#212121]/80 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-2">
          {pendingAction && !isThinking && (
            <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/75 px-3.5 py-2.5 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-emerald-950 dark:text-emerald-100">
                    {pendingAction.kind === 'edit_prompt' || pendingAction.kind === 'build_prompt'
                      ? `Confirmar ação: ${pendingAction.summary}`
                      : pendingAction.summary}
                  </p>
                  {pendingAction.hint && (
                    <p className="mt-0.5 text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                      {pendingAction.hint}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(pendingAction.kind === 'edit_prompt' || pendingAction.kind === 'build_prompt') && (
                    <button
                      type="button"
                      onClick={() => handleSend('sim')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Sim, pode fazer</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSend('não')}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-300 dark:hover:bg-[#333333]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
              {pendingAction.kind === 'choice' && pendingAction.options && pendingAction.options.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pendingAction.options.map((opt, idx) => (
                    <button
                      key={`${opt.label}-${idx}`}
                      type="button"
                      onClick={() => handleSend(String(idx + 1))}
                      className="rounded-lg border border-emerald-300/80 bg-white px-2.5 py-1 text-xs font-medium text-emerald-900 transition-colors hover:bg-emerald-100/70 dark:border-emerald-800 dark:bg-[#1f2f28] dark:text-emerald-100 dark:hover:bg-emerald-900/50"
                    >
                      <span className="mr-1 font-semibold opacity-70">{idx + 1}.</span>
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {!pendingAction && !isThinking && !catalogOpen && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(isChatMode ? CHAT_QUICK_CHIPS : getContextualSuggestions(activePlan ?? null)).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => handleSend(sug)}
                  className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-neutral-800 dark:bg-[#262626] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-[#2f2f2f]"
                >
                  {sug}
                </button>
              ))}
              {!isChatMode && (
                <button
                  type="button"
                  onClick={() => {
                    setCatalogCategory('recomendadas');
                    setCatalogOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/90 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>+100 opções HTML</span>
                </button>
              )}
            </div>
          )}

          {composer}
          <p className="text-center text-[11px] text-slate-400 dark:text-neutral-500">
            {isChatMode
              ? 'kali-chat-100m.db · conversa pura em português (sem código) · Wikipédia PT-BR opcional'
              : 'kali-coder-20m.db · código gerado localmente · sem API externa'}
          </p>
        </div>
      </div>
    </div>
  );
}
