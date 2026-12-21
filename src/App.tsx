import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Brain, PanelLeftOpen, PanelRightClose, PanelRightOpen, Terminal, Trash2, X } from 'lucide-react';
import { ChatSidebar } from './components/ChatSidebar';
import { ChatPanel } from './components/ChatPanel';
import { CodePreviewPane } from './components/CodePreviewPane';
import { AssetStudioView } from './components/AssetStudioView';
import { DatabaseView } from './components/DatabaseView';
import { ApiTesterModal } from './components/ApiTesterModal';
import { injectBase64Image, processDevIaRequest, inspectCode } from '../api/_devIaCore.js';
import { wrapUploadedFileAsArtifact } from './engine/scriptArtifactHelper';
import { forjaDb } from './engine/sqliteStore';
import { synthesizeApplication } from './engine/synthesizer';
import { routeUserMessage } from './engine/assistantBrain';
import { downloadKaliChatDbFile, runKaliChatTurn } from './engine/kaliChatClient';
import {
  createEmptyMemory,
  rebuildMemoryFromMessages,
  recordActionInMemory,
} from './engine/conversationMemory';
import type {
  ActiveModel,
  BlueprintSummary,
  ChatMessage,
  CodeTab,
  ConversationMemory,
  ConversationThread,
  DatabaseStats,
  GeneratedFiles,
  GenerationPlan,
  HtmlRuleRecord,
  OutputMode,
  PendingBrief,
  SvgAssetRecord,
  UploadedFilePayload,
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
  const [activeModel, setActiveModel] = useState<ActiveModel>('coder');
  const [useWikipedia, setUseWikipedia] = useState(true);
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
  const [thinkingStage, setThinkingStage] = useState('Pensando na resposta…');
  const [liveSteps, setLiveSteps] = useState<{ title: string; status: 'done' | 'running' | 'pending' }[]>([]);
  const [preferredTab, setPreferredTab] = useState<CodeTab | null>(null);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const messages: ChatMessage[] = activeThread?.messages ?? [];
  const activeMemory: ConversationMemory | null = activeThread?.memory ?? null;
  const memoryCount = activeMemory
    ? activeMemory.facts.length + activeMemory.preferences.length + activeMemory.actions.length
    : 0;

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
        JSON.stringify({ darkMode, mode, activeModel, useWikipedia, sidebarOpen, activeThreadId })
      );
    } catch {
      // Ignora erro de quota
    }
  }, [darkMode, mode, activeModel, useWikipedia, sidebarOpen, activeThreadId, ready]);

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
          activeModel?: ActiveModel;
          useWikipedia?: boolean;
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
        if (savedPrefs.activeModel === 'coder' || savedPrefs.activeModel === 'chat') setActiveModel(savedPrefs.activeModel);
        if (typeof savedPrefs.useWikipedia === 'boolean') setUseWikipedia(savedPrefs.useWikipedia);
        if (typeof savedPrefs.sidebarOpen === 'boolean') setSidebarOpen(savedPrefs.sidebarOpen);

        let loadedThreads: ConversationThread[] = [];
        try {
          const raw = localStorage.getItem(THREADS_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              loadedThreads = parsed.map((t: ConversationThread) => ({
                ...t,
                memory: t.memory ?? rebuildMemoryFromMessages(t.messages || []),
              }));
            }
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
                  text: `Criei o "${plan.customTitle}" direto do modelo **kali-coder-20m.db**. Ele já inclui sprites SVG em Base64 embutidos no código, ciclo dia/noite, som e recorde salvo. Você pode pedir mudanças aqui no chat (ex.: "câmera em primeira pessoa") ou trocar para o **kali-chat-100m.db** para conversar livremente em português!`,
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
    setMemoryOpen(false);
  };

  const handleClearActiveMemory = () => {
    if (!activeThreadId) return;
    setThreads((prev) =>
      prev.map((t) => (t.id === activeThreadId ? { ...t, memory: createEmptyMemory() } : t))
    );
    setMemoryOpen(false);
  };

  const handleSelectThread = (threadId: string) => {
    const found = threads.find((t) => t.id === threadId);
    if (!found) return;
    setView('studio');
    setActiveThreadId(found.id);
    setMode(found.mode);
    setActiveModel(found.model ?? 'coder');
    setMemoryOpen(false);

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
    newMessages: ChatMessage[],
    nextPendingBrief?: PendingBrief | null,
    nextMemory?: ConversationMemory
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
        model: activeModel,
        pendingBrief: nextPendingBrief ?? null,
        memory: nextMemory ?? rebuildMemoryFromMessages(newMessages),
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
                  model: activeModel,
                  pendingBrief: nextPendingBrief !== undefined ? nextPendingBrief : t.pendingBrief,
                  memory: nextMemory !== undefined ? nextMemory : t.memory,
                  messages: [...t.messages, ...newMessages],
                }
              : t
          )
          .sort((a, b) => b.updatedAt - a.updatedAt)
      );
    }
  };

  const handleSubmitPrompt = async (prompt: string, attachment?: UploadedFilePayload | null) => {
    if (!ready || isThinking) return;
    const uid = `u-${Date.now()}`;
    const bid = `b-${Date.now() + 1}`;
    setIsThinking(true);
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    try {
      // Fluxo dedicado: kali-chat-100m.db (APENAS conversa livre em português, estudo, cálculos, histórias e Wikipédia PT-BR)
      if (activeModel === 'chat') {
        const chatStages = [
          'Lendo cada palavra e analisando conjugações',
          'Ativando neurônios e domínios de significado',
          'Consultando enciclopédia / Wikipédia PT-BR',
          'Formando resposta natural em português',
        ];
        const setChatStage = (idx: number, label: string) => {
          setThinkingStage(label);
          setLiveSteps(
            chatStages.map((title, i) => ({
              title,
              status: i < idx ? 'done' : i === idx ? 'running' : 'pending',
            }))
          );
        };
        setChatStage(0, 'Pensando · analisando cada palavra e verbo…');
        await delay(140);
        setChatStage(1, 'Pensando · conectando significados e memória…');
        await delay(160);
        setChatStage(2, useWikipedia ? 'Buscando conhecimento local e Wikipédia PT-BR…' : 'Consultando enciclopédia offline…');

        const chatRes = await runKaliChatTurn({
          message: prompt,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          db: forjaDb,
          useWikipedia,
        });

        setChatStage(3, 'Organizando frases em português…');
        await delay(110);
        setLiveSteps(chatStages.map((title) => ({ title, status: 'done' })));

        const baseMem = activeMemory ?? createEmptyMemory();
        const nextMem: ConversationMemory = chatRes.learnedFact
          ? {
              ...baseMem,
              facts: [
                ...baseMem.facts.filter((f) => f.key !== chatRes.learnedFact!.key),
                {
                  key: chatRes.learnedFact.key,
                  label: chatRes.learnedFact.label,
                  value: chatRes.learnedFact.value,
                  sourceText: prompt,
                  timestamp: Date.now(),
                },
              ],
              updatedAt: Date.now(),
            }
          : baseMem;

        appendMessages(
          prompt,
          mode,
          [
            { id: uid, role: 'user', text: prompt, timestamp: Date.now(), modelId: 'kali-chat-100m.db' },
            {
              id: bid,
              role: 'assistant',
              kind: 'chat',
              text: chatRes.reply || 'Não consegui processar agora — tenta me dizer de outro jeito!',
              timestamp: Date.now(),
              thinkingSteps: chatRes.thinkingSteps,
              quickReplies: chatRes.quickReplies,
              modelId: 'kali-chat-100m.db',
              wordBreakdown: chatRes.wordBreakdown,
              activatedNeurons: chatRes.activatedNeurons,
              wikiUsed: chatRes.wikiUsed,
            },
          ],
          null,
          nextMem
        );
        setArtifactOpen(false);
        return;
      }

      // Fluxo especial: IMAGEM ENVIADA (.png, .jpg, .webp, .gif, .avif ou .svg com destino escolhido) -> Base64 ou injeção direta no jogo!
      if (attachment && (attachment.isImage || (attachment.language === 'svg' && attachment.dataUri && attachment.targetHint))) {
        const dataUri = attachment.dataUri || attachment.content;
        const wantsBase64Only =
          !activeFiles ||
          !activePlan ||
          attachment.targetHint === 'base64' ||
          /\b(so\s+base64|transforma\w*\s+em\s+base64|converte\w*\s+para\s+base64|gera\s+base64|me\s+manda\s+o\s+base64)\b/i.test(prompt);

        if (wantsBase64Only) {
          const safeName = attachment.name.replace(/</g, '&lt;').replace(/"/g, '');
          const snippet = `<!-- Imagem ${safeName} embutida em Base64 -->\n<img src="${dataUri}" alt="${safeName}" style="max-width:100%;image-rendering:pixelated;" />`;
          const base64Html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeName} · Base64</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;padding:20px}.card{background:#1e293b;border:1px solid #334155;border-radius:18px;padding:22px;max-width:560px;width:100%;text-align:center}.pic{max-width:260px;max-height:260px;margin:12px auto;display:block;border-radius:12px;background:#0f172a;padding:8px;image-rendering:pixelated}textarea{width:100%;height:96px;background:#020617;color:#93c5fd;border:1px solid #334155;border-radius:10px;padding:8px;font:11px ui-monospace,monospace;box-sizing:border-box}button{margin:8px 4px 0;padding:9px 14px;border:none;border-radius:10px;font-weight:700;cursor:pointer;background:#10b981;color:#022c22}</style></head><body><div class="card"><h2 style="margin:0 0 6px;font-size:17px">${safeName} → Base64</h2><img class="pic" src="${dataUri}" alt="" /><textarea id="u" readonly></textarea><div><button type="button" id="cp">Copiar Data URI Base64</button><button type="button" id="ch" style="background:#38bdf8;color:#082f49">Copiar tag &lt;img&gt;</button></div></div><script>const u=${JSON.stringify(dataUri)},h=${JSON.stringify(snippet)};document.getElementById('u').value=u;document.getElementById('cp').onclick=()=>navigator.clipboard?.writeText(u);document.getElementById('ch').onclick=()=>navigator.clipboard?.writeText(h);</script></body></html>`;
          const wrapped = wrapUploadedFileAsArtifact({
            filename: `${attachment.name.replace(/\.[^.]+$/, '')}-base64.html`,
            content: base64Html,
            language: 'html',
            review: inspectCode(base64Html, 'base64.html'),
            mode: 'single',
            steps: [
              { step: 1, title: 'Conversão para Base64', detail: `"${attachment.name}" convertida para Data URI (${(dataUri.length / 1024).toFixed(1)} KB).`, status: 'done' },
            ],
            elapsedMs: 12,
            prompt,
          });
          appendMessages(attachment.name, 'single', [
            { id: uid, role: 'user', text: prompt, timestamp: Date.now(), attachment: { name: attachment.name, size: attachment.size, language: 'image' } },
            { id: bid, role: 'assistant', kind: 'edit', text: `Converti **\`${attachment.name}\`** em **Base64** (${(dataUri.length / 1024).toFixed(1)} KB)! Você já pode copiar a Data URI ou a tag \`<img>\` pronta no painel ao lado.\n\nPara colocar essa imagem dentro de um jogo, crie ou abra o jogo e envie ela dizendo *"coloque o fundo do jogo com essa imagem"* ou *"usa como player"*.`, timestamp: Date.now(), plan: wrapped.plan, files: wrapped.files },
          ]);
          setActiveMessageId(bid);
          setActivePlan(wrapped.plan);
          setActiveFiles(wrapped.files);
          setPreferredTab('preview');
          setArtifactOpen(true);
          return;
        }

        const injected = injectBase64Image(
          activeFiles.singleHtml || activeFiles.indexHtml,
          prompt,
          dataUri,
          attachment.name,
          attachment.targetHint || ''
        );
        const nextFiles: GeneratedFiles = {
          ...activeFiles,
          singleHtml: injected.code,
          indexHtml: activePlan.mode === 'single' ? injected.code : activeFiles.indexHtml,
        };
        const imgSteps = [
          { step: 1, title: 'Conversão de imagem para Base64', detail: `"${attachment.name}" embutida 100% offline (${(dataUri.length / 1024).toFixed(1)} KB).`, status: 'done' as const },
          { step: 2, title: `Aplicação no destino (${injected.target})`, detail: injected.changes.join(' '), status: 'done' as const },
        ];
        appendMessages(attachment.name, activePlan.mode, [
          { id: uid, role: 'user', text: prompt, timestamp: Date.now(), attachment: { name: attachment.name, size: attachment.size, language: 'image' } },
          { id: bid, role: 'assistant', kind: 'edit', text: injected.changes.map((c) => `✅ ${c}`).join('\n'), timestamp: Date.now(), thinkingSteps: imgSteps, plan: { ...activePlan, thinkingSteps: imgSteps }, files: nextFiles },
        ]);
        setActiveMessageId(bid);
        setActivePlan({ ...activePlan, thinkingSteps: imgSteps });
        setActiveFiles(nextFiles);
        setPreferredTab('preview');
        setArtifactOpen(true);
        return;
      }

      // Fluxo especial: ARQUIVO ESTÁTICO ENVIADO (.html, .css, .js, .json, .svg)
      if (attachment) {
        const stepsList = [
          `Lendo arquivo ${attachment.name} (${(attachment.size / 1024).toFixed(1)} KB)`,
          'Mapeando funções, variáveis, cores e estrutura',
          'Executando revisão e modificações passo a passo',
          'Gerando comparação Diff e prévia ao vivo',
        ];
        setLiveSteps(stepsList.map((title, idx) => ({ title, status: idx === 0 ? 'running' : 'pending' })));
        setThinkingStage(`Revisando ${attachment.name}…`);
        await delay(260);
        setLiveSteps(stepsList.map((title, idx) => ({ title, status: idx < 1 ? 'done' : idx === 1 ? 'running' : 'pending' })));
        setThinkingStage('Analisando código linha por linha…');
        await delay(300);
        setLiveSteps(stepsList.map((title, idx) => ({ title, status: idx < 2 ? 'done' : idx === 2 ? 'running' : 'pending' })));
        setThinkingStage('Aplicando modificações solicitadas…');
        await delay(320);

        const apiRes = processDevIaRequest({
          prompt,
          code: attachment.content,
          filename: attachment.name,
          action: 'auto',
        });

        setLiveSteps(stepsList.map((title, idx) => ({ title, status: idx < 3 ? 'done' : 'running' })));
        setThinkingStage('Validando resultado e montando Diff…');
        await delay(220);
        setLiveSteps(stepsList.map((title) => ({ title, status: 'done' })));

        const finalCode = apiRes.code ?? attachment.content;
        const review = apiRes.analysis ?? inspectCode(finalCode, attachment.name);
        const wrapped = wrapUploadedFileAsArtifact({
          filename: attachment.name,
          content: finalCode,
          language: review.language,
          review,
          mode: review.language === 'html' ? 'single' : 'separated',
          steps: apiRes.steps || [],
          elapsedMs: apiRes.elapsedMs || 1,
          prompt,
          diff: apiRes.diff,
        });

        const baseMem = activeMemory ?? createEmptyMemory();
        const nextMem = recordActionInMemory(
          baseMem,
          {
            kind: 'edit',
            summary: apiRes.diff?.changed
              ? `Editou arquivo ${attachment.name} (+${apiRes.diff.added}/-${apiRes.diff.removed})`
              : `Revisou arquivo ${attachment.name} (nota ${review.score}/100)`,
          },
          `Trabalhando em "${attachment.name}"`
        );

        appendMessages(
          attachment.name,
          wrapped.plan.mode,
          [
            {
              id: uid,
              role: 'user',
              text: prompt,
              timestamp: Date.now(),
              attachment: { name: attachment.name, size: attachment.size, language: attachment.language },
            },
            {
              id: bid,
              role: 'assistant',
              kind: 'edit',
              text: apiRes.reply || `Revisei ${attachment.name}!`,
              timestamp: Date.now(),
              thinkingSteps: apiRes.steps,
              quickReplies: apiRes.suggestions,
              plan: wrapped.plan,
              files: wrapped.files,
              diff: apiRes.diff,
            },
          ],
          null,
          nextMem
        );
        setActiveMessageId(bid);
        setActivePlan(wrapped.plan);
        setActiveFiles(wrapped.files);
        setMode(wrapped.plan.mode);
        setPreferredTab(apiRes.diff?.changed ? 'diff' : 'review');
        setArtifactOpen(true);
        return;
      }

      // Estágios reais e visíveis passo a passo enquanto a IA lê memória, código, banco, grafo e rede neural
      const plannedStages = [
        'Lembrando da conversa e do código aberto',
        'Lendo o banco de dados local (.db) e scripts',
        'Conectando palavras e sinônimos no grafo',
        'Avaliando rede neural local',
        'Revisando alterações e montando resposta',
      ];
      const setStageAt = (idx: number, label: string) => {
        setThinkingStage(label);
        setLiveSteps(
          plannedStages.map((title, i) => ({
            title,
            status: i < idx ? 'done' : i === idx ? 'running' : 'pending',
          }))
        );
      };

      setStageAt(0, 'Passo 1/5 · Lembrando da conversa e do projeto…');
      await delay(50);
      setStageAt(1, 'Passo 2/5 · Lendo o banco de dados (.db) e scripts…');
      await delay(50);
      setStageAt(2, 'Passo 3/5 · Conectando palavras, gírias e sinônimos…');
      await delay(50);
      const dbSt = forjaDb.getStats();
      const paramLabel =
        dbSt.nnTotalParams >= 1_000_000
          ? `${(dbSt.nnTotalParams / 1_000_000).toFixed(1).replace('.', ',')}M`
          : dbSt.nnTotalParams.toLocaleString('pt-BR');
      setStageAt(3, `Passo 4/5 · Avaliando ${paramLabel} de parâmetros…`);
      await delay(50);
      setStageAt(4, 'Passo 5/5 · Revisando contexto e montando resposta…');
      await delay(40);
      setLiveSteps(plannedStages.map((title) => ({ title, status: 'done' })));

      // Histórico de snapshots da conversa atual para suportar "desfaz / volta como estava"
      const artifactHistory = messages.filter((m) => m.role === 'assistant' && m.files && m.plan);
      const canUndo = artifactHistory.length >= 2;

      const recentReplies = messages
        .filter((m) => m.role === 'assistant')
        .slice(-10)
        .map((m) => m.text);

      const wantsSingle = /\b(unico\s+arquivo|arquivo\s+unico|um\s+(?:so|unico)\s+(?:arquivo|html|index)|so\s+(?:um\s+)?(?:arquivo|index\.?html|html)|em\s+1\s+arquivo|tudo\s+em\s+um|single\s*file|html\s+unico)\b/i.test(
        prompt.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      );
      const effectiveMode = wantsSingle ? 'single' : mode;
      if (wantsSingle && mode !== 'single') {
        setMode('single');
      }

      const outcome = routeUserMessage(
        forjaDb,
        prompt,
        effectiveMode,
        activeFiles,
        activePlan,
        canUndo,
        activeThread?.pendingBrief ?? null,
        recentReplies,
        activeMemory,
        messages
      );

    if (outcome.type === 'undo') {
      const prevSnap = artifactHistory[artifactHistory.length - 2];
      const restoredPlan = prevSnap.plan!;
      const restoredFiles = prevSnap.files!;
      appendMessages(
        prompt,
        restoredPlan.mode,
        [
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
        ],
        outcome.pendingBrief,
        outcome.memory
      );
      setActiveMessageId(bid);
      setActivePlan(restoredPlan);
      setActiveFiles(restoredFiles);
      setMode(restoredPlan.mode);
      setArtifactOpen(true);
      return;
    }

    if (outcome.type === 'chat') {
      appendMessages(
        prompt,
        mode,
        [
          { id: uid, role: 'user', text: prompt, timestamp: Date.now() },
          {
            id: bid,
            role: 'assistant',
            kind: 'chat',
            text: outcome.reply,
            timestamp: Date.now(),
            thinkingSteps: outcome.thinkingSteps,
            quickReplies: outcome.quickReplies,
          },
        ],
        outcome.pendingBrief,
        outcome.memory
      );
      return;
    }

    if (outcome.type === 'brief_build') {
      appendMessages(
        outcome.plan.customTitle || prompt,
        outcome.plan.mode,
        [
          { id: uid, role: 'user', text: prompt, timestamp: Date.now() },
          {
            id: bid,
            role: 'assistant',
            kind: 'build',
            text: outcome.reply,
            timestamp: Date.now(),
            thinkingSteps: outcome.thinkingSteps,
            plan: outcome.plan,
            files: outcome.files,
          },
        ],
        null,
        outcome.memory
      );
      setActiveMessageId(bid);
      setActivePlan(outcome.plan);
      setActiveFiles(outcome.files);
      setArtifactOpen(true);
      if (outcome.plan.mode !== mode) setMode(outcome.plan.mode);
      await forjaDb.logGeneration(prompt, outcome.plan.expandedPrompt, outcome.plan.blueprintId, outcome.plan.mode);
      setStats(forjaDb.getStats());
      return;
    }

    if (outcome.type === 'edit') {
      appendMessages(
        outcome.plan.customTitle || prompt,
        outcome.plan.mode,
        [
          { id: uid, role: 'user', text: prompt, timestamp: Date.now() },
          {
            id: bid,
            role: 'assistant',
            kind: 'edit',
            text: outcome.reply,
            timestamp: Date.now(),
            thinkingSteps: outcome.thinkingSteps,
            quickReplies: outcome.quickReplies,
            plan: outcome.plan,
            files: outcome.files,
            bookmarklet: outcome.bookmarklet ?? outcome.plan.bookmarklet,
            diff: outcome.plan.diff,
          },
        ],
        outcome.pendingBrief,
        outcome.memory
      );
      setActiveMessageId(bid);
      setPreferredTab(outcome.plan.isScriptArtifact ? 'preview' : null);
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

    const buildMemory = recordActionInMemory(
      outcome.memory,
      {
        kind: 'build',
        summary: `Criou "${plan.customTitle}"`,
        detail: `Tema ${plan.theme.name}${plan.mode === 'separated' ? ' · arquivos separados' : ''}`,
      },
      `Trabalhando em "${plan.customTitle}"`
    );

    appendMessages(
      plan.customTitle || prompt,
      plan.mode,
      [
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
      ],
      null,
      buildMemory
    );

    setActiveMessageId(bid);
    setActivePlan(plan);
    setActiveFiles(files);
    setArtifactOpen(true);
    if (plan.mode !== mode) setMode(plan.mode);

    await forjaDb.logGeneration(prompt, plan.expandedPrompt, plan.blueprintId, plan.mode);
    setStats(forjaDb.getStats());
    } finally {
      setIsThinking(false);
      setLiveSteps([]);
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

  const handleSelectMessage = (msg: ChatMessage, tab?: CodeTab) => {
    if (!msg.plan || !msg.files) return;
    setActiveMessageId(msg.id);
    setActivePlan(msg.plan);
    setActiveFiles(msg.files);
    setMode(msg.plan.mode);
    setPreferredTab(tab ?? 'preview');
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
    if (activePlan.isScriptArtifact && activePlan.filename) {
      triggerDownload(
        new Blob([activeFiles.scriptJs], { type: 'application/javascript;charset=utf-8' }),
        activePlan.filename
      );
      return;
    }
    const slug = activePlan.blueprintId || 'projeto';
    if (mode === 'single') {
      const outName = activePlan.filename || `${slug}.html`;
      triggerDownload(
        new Blob([activeFiles.singleHtml], { type: 'text/html;charset=utf-8' }),
        outName
      );
      return;
    }
    if (activePlan.language === 'css' && activePlan.filename) {
      triggerDownload(
        new Blob([activeFiles.styleCss], { type: 'text/css;charset=utf-8' }),
        activePlan.filename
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
    triggerDownload(new Blob([copy], { type: 'application/x-sqlite3' }), 'kali-coder-20m.db');
  };

  const handleDownloadChatDb = () => {
    void downloadKaliChatDbFile();
  };

  const handleModelChange = (nextModel: ActiveModel) => {
    setActiveModel(nextModel);
    if (activeThreadId) {
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThreadId ? { ...t, model: nextModel } : t))
      );
    }
    if (nextModel === 'chat') {
      setArtifactOpen(false);
    } else if (activeFiles) {
      setArtifactOpen(true);
    }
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
        onDownloadChatDb={handleDownloadChatDb}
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

          <div className="relative flex items-center gap-2 shrink-0">
            {view === 'studio' && messages.length > 0 && (
              <div
                className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-neutral-800"
                role="group"
                aria-label="Trocar modelo"
              >
                <button
                  type="button"
                  onClick={() => handleModelChange('coder')}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    activeModel === 'coder'
                      ? 'bg-white text-emerald-700 shadow-xs dark:bg-neutral-600 dark:text-emerald-200'
                      : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400'
                  }`}
                >
                  coder-20m
                </button>
                <button
                  type="button"
                  onClick={() => handleModelChange('chat')}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    activeModel === 'chat'
                      ? 'bg-white text-sky-700 shadow-xs dark:bg-neutral-600 dark:text-sky-200'
                      : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400'
                  }`}
                >
                  chat-100m
                </button>
              </div>
            )}
            <button
              onClick={() => setApiModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
              title="Testar APIs /api/dev-ia.js (kali-coder-20m.db) e /api/kali-chat.js (kali-chat-100m.db)"
            >
              <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>API</span>
            </button>
            {view === 'studio' && activeThread && memoryCount > 0 && (
              <button
                onClick={() => setMemoryOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
                title="Ver o que a IA lembra desta conversa"
              >
                <Brain className="h-3.5 w-3.5" />
                <span>Memória</span>
                <span className="tabular-nums text-slate-400 dark:text-neutral-400">{memoryCount}</span>
              </button>
            )}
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

            {memoryOpen && activeMemory && (
              <div className="absolute top-10 right-0 z-30 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-neutral-700 dark:bg-[#262626]">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-neutral-700/80">
                  <div className="flex items-center gap-1.5">
                    <Brain className="h-4 w-4 text-slate-600 dark:text-neutral-300" />
                    <span className="text-xs font-semibold text-slate-900 dark:text-neutral-100">
                      Memória desta conversa
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleClearActiveMemory}
                      className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-neutral-700 dark:hover:text-red-400"
                      title="Limpar memória desta conversa"
                      aria-label="Limpar memória desta conversa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setMemoryOpen(false)}
                      className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-neutral-700 dark:hover:text-neutral-200"
                      aria-label="Fechar memória"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 max-h-72 space-y-3 overflow-y-auto text-xs text-slate-600 dark:text-neutral-300">
                  {activeMemory.currentGoal && (
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-neutral-100">Objetivo atual</p>
                      <p className="mt-0.5 text-slate-600 dark:text-neutral-400">{activeMemory.currentGoal}</p>
                    </div>
                  )}

                  {activeMemory.facts.length > 0 && (
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-neutral-100">
                        Fatos lembrados ({activeMemory.facts.length})
                      </p>
                      <ul className="mt-1 space-y-1">
                        {activeMemory.facts.slice(-10).map((f) => (
                          <li key={f.key} className="leading-snug">
                            <span className="font-medium text-slate-700 dark:text-neutral-200">{f.label}:</span>{' '}
                            {f.value}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeMemory.preferences.length > 0 && (
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-neutral-100">Preferências</p>
                      <p className="mt-0.5 leading-snug text-slate-600 dark:text-neutral-400">
                        {activeMemory.preferences.join(' · ')}
                      </p>
                    </div>
                  )}

                  {activeMemory.actions.length > 0 && (
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-neutral-100">
                        O que já fizemos ({activeMemory.actions.length})
                      </p>
                      <ul className="mt-1 space-y-1">
                        {activeMemory.actions.slice(-8).map((a, idx) => (
                          <li key={`${a.timestamp}-${idx}`} className="leading-snug">
                            {idx + 1}. {a.summary}
                            {a.detail ? ` — ${a.detail}` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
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
            Carregando kali-coder-20m.db e kali-chat-100m.db…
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
                activeModel={activeModel}
                useWikipedia={useWikipedia}
                isThinking={isThinking}
                thinkingStage={thinkingStage}
                liveSteps={liveSteps}
                pendingAction={activeMemory?.pendingAction ?? null}
                activePlan={activePlan}
                onModeChange={handleModeChange}
                onModelChange={handleModelChange}
                onToggleWikipedia={() => setUseWikipedia((w) => !w)}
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
                  preferredTab={preferredTab}
                  onQuickPrompt={(q) => void handleSubmitPrompt(q)}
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
      <ApiTesterModal open={apiModalOpen} onClose={() => setApiModalOpen(false)} defaultTab={activeModel} />
    </div>
  );
}
