import { useState } from 'react';
import { Check, Copy, Play, Terminal, X } from 'lucide-react';

interface ApiTesterModalProps {
  open: boolean;
  onClose: () => void;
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

export function ApiTesterModal({ open, onClose }: ApiTesterModalProps) {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [code, setCode] = useState(DEFAULT_CODE);
  const [filename, setFilename] = useState('jogo.html');
  const [action, setAction] = useState<'auto' | 'review' | 'patch' | 'script'>('auto');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [responseText, setResponseText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://seu-projeto.vercel.app';
  const curlExample = `curl -X POST ${origin}/api/dev-ia.js \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify({ prompt, filename, action, code: '<script>let lives = 3;</script>' })}'`;

  const fetchExample = `const res = await fetch('${origin}/api/dev-ia.js', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: ${JSON.stringify(prompt)},
    filename: ${JSON.stringify(filename)},
    action: ${JSON.stringify(action)},
    code: meuCodigoHtmlOuJs
  })
});
const data = await res.json();
console.log(data.steps, data.diff, data.code);`;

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
      const res = await fetch('/api/dev-ia.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, code, filename, action }),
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
          { ok: false, error: err instanceof Error ? err.message : 'Falha ao chamar /api/dev-ia.js' },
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
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                API Vercel · POST /api/dev-ia.js
              </h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Endpoint JSON gratuito e sem chave externa — revise, edite código ou gere scripts/bookmarklets por fora.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-2">
          {/* Request Form */}
          <div className="space-y-3.5">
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

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleTest}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{loading ? 'Executando…' : 'Testar POST /api/dev-ia.js'}</span>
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
              {responseText || '// Clique em "Testar POST /api/dev-ia.js" para ver o JSON real retornado pela API.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
