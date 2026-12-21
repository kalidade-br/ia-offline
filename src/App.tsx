import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { ChatSidebar } from './components/ChatSidebar';
import { ChatPanel } from './components/ChatPanel';
import { CodePreviewPane } from './components/CodePreviewPane';
import { AssetStudioView } from './components/AssetStudioView';
import { DatabaseView } from './components/DatabaseView';
import { forjaDb } from './engine/sqliteStore';
import { synthesizeApplication } from './engine/synthesizer';
import { routeUserMessage } from './engine/assistantBrain';
import type {
  BlueprintSummary,
  ChatMessage,
  ConversationThread,
  DatabaseStats,
  GeneratedFiles,
  GenerationPlan,
  HtmlRuleRecord,
  OutputMode,
  SvgAssetRecord,
  WorkspaceView,
} from './types';

const THREADS_STORAGE_KEY = 'forja_threads_v1';
const PREFS_STORAGE_KEY = 'forja_prefs_v1';
const CLEARED_FLAG_KEY = 'forja_cleared_v1';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function makeThreadTitle(prompt: string): string {
  const clean = prompt.trim();
  if (!clean) return 'Nova conversa';
  const capped = clean.length > 34 ? `${clean.slice(0, 34).trim()}…` : clean;
  return capped.charAt(0).toUpperCase() + capped.slice(1);
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<WorkspaceView>('studio');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [artifactOpen, setArtifactOpen] = useState(false);
  const [mode, setMode] = useState<OutputMode>('single');
  const [darkMode, setDarkMode] = useState(false);

  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [assets, setAssets] = useState<SvgAssetRecord[]>([]);
  const [rules, setRules] = useState<HtmlRuleRecord[]>([]);
  const [blueprints, setBlueprints] = useState<BlueprintSummary[]>([]);

  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<GenerationPlan | null>(null);
  const [activeFiles, setActiveFiles] = useState<GeneratedFiles | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const messages: ChatMessage[] = activeThread?.messages ?? [];

  const refreshMetadata = () => {
    setStats(forjaDb.getStats());
    setAssets(forjaDb.getAssets());
    setRules(forjaDb.getHtmlRules());
    setBlueprints(forjaDb.getBlueprints());
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Salva todas as preferências de interface no localStorage
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ darkMode, mode, sidebarOpen, activeThreadId })
      );
    } catch {
      // Ignora erro de quota
    }
  }, [darkMode, mode, sidebarOpen, activeThreadId, ready]);

  // Persiste todas as conversas e aplicações geradas/editadas no localStorage
  useEffect(() => {
    if (!ready) return;
    try {
      const slim = threads.slice(0, 30);
      localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(slim));
    } catch {
      // Em caso de quota cheia, mantém as 12 conversas mais recentes
      try {
        localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads.slice(0, 12)));
      } catch {
        // noop
      }
    }
  }, [threads, ready]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await forjaDb.init();
        if (!mounted) return;
        refreshMetadata();

        let savedPrefs: {
          darkMode?: boolean;
          mode?: OutputMode;
          sidebarOpen?: boolean;
          activeThreadId?: string | null;
        } = {};
        try {
          const rawPrefs = localStorage.getItem(PREFS_STORAGE_KEY);
          if (rawPrefs) savedPrefs = JSON.parse(rawPrefs);
        } catch {
          savedPrefs = {};
        }

        if (typeof savedPrefs.darkMode === 'boolean') setDarkMode(savedPrefs.darkMode);
        if (savedPrefs.mode === 'single' || savedPrefs.mode === 'separated') setMode(savedPrefs.mode);
        if (typeof savedPrefs.sidebarOpen === 'boolean') setSidebarOpen(savedPrefs.sidebarOpen);

        let loadedThreads: ConversationThread[] = [];
        try {
          const raw = localStorage.getItem(THREADS_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) loadedThreads = parsed;
          }
        } catch {
          loadedThreads = [];
        }

        const wasCleared = localStorage.getItem(CLEARED_FLAG_KEY) === '1';

        // Cria apenas uma conversa inicial de exemplo na primeira abertura (nunca recria se o usuário excluiu tudo)
        if (loadedThreads.length === 0 && !wasCleared) {
          const samplePrompt = 'faz jogo do dino chrome com som e recorde';
          const { plan, files } = synthesizeApplication(forjaDb, samplePrompt, 'single');
          const botId = 'sample-bot';
          loadedThreads = [
            {
              id: 'sample-thread',
              title: 'Jogo do Dino Chrome',
              updatedAt: Date.now(),
              mode: 'single',
              messages: [
                {
                  id: 'sample-user',
                  role: 'user',
                  text: samplePrompt,
                  timestamp: Date.now() - 1000,
                },
                {
                  id: botId,
                  role: 'assistant',
                  kind: 'build',
                  text: `Criei o "${plan.customTitle}" direto do banco local forjadb_pt.db. Ele já inclui sprites SVG em Base64 embutidos no código, ciclo dia/noite, som e recorde salvo. Você pode pedir mudanças aqui no chat (ex.: "troca o tema para escuro").`,
                  timestamp: Date.now(),
                  plan,
                  files,
                },
              ],
            },
          ];
        }

        setThreads(loadedThreads);
        if (
          savedPrefs.activeThreadId &&
          loadedThreads.some((t) => t.id === savedPrefs.activeThreadId)
        ) {
          const resumed = loadedThreads.find((t) => t.id === savedPrefs.activeThreadId)!;
          setActiveThreadId(resumed.id);
          const lastArtifact = [...resumed.messages]
            .reverse()
            .find((m) => m.role === 'assistant' && m.plan && m.files);
          if (lastArtifact?.plan && lastArtifact.files) {
            setActiveMessageId(lastArtifact.id);
            setActivePlan(lastArtifact.plan);
            setActiveFiles(lastArtifact.files);
            setArtifactOpen(true);
          }
        } else {
          setActiveThreadId(null);
          setArtifactOpen(false);
        }
        setReady(true);
      } catch (err) {
        if (!mounted) return;
        setError(
          err instanceof Error ? err.message : 'Erro ao inicializar o banco SQLite local.'
        );
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleNewChat = () => {
    setView('studio');
    setActiveThreadId(null);
    setActiveMessageId(null);
    setActivePlan(null);
    setActiveFiles(null);
    setArtifactOpen(false);
  };

  const handleSelectThread = (threadId: string) => {
    const found = threads.find((t) => t.id === threadId);
    if (!found) return;
    setView('studio');
    setActiveThreadId(found.id);
    setMode(found.mode);

    const lastArtifact = [...found.messages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.plan && m.files);

    if (lastArtifact && lastArtifact.plan && lastArtifact.files) {
      setActiveMessageId(lastArtifact.id);
      setActivePlan(lastArtifact.plan);
      setActiveFiles(lastArtifact.files);
      setArtifactOpen(true);
    } else {
      setActiveMessageId(null);
      setActivePlan(null);
      setActiveFiles(null);
      setArtifactOpen(false);
    }
  };

  const handleDeleteThread = (threadId: string) => {
    setThreads((prev) => {
      const next = prev.filter((t) => t.id !== threadId);
      if (next.length === 0) {
        try {
          localStorage.setItem(CLEARED_FLAG_KEY, '1');
        } catch {
          // noop
        }
      }
      return next;
    });
    if (activeThreadId === threadId) {
      handleNewChat();
    }
  };

  const handleDeleteAllThreads = () => {
    setThreads([]);
    try {
      localStorage.setItem(THREADS_STORAGE_KEY, '[]');
      localStorage.setItem(CLEARED_FLAG_KEY, '1');
    } catch {
      // noop
    }
    handleNewChat();
  };

  const appendMessages = (
    threadTitleHint: string,
    nextMode: OutputMode,
    newMessages: ChatMessage[]
  ) => {
    try {
      localStorage.removeItem(CLEARED_FLAG_KEY);
    } catch {
      // noop
    }
    if (!activeThreadId) {
      const newThread: ConversationThread = {
        id: `t-${Date.now()}`,
        title: makeThreadTitle(threadTitleHint),
        updatedAt: Date.now(),
        mode: nextMode,
        messages: newMessages,
      };
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(newThread.id);
    } else {
      setThreads((prev) =>
        prev
          .map((t) =>
            t.id === activeThreadId
              ? {
                  ...t,
                  updatedAt: Date.now(),
                  mode: nextMode,
                  messages: [...t.messages, ...newMessages],
                }
              : t
          )
          .sort((a, b) => b.updatedAt - a.updatedAt)
      );
    }
  };

  const handleSubmitPrompt = async (prompt: string) => {
    if (!ready || isThinking) return;
    const uid = `u-${Date.now()}`;
    const bid = `b-${Date.now() + 1}`;
    setIsThinking(true);
    try {
      // Cede um quadro de renderização para exibir a análise profunda da rede neural 1,08M+
      await new Promise((r) => setTimeout(r, 220));

      // Histórico de snapshots da conversa atual para suportar "desfaz / volta como estava"
      const artifactHistory = messages.filter((m) => m.role === 'assistant' && m.files && m.plan);
      const canUndo = artifactHistory.length >= 2;

      const outcome = routeUserMessage(
        forjaDb,
        prompt,
        mode,
        activeFiles,
        activePlan,
        canUndo
      );

    if (outcome.type === 'undo') {
      const prevSnap = artifactHistory[artifactHistory.length - 2];
      const restoredPlan = prevSnap.plan!;
      const restoredFiles = prevSnap.files!;
      appendMessages(prompt, restoredPlan.mode, [
        { id: uid, role: 'user', text: prompt, timestamp: Date.now() },
        {
          id: bid,
          role: 'assistant',
          kind: 'edit',
          text: outcome.reply,
          timestamp: Date.now(),
          thinkingSteps: outcome.thinkingSteps,
          plan: restoredPlan,
          files: restoredFiles,
        },
      ]);
      setActiveMessageId(bid);
      setActivePlan(restoredPlan);
      setActiveFiles(restoredFiles);
      setMode(restoredPlan.mode);
      setArtifactOpen(true);
      return;
    }

    if (outcome.type === 'chat') {
      appendMessages(prompt, mode, [
        { id: uid, role: 'user', text: prompt, timestamp: Date.now() },
        {
          id: bid,
          role: 'assistant',
          kind: 'chat',
          text: outcome.reply,
          timestamp: Date.now(),
          thinkingSteps: outcome.thinkingSteps,
        },
      ]);
      return;
    }

    if (outcome.type === 'edit') {
      appendMessages(outcome.plan.customTitle || prompt, outcome.plan.mode, [
        { id: uid, role: 'user', text: prompt, timestamp: Date.now() },
        {
          id: bid,
          role: 'assistant',
          kind: 'edit',
          text: outcome.reply,
          timestamp: Date.now(),
          thinkingSteps: outcome.thinkingSteps,
          plan: outcome.plan,
          files: outcome.files,
        },
      ]);
      setActiveMessageId(bid);
      setActivePlan(outcome.plan);
      setActiveFiles(outcome.files);
      setArtifactOpen(true);
      if (outcome.plan.mode !== mode) setMode(outcome.plan.mode);
      await forjaDb.logGeneration(prompt, outcome.plan.expandedPrompt, outcome.plan.blueprintId, outcome.plan.mode);
      setStats(forjaDb.getStats());
      return;
    }

    // Construção completa de novo app, jogo ou site por domínio (usa prompt corrigido/enriquecido)
    const effectiveBuildPrompt = outcome.resolvedPrompt || prompt;
    const { plan, files } = synthesizeApplication(forjaDb, effectiveBuildPrompt, mode);
    const summary =
      plan.blueprintId === 'generic_modular'
        ? `Montei uma aplicação modular personalizada ("${plan.customTitle}") combinando: ${plan.includedModules.join(', ')}. Clique no cartão abaixo para testar ou pedir ajustes (ex.: "troca o tema para escuro").`
        : plan.blueprintId.startsWith('domain_') || plan.blueprintId.startsWith('custom_')
        ? `Entendi o tema e montei "${plan.customTitle}" com paleta ${plan.theme.name}, recursos interativos (${plan.includedModules.slice(1).join(', ') || 'catálogo e lista'}) e ${plan.includedAssets.length} sprite(s) em código SVG/Base64. Você pode testar ou pedir mudanças direto no chat (ex.: "muda a cor para azul" ou "troca o título para ...").`
        : `Pronto! Gerei "${plan.customTitle}" a partir do banco local com ${plan.includedAssets.length} sprite(s) em código SVG/Base64. Se quiser alterar algo, é só pedir (ex.: "troca o tema", "tira o som", "separa os arquivos").`;

    appendMessages(plan.customTitle || prompt, plan.mode, [
      { id: uid, role: 'user', text: prompt, timestamp: Date.now() },
      {
        id: bid,
        role: 'assistant',
        kind: 'build',
        text: summary,
        timestamp: Date.now(),
        thinkingSteps: plan.thinkingSteps,
        plan,
        files,
      },
    ]);

    setActiveMessageId(bid);
    setActivePlan(plan);
    setActiveFiles(files);
    setArtifactOpen(true);
    if (plan.mode !== mode) setMode(plan.mode);

    await forjaDb.logGeneration(prompt, plan.expandedPrompt, plan.blueprintId, plan.mode);
    setStats(forjaDb.getStats());
    } finally {
      setIsThinking(false);
    }
  };

  const handleModeChange = (nextMode: OutputMode) => {
    setMode(nextMode);
    if (activePlan) {
      setActivePlan({ ...activePlan, mode: nextMode });
    }
    if (activeThreadId) {
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThreadId ? { ...t, mode: nextMode } : t))
      );
    }
  };

  const handleSelectMessage = (msg: ChatMessage) => {
    if (!msg.plan || !msg.files) return;
    setActiveMessageId(msg.id);
    setActivePlan(msg.plan);
    setActiveFiles(msg.files);
    setMode(msg.plan.mode);
    setArtifactOpen(true);
  };

  const handleChangeFile = (tab: 'index.html' | 'style.css' | 'script.js', value: string) => {
    setActiveFiles((prev) => {
      if (!prev) return prev;
      const updated =
        tab === 'index.html'
          ? mode === 'single'
            ? { ...prev, singleHtml: value }
            : { ...prev, indexHtml: value }
          : tab === 'style.css'
          ? { ...prev, styleCss: value }
          : { ...prev, scriptJs: value };

      if (activeThreadId && activeMessageId) {
        setThreads((list) =>
          list.map((t) =>
            t.id === activeThreadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === activeMessageId ? { ...m, files: updated } : m
                  ),
                }
              : t
          )
        );
      }
      return updated;
    });
  };

  const handleDownloadProject = async () => {
    if (!activeFiles || !activePlan) return;
    const slug = activePlan.blueprintId || 'projeto';
    if (mode === 'single') {
      triggerDownload(
        new Blob([activeFiles.singleHtml], { type: 'text/html;charset=utf-8' }),
        `${slug}.html`
      );
      return;
    }
    const zip = new JSZip();
    zip.file('index.html', activeFiles.indexHtml);
    zip.file('style.css', activeFiles.styleCss);
    zip.file('script.js', activeFiles.scriptJs);
    const content = await zip.generateAsync({ type: 'blob' });
    triggerDownload(content, `${slug}_separado.zip`);
  };

  const handleDownloadDb = () => {
    if (!ready) return;
    const bytes = forjaDb.exportBytes();
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    triggerDownload(new Blob([copy], { type: 'application/x-sqlite3' }), 'forjadb_pt.db');
  };

  const handleImportDb = async (file: File) => {
    const buf = new Uint8Array(await file.arrayBuffer());
    await forjaDb.importBytes(buf);
    refreshMetadata();
  };

  const handleResetDb = async () => {
    await forjaDb.resetToDefault();
    refreshMetadata();
  };

  const headerTitle =
    view === 'studio'
      ? activeThread?.title || 'Forja'
      : view === 'assets'
      ? 'Sprites SVG'
      : 'Banco .db';

  return (
    <div className="flex h-screen overflow-hidden bg-white text-slate-900 dark:bg-[#212121] dark:text-neutral-100">
      {/* Barra lateral estilo ChatGPT / Claude */}
      <ChatSidebar
        open={sidebarOpen}
        view={view}
        threads={threads}
        activeThreadId={activeThreadId}
        darkMode={darkMode}
        dbSizeKb={
          stats
            ? stats.fileSizeBytes >= 1024 * 1024
              ? `${(stats.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB`
              : `${(stats.fileSizeBytes / 1024).toFixed(0)} KB`
            : ''
        }
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectThread={handleSelectThread}
        onDeleteThread={handleDeleteThread}
        onDeleteAllThreads={handleDeleteAllThreads}
        onChangeView={setView}
        onDownloadDb={handleDownloadDb}
        onToggleDark={() => setDarkMode((d) => !d)}
      />

      {/* Coluna principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topo minimalista */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-slate-100 px-3.5 dark:border-neutral-800/80">
          <div className="flex min-w-0 items-center gap-2">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                title="Abrir barra lateral"
                aria-label="Abrir barra lateral"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            <span className="truncate text-sm font-semibold text-slate-800 dark:text-neutral-100">
              {headerTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {view === 'studio' && activeFiles && (
              <button
                onClick={() => setArtifactOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
              >
                {artifactOpen ? (
                  <>
                    <PanelRightClose className="h-3.5 w-3.5" />
                    <span>Ocultar prévia</span>
                  </>
                ) : (
                  <>
                    <PanelRightOpen className="h-3.5 w-3.5" />
                    <span>Mostrar prévia</span>
                  </>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Área de conteúdo */}
        {error ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <div className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-center dark:border-red-900/50 dark:bg-neutral-900">
              <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                Falha ao carregar o banco local
              </p>
              <p className="mt-2 text-xs text-slate-600 dark:text-neutral-400">{error}</p>
            </div>
          </div>
        ) : !ready ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-500 dark:text-neutral-400">
            Carregando banco local forjadb_pt.db...
          </div>
        ) : view === 'studio' ? (
          <main className="relative flex min-h-0 flex-1 overflow-hidden">
            {/* Conversa central */}
            <div
              className={`min-w-0 flex-1 transition-all ${
                artifactOpen && activeFiles ? 'hidden lg:block lg:w-[46%] lg:flex-none' : ''
              }`}
            >
              <ChatPanel
                db={forjaDb}
                messages={messages}
                activeMessageId={activeMessageId}
                artifactOpen={artifactOpen}
                mode={mode}
                isThinking={isThinking}
                onModeChange={handleModeChange}
                onSubmitPrompt={handleSubmitPrompt}
                onSelectMessage={handleSelectMessage}
              />
            </div>

            {/* Painel lateral Artifacts / Prévia (abre sob demanda estilo Claude/ChatGPT Canvas) */}
            {artifactOpen && activeFiles && activePlan && (
              <div className="min-w-0 flex-1">
                <CodePreviewPane
                  files={activeFiles}
                  plan={activePlan}
                  mode={mode}
                  assets={assets}
                  onChangeFile={handleChangeFile}
                  onDownloadProject={handleDownloadProject}
                  onClose={() => setArtifactOpen(false)}
                />
              </div>
            )}
          </main>
        ) : view === 'assets' ? (
          <main className="flex-1 overflow-y-auto bg-slate-50/70 dark:bg-[#1b1b1b]">
            <AssetStudioView
              assets={assets}
              onSaveAsset={async (asset) => {
                await forjaDb.saveSvgAsset(asset);
                refreshMetadata();
              }}
            />
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto bg-slate-50/70 dark:bg-[#1b1b1b]">
            {stats && (
              <DatabaseView
                stats={stats}
                rules={rules}
                blueprints={blueprints}
                onDownloadDb={handleDownloadDb}
                onImportDb={handleImportDb}
                onResetDb={handleResetDb}
                onTrainWord={async (w, c, i) => {
                  await forjaDb.trainWord(w, c, i);
                  refreshMetadata();
                }}
                onTrainPhrase={async (p, f, c, b) => {
                  await forjaDb.trainPhrase(p, f, c, b);
                  refreshMetadata();
                }}
                onRunSql={(q) => forjaDb.runCustomSql(q)}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
