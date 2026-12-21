import { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, Play, Terminal, X } from 'lucide-react';

interface ApiTesterModalProps {
  open: boolean;
  onClose: () => void;
  defaultTab?: 'coder' | 'chat';
}

const DEFAULT_PROMPT = 'coloque vida ilimitada, muda o fundo pra preto e troca "Jogar" para "Começar"';
const DEFAULT_CODE = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Mini Jogo</title></head>
<body>
  <h1>Mini Jogo</h1>
  <button>Jogar</button>
  <script>
    let lives = 3;
    let score = 0;
    function hit() {
      lives--;
      if (lives <= 0) alert('Game Over');
    }
  </script>
</body>
</html>`;

export function ApiTesterModal({ open, onClose, defaultTab = 'coder' }: ApiTesterModalProps) {
  const [tab, setTab] = useState<'coder' | 'chat'>(defaultTab);
  useEffect(() => {
    if (open) setTab(defaultTab);
  }, [open, defaultTab]);
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [code, setCode] = useState(DEFAULT_CODE);
  const [filename, setFilename] = useState('jogo.html');
  const [action, setAction] = useState<'auto' | 'review' | 'patch' | 'script'>('auto');

  const [chatMsg, setChatMsg] = useState('eu quero a história de albert einstein');
  const [useWiki, setUseWiki] = useState(true);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [responseText, setResponseText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://seu-projeto.vercel.app';
  const isCoder = tab === 'coder';

  const curlExample = isCoder
    ? `curl -X POST ${origin}/api/dev-ia.js \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify({ prompt, filename, action, code: '<script>let lives = 3;</script>' })}'`
    : `curl -X POST ${origin}/api/kali-chat.js \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify({ message: chatMsg, useWikipedia: useWiki })}'`;

  const fetchExample = isCoder
    ? `const res = await fetch('${origin}/api/dev-ia.js', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({\n    prompt: ${JSON.stringify(prompt)},\n    filename: ${JSON.stringify(filename)},\n    action: ${JSON.stringify(action)},\n    code: meuCodigoHtmlOuJs\n  })\n});\nconst data = await res.json();\nconsole.log(data.steps, data.diff, data.code);`
    : `const res = await fetch('${origin}/api/kali-chat.js', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({\n    message: ${JSON.stringify(chatMsg)},\n    useWikipedia: ${JSON.stringify(useWiki)}\n  })\n});\nconst data = await res.json();\nconsole.log(data.reply, data.wordBreakdown, data.thinkingSteps);`;

  const copy = async (txt: string, key: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // noop
    }
  };

  const handleTest = async () => {
    setLoading(true);
    setResponseText('');
    const t0 = performance.now();
    try {
      const endpoint = isCoder ? '/api/dev-ia.js' : '/api/kali-chat.js';
      const payload = isCoder
        ? { prompt, code, filename, action }
        : { message: chatMsg, useWikipedia: useWiki };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setStatus(res.status);
      setElapsed(Math.round(performance.now() - t0));
      setResponseText(JSON.stringify(json, null, 2));
    } catch (err) {
      setStatus(0);
      setElapsed(Math.round(performance.now() - t0));
      setResponseText(
        JSON.stringify(
          { ok: false, error: err instanceof Error ? err.message : 'Falha ao chamar API local' },
          null,
          2
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-[#1e1e1e]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            {isCoder ? (
              <Terminal className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <MessageCircle className="h-4.5 w-4.5 text-sky-600 dark:text-sky-400" />
            )}
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                {isCoder
                  ? 'kali-coder-20m.db · POST /api/dev-ia.js'
                  : 'kali-chat-100m.db · POST /api/kali-chat.js'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                {isCoder
                  ? 'API de código (HTML, CSS, JS, Jogos e Bookmarklets).'
                  : 'API de conversa livre em português (estudo, cálculos, histórias, morfologia e Wikipédia PT-BR).'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-neutral-800">
              <button
                type="button"
                onClick={() => { setTab('coder'); setResponseText(''); setStatus(null); }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  isCoder
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-neutral-600 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400'
                }`}
              >
                kali-coder-20m.db
              </button>
              <button
                type="button"
                onClick={() => { setTab('chat'); setResponseText(''); setStatus(null); }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  !isCoder
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-neutral-600 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-neutral-400'
                }`}
              >
                kali-chat-100m.db
              </button>
            </div>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-2">
          {/* Request Form */}
          <div className="space-y-3.5">
            {isCoder ? (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-neutral-300">
                      Arquivo
                    </label>
                    <input
                      value={filename}
                      onChange={(e) => setFilename(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-slate-400 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-neutral-300">
                      Modo
                    </label>
                    <select
                      value={action}
                      onChange={(e) => setAction(e.target.value as 'auto' | 'review' | 'patch' | 'script')}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-100"
                    >
                      <option value="auto">auto (inteligente)</option>
                      <option value="review">review (revisar)</option>
                      <option value="patch">patch (modificar)</option>
                      <option value="script">script / bookmarklet</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-neutral-300">
                    Prompt
                  </label>
                  <textarea
                    rows={2}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-slate-400 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-neutral-300">
                    Código enviado (opcional para scripts/bookmarklets)
                  </label>
                  <textarea
                    rows={7}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                    className="w-full rounded-lg border border-slate-200 bg-slate-950 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-100 outline-none focus:border-emerald-500 dark:border-neutral-700"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-neutral-300">
                    Mensagem em português (sem código)
                  </label>
                  <textarea
                    rows={4}
                    value={chatMsg}
                    onChange={(e) => setChatMsg(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-400 dark:border-neutral-700 dark:bg-[#2a2a2a] dark:text-neutral-100"
                    placeholder="Ex.: eu tenho uma irmã, piu, história de albert einstein, 20% de 350…"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-neutral-300">
                  <input
                    type="checkbox"
                    checked={useWiki}
                    onChange={(e) => setUseWiki(e.target.checked)}
                    className="rounded border-slate-300 accent-sky-600"
                  />
                  <span>Consultar Wikipédia em português ao vivo quando necessário</span>
                </label>

                <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-600 dark:border-neutral-700 dark:bg-[#252525] dark:text-neutral-300">
                  <p className="font-semibold text-slate-800 dark:text-neutral-100">Exemplos rápidos:</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      'eu tenho uma irmã',
                      'piu',
                      'qual a diferença entre pose e posse?',
                      'eu quero a história de albert einstein',
                      'quanto é 20% de 350?',
                      'conta uma história no espaço',
                    ].map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => setChatMsg(ex)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] hover:border-sky-400 dark:border-neutral-700 dark:bg-[#2f2f2f]"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleTest}
                disabled={loading}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                  isCoder ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-sky-600 hover:bg-sky-500'
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                <span>{loading ? 'Executando…' : `Testar POST ${isCoder ? '/api/dev-ia.js' : '/api/kali-chat.js'}`}</span>
              </button>
              <button
                onClick={() => copy(curlExample, 'curl')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                {copiedKey === 'curl' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>Copiar cURL</span>
              </button>
              <button
                onClick={() => copy(fetchExample, 'fetch')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                {copiedKey === 'fetch' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>Copiar fetch()</span>
              </button>
            </div>
          </div>

          {/* Response Output */}
          <div className="flex min-h-[280px] flex-col">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-neutral-300">
                Resposta JSON
                {status !== null && (
                  <span
                    className={`ml-2 font-mono font-semibold ${
                      status >= 200 && status < 300
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-500'
                    }`}
                  >
                    HTTP {status} · {elapsed} ms
                  </span>
                )}
              </span>
              {responseText && (
                <button
                  onClick={() => copy(responseText, 'resp')}
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-sky-400"
                >
                  {copiedKey === 'resp' ? 'Copiado!' : 'Copiar JSON'}
                </button>
              )}
            </div>
            <pre className="flex-1 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-emerald-200 dark:border-neutral-800">
              {responseText || `// Clique em "Testar POST ${isCoder ? '/api/dev-ia.js' : '/api/kali-chat.js'}" para ver a resposta JSON real.`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
