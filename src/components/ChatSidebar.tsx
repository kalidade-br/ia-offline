import { useState } from 'react';
import {
  Code2,
  Database,
  Download,
  Image as ImageIcon,
  MessageSquare,
  Moon,
  PanelLeftClose,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react';
import type { ConversationThread, WorkspaceView } from '../types';

interface ChatSidebarProps {
  open: boolean;
  view: WorkspaceView;
  threads: ConversationThread[];
  activeThreadId: string | null;
  darkMode: boolean;
  dbSizeKb: string;
  onClose: () => void;
  onNewChat: () => void;
  onSelectThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  onDeleteAllThreads: () => void;
  onChangeView: (view: WorkspaceView) => void;
  onDownloadDb: () => void;
  onDownloadChatDb: () => void;
  onToggleDark: () => void;
}

export function ChatSidebar({
  open,
  view,
  threads,
  activeThreadId,
  darkMode,
  dbSizeKb,
  onClose,
  onNewChat,
  onSelectThread,
  onDeleteThread,
  onDeleteAllThreads,
  onChangeView,
  onDownloadDb,
  onDownloadChatDb,
  onToggleDark,
}: ChatSidebarProps) {
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  if (!open) return null;

  return (
    <>
      {/* Backdrop no mobile */}
      <div
        className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="fixed inset-y-0 left-0 z-40 flex w-[260px] shrink-0 flex-col border-r border-slate-200/80 bg-[#f6f6f7] dark:border-neutral-800 dark:bg-[#171717] lg:static">
        {/* Topo da barra lateral */}
        <div className="flex items-center justify-between px-3.5 py-3">
          <button
            onClick={() => onChangeView('studio')}
            className="text-base font-bold tracking-tight text-slate-900 dark:text-neutral-100 whitespace-nowrap"
          >
            Forja
          </button>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            title="Recolher barra lateral"
            aria-label="Recolher barra lateral"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Botão Nova conversa */}
        <div className="px-2.5 pb-2">
          <button
            onClick={onNewChat}
            className="flex w-full items-center gap-2 rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-neutral-700/80 dark:bg-neutral-800/70 dark:text-neutral-100 dark:hover:bg-neutral-800"
          >
            <Plus className="h-4 w-4 text-slate-600 dark:text-neutral-300" />
            <span>Nova conversa</span>
          </button>
        </div>

        {/* Lista de conversas recentes */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          <div className="flex items-center justify-between gap-2 px-2.5 pb-1.5">
            <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-500 whitespace-nowrap">
              Conversas recentes
            </p>
            {threads.length > 0 && !confirmClearAll && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="text-[11px] font-medium text-slate-400 transition-colors hover:text-red-600 dark:text-neutral-500 dark:hover:text-red-400 whitespace-nowrap shrink-0"
                title="Excluir todas as conversas salvas"
              >
                Excluir todas
              </button>
            )}
            {threads.length > 0 && confirmClearAll && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAllThreads();
                    setConfirmClearAll(false);
                  }}
                  className="text-[11px] font-semibold text-red-600 hover:underline dark:text-red-400 whitespace-nowrap"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="text-[11px] text-slate-500 hover:underline dark:text-neutral-400 whitespace-nowrap"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
          {threads.length === 0 ? (
            <p className="px-2.5 py-2 text-xs text-slate-400 dark:text-neutral-500">
              Suas conversas aparecerão aqui.
            </p>
          ) : (
            <div className="space-y-0.5">
              {threads.map((t) => {
                const isActive = view === 'studio' && t.id === activeThreadId;
                return (
                  <div
                    key={t.id}
                    className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-slate-200/80 font-medium text-slate-900 dark:bg-neutral-800 dark:text-neutral-100'
                        : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-200'
                    }`}
                  >
                    <button
                      onClick={() => onSelectThread(t.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      {t.model === 'chat' ? (
                        <MessageSquare className="h-3.5 w-3.5 shrink-0 text-sky-500 opacity-85" />
                      ) : (
                        <Code2 className="h-3.5 w-3.5 shrink-0 text-emerald-500 opacity-80" />
                      )}
                      <span className="truncate">{t.title}</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteThread(t.id);
                      }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-0 transition-opacity hover:bg-slate-300/70 hover:text-red-600 group-hover:opacity-100 dark:hover:bg-neutral-700 dark:hover:text-red-400"
                      title="Excluir conversa"
                      aria-label="Excluir conversa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Navegação inferior estilo ChatGPT / Claude */}
        <div className="space-y-0.5 border-t border-slate-200/80 p-2 dark:border-neutral-800">
          <button
            onClick={() => onChangeView('assets')}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
              view === 'assets'
                ? 'bg-slate-200/80 font-medium text-slate-900 dark:bg-neutral-800 dark:text-neutral-100'
                : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-200'
            }`}
          >
            <ImageIcon className="h-4 w-4 shrink-0" />
            <span>Sprites SVG</span>
          </button>

          <button
            onClick={() => onChangeView('database')}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
              view === 'database'
                ? 'bg-slate-200/80 font-medium text-slate-900 dark:bg-neutral-800 dark:text-neutral-100'
                : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-200'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Database className="h-4 w-4 shrink-0" />
              <span>Banco .db</span>
            </span>
            <span className="text-[11px] tabular-nums opacity-60">{dbSizeKb}</span>
          </button>

          <button
            onClick={onDownloadDb}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-slate-600 transition-colors hover:bg-slate-200/50 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-200"
            title="Baixar banco de código kali-coder-20m.db"
          >
            <Download className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate">kali-coder-20m.db</span>
          </button>

          <button
            onClick={onDownloadChatDb}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-slate-600 transition-colors hover:bg-slate-200/50 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-200"
            title="Baixar banco conversacional kali-chat-100m.db"
          >
            <Download className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
            <span className="truncate">kali-chat-100m.db</span>
          </button>

          <button
            onClick={onToggleDark}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-200/50 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-200"
          >
            {darkMode ? (
              <Sun className="h-4 w-4 shrink-0" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" />
            )}
            <span>{darkMode ? 'Tema claro' : 'Tema escuro'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
