import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Brain,
  ChevronDown,
  ChevronRight,
  CornerDownLeft,
  FileCode2,
  FolderCode,
} from 'lucide-react';
import type { AutocompleteSuggestion, ChatMessage, OutputMode } from '../types';
import { ForjaDatabase } from '../engine/sqliteStore';
import { getAutocompleteSuggestions } from '../engine/synthesizer';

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
  isThinking?: boolean;
  thinkingStage?: string;
  onModeChange: (mode: OutputMode) => void;
  onSubmitPrompt: (prompt: string) => void;
  onSelectMessage: (msg: ChatMessage) => void;
}

const STARTER_PROMPTS = [
  {
    title: 'Hello World em HTML',
    prompt: 'hello world em html simples',
    detail: 'Peça depois: "somente texto", "sem fonte" ou "sem css"',
  },
  {
    title: 'Jogo do Dino Chrome',
    prompt: 'faz jogo do dino chrome com som e recorde',
    detail: 'Peça depois: "coloque um final de chegada" ou "3 vidas"',
  },
  {
    title: 'Quero um site',
    prompt: 'quero um site',
    detail: 'Pergunta antes sem adivinhar e monta sob medida',
  },
  {
    title: 'Site para Gamer',
    prompt: 'faz um site para gamer',
    detail: 'Tema escuro, catálogo de jogos/setup e clã',
  },
];

export function ChatPanel({
  db,
  messages,
  activeMessageId,
  artifactOpen,
  mode,
  isThinking = false,
  thinkingStage = 'Pensando na resposta…',
  onModeChange,
  onSubmitPrompt,
  onSelectMessage,
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [expandedThinking, setExpandedThinking] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const toggleThinking = (id: string) => {
    setExpandedThinking((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isEmpty = messages.length === 0;

  const suggestions: AutocompleteSuggestion[] = useMemo(() => {
    if (!db || !input.trim()) return [];
    return getAutocompleteSuggestions(db, input, 5);
  }, [db, input]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text) return;
    onSubmitPrompt(text);
    setInput('');
    setSelectedIdx(0);
    inputRef.current?.focus();
  };

  const applySuggestion = (phrase: string) => {
    setInput(phrase);
    setSelectedIdx(0);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (suggestions.length > 0 && focused) {
      if (e.key === 'Tab') {
        e.preventDefault();
        applySuggestion(suggestions[selectedIdx]?.fullPhrase || suggestions[0].fullPhrase);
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
      handleSend();
    }
  };

  const composer = (
    <div className="relative w-full">
      {focused && suggestions.length > 0 && (
        <div
          className="absolute inset-x-0 bottom-full z-20 mb-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-neutral-700 dark:bg-[#2a2a2a]"
          role="listbox"
          aria-label="Sugestões do banco .db"
        >
          <div className="border-b border-slate-100 px-3.5 py-1.5 text-[11px] font-medium text-slate-500 dark:border-neutral-700/70 dark:text-neutral-400">
            Autocompletar do banco local · Tab completa · Enter envia
          </div>
          {suggestions.map((s, i) => {
            const active = i === selectedIdx;
            return (
              <button
                key={`${s.source}-${s.id}-${s.fullPhrase}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSend(s.fullPhrase);
                }}
                onMouseEnter={() => setSelectedIdx(i)}
                className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-slate-100 text-slate-900 dark:bg-neutral-700/70 dark:text-white'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-neutral-200 dark:hover:bg-neutral-700/40'
                }`}
              >
                <span className="truncate">{s.fullPhrase}</span>
                <span className="flex shrink-0 items-center gap-1 text-[11px] text-slate-400 dark:text-neutral-400 whitespace-nowrap">
                  <span>{s.category}</span>
                  <CornerDownLeft className="h-3 w-3" />
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-3xl border border-slate-200/90 bg-white px-4 pt-3 pb-2.5 shadow-sm transition-shadow focus-within:border-slate-300 focus-within:shadow-md dark:border-neutral-700 dark:bg-[#2f2f2f] dark:focus-within:border-neutral-600">
        <textarea
          ref={inputRef}
          rows={isEmpty ? 2 : 1}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setSelectedIdx(0);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 120)}
          onKeyDown={handleKeyDown}
          placeholder='Converse, peça um site/app ou edite o aberto (ex.: "troca o tema para escuro")'
          className="max-h-40 w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-900 outline-none placeholder:text-slate-400 dark:text-neutral-100 dark:placeholder:text-neutral-400"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-neutral-800"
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

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim()}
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

  // Tela inicial estilo ChatGPT / Claude
  if (isEmpty) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-5 pb-12">
        <div className="w-full max-w-2xl">
          <h1 className="text-center text-3xl font-semibold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl [text-wrap:balance]">
            O que vamos construir hoje?
          </h1>
          <p className="mt-2.5 text-center text-sm text-slate-500 dark:text-neutral-400">
            Digite em português — tudo é gerado localmente pelo banco forjadb_pt.db, sem API.
          </p>

          <div className="mt-7">{composer}</div>
          {isThinking && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-neutral-400">
              <Brain className="h-3.5 w-3.5 animate-pulse" />
              <span>{thinkingStage}</span>
            </div>
          )}

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {STARTER_PROMPTS.map((item) => (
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

  // Conversa ativa estilo ChatGPT / Claude com cartões Artifact embutidos
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-7">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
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
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                  aria-hidden="true"
                >
                  F
                </div>

                <div className="min-w-0 flex-1 space-y-3">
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
                          onClick={() => handleSend(qr)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-40 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-200 dark:hover:border-neutral-600 dark:hover:bg-[#333333]"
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

                  {/* Cartão Artifact clicável estilo Claude / ChatGPT Canvas */}
                  {plan && msg.files && (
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
                            {plan.mode === 'single'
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
                  )}
                </div>
              </div>
            );
          })}
          {isThinking && (
            <div className="flex items-center gap-3.5 text-sm text-slate-500 dark:text-neutral-400">
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white dark:border-neutral-700 dark:bg-neutral-800"
                aria-hidden="true"
              >
                <Brain className="h-3.5 w-3.5 animate-pulse" />
              </div>
              <span>{thinkingStage}</span>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Composer fixo inferior */}
      <div className="shrink-0 bg-gradient-to-t from-white via-white to-white/80 px-4 pt-2 pb-4 dark:from-[#212121] dark:via-[#212121] dark:to-[#212121]/80 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {composer}
          <p className="mt-2 text-center text-[11px] text-slate-400 dark:text-neutral-500">
            Processado 100% localmente pelo arquivo forjadb_pt.db · sem API externa
          </p>
        </div>
      </div>
    </div>
  );
}
