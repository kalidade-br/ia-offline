import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCw,
  X,
} from 'lucide-react';
import type {
  CodeTab,
  GeneratedFiles,
  GenerationPlan,
  OutputMode,
  SvgAssetRecord,
} from '../types';

interface CodePreviewPaneProps {
  files: GeneratedFiles | null;
  plan: GenerationPlan | null;
  mode: OutputMode;
  assets: SvgAssetRecord[];
  onChangeFile: (tab: 'index.html' | 'style.css' | 'script.js', value: string) => void;
  onDownloadProject: () => void;
  onClose?: () => void;
}

export function CodePreviewPane({
  files,
  plan,
  mode,
  assets,
  onChangeFile,
  onDownloadProject,
  onClose,
}: CodePreviewPaneProps) {
  const [activeTab, setActiveTab] = useState<CodeTab>('preview');
  const [reloadKey, setReloadKey] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const effectiveTab: CodeTab =
    mode === 'single' && (activeTab === 'style.css' || activeTab === 'script.js')
      ? 'index.html'
      : activeTab;

  // Monta sempre o HTML final para prévia em tempo real (mesmo no modo separado)
  const livePreviewSrc = useMemo(() => {
    if (!files) return '';
    if (mode === 'single') return files.singleHtml;
    // Substitui os links externos locais pelo CSS/JS em edição para o iframe rodar instantaneamente
    const withCss = files.indexHtml.replace(
      /<link\s+rel="stylesheet"\s+href="style\.css"\s*\/?>/i,
      `<style>\n${files.styleCss}\n</style>`
    );
    return withCss.replace(
      /<script\s+src="script\.js"\s*><\/script>/i,
      `<script>\n${files.scriptJs}\n</script>`
    );
  }, [files, mode]);

  const embeddedAssets = useMemo(() => {
    if (!plan) return [];
    const set = new Set(plan.includedAssets);
    return assets.filter((a) => set.has(a.asset_key));
  }, [plan, assets]);

  const activeCodeText = useMemo(() => {
    if (!files) return '';
    if (effectiveTab === 'index.html') {
      return mode === 'single' ? files.singleHtml : files.indexHtml;
    }
    if (effectiveTab === 'style.css') return files.styleCss;
    if (effectiveTab === 'script.js') return files.scriptJs;
    return '';
  }, [files, mode, effectiveTab]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignora erro de área de transferência
    }
  };

  if (!files || !plan) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <FileCode2 className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Nenhuma aplicação aberta
        </p>
        <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
          Escreva um pedido em português no chat ao lado para gerar o código e visualizar aqui.
        </p>
      </div>
    );
  }

  const tabs: { id: CodeTab; label: string; icon: React.ReactNode }[] =
    mode === 'single'
      ? [
          { id: 'preview', label: 'Prévia', icon: <Eye className="h-3.5 w-3.5" /> },
          { id: 'index.html', label: 'index.html', icon: <Code2 className="h-3.5 w-3.5" /> },
          {
            id: 'assets',
            label: `Sprites (${embeddedAssets.length})`,
            icon: <ImageIcon className="h-3.5 w-3.5" />,
          },
        ]
      : [
          { id: 'preview', label: 'Prévia', icon: <Eye className="h-3.5 w-3.5" /> },
          { id: 'index.html', label: 'index.html', icon: <FileText className="h-3.5 w-3.5" /> },
          { id: 'style.css', label: 'style.css', icon: <FileCode2 className="h-3.5 w-3.5" /> },
          { id: 'script.js', label: 'script.js', icon: <Code2 className="h-3.5 w-3.5" /> },
          {
            id: 'assets',
            label: `Sprites (${embeddedAssets.length})`,
            icon: <ImageIcon className="h-3.5 w-3.5" />,
          },
        ];

  return (
    <div
      className={
        expanded
          ? 'fixed inset-4 z-50 flex flex-col overflow-hidden rounded-xl border border-slate-300 bg-white shadow-2xl dark:border-neutral-700 dark:bg-[#1e1e1e]'
          : 'flex h-full min-h-0 flex-col overflow-hidden border-l border-slate-200/80 bg-white dark:border-neutral-800 dark:bg-[#1e1e1e]'
      }
    >
      {/* Barra superior de abas */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-neutral-800 dark:bg-[#171717]">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = effectiveTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-sky-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {effectiveTab === 'preview' && (
            <button
              onClick={() => setReloadKey((k) => k + 1)}
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
              title="Recarregar prévia"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          )}
          {(effectiveTab === 'index.html' ||
            effectiveTab === 'style.css' ||
            effectiveTab === 'script.js') && (
            <button
              onClick={() => handleCopy(activeCodeText, effectiveTab)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {copiedKey === effectiveTab ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          )}
          <button
            onClick={onDownloadProject}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{mode === 'single' ? 'Baixar HTML' : 'Baixar ZIP'}</span>
          </button>
          <button
            onClick={() => setExpanded((e) => !e)}
            className="flex items-center rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 shrink-0"
            title={expanded ? 'Sair da tela cheia' : 'Expandir'}
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          {onClose && !expanded && (
            <button
              onClick={onClose}
              className="flex items-center rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 shrink-0"
              title="Fechar painel"
              aria-label="Fechar painel"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-slate-50 dark:bg-slate-950">
        {effectiveTab === 'preview' && (
          <iframe
            key={reloadKey}
            srcDoc={livePreviewSrc}
            title={`Prévia: ${plan.customTitle}`}
            sandbox="allow-scripts allow-modals allow-downloads"
            className="h-full w-full border-0 bg-white"
          />
        )}

        {(effectiveTab === 'index.html' ||
          effectiveTab === 'style.css' ||
          effectiveTab === 'script.js') && (
          <textarea
            value={activeCodeText}
            onChange={(e) => onChangeFile(effectiveTab, e.target.value)}
            spellCheck={false}
            className="h-full w-full resize-none bg-slate-950 p-4 font-mono text-[13px] leading-relaxed text-slate-100 outline-none"
          />
        )}

        {effectiveTab === 'assets' && (
          <div className="h-full overflow-y-auto p-4">
            {embeddedAssets.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <ImageIcon className="mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Esta aplicação não precisou de sprites externos
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                  Experimente pedir "fazer jogo do dino chrome" ou "editor pixel art" ou acesse a aba Sprites SVG para ver todos os gráficos em Base64.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {embeddedAssets.map((asset) => (
                  <div
                    key={asset.asset_key}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
                        <img
                          src={asset.data_uri_base64}
                          alt={asset.display_name}
                          className="h-full w-full object-contain [image-rendering:pixelated]"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {asset.display_name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {asset.width}×{asset.height}px · {asset.category} ·{' '}
                          {asset.data_uri_base64.length.toLocaleString('pt-BR')} caracteres em Base64
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {asset.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2">
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Data URI Base64 (usado no &lt;img src="..."&gt;)
                          </span>
                          <button
                            onClick={() => handleCopy(asset.data_uri_base64, `b64-${asset.asset_key}`)}
                            className="text-[11px] font-medium text-blue-600 hover:underline dark:text-sky-400"
                          >
                            {copiedKey === `b64-${asset.asset_key}` ? 'Copiado!' : 'Copiar Base64'}
                          </button>
                        </div>
                        <input
                          readOnly
                          value={asset.data_uri_base64}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Código SVG puro
                          </span>
                          <button
                            onClick={() => handleCopy(asset.svg_markup, `svg-${asset.asset_key}`)}
                            className="text-[11px] font-medium text-blue-600 hover:underline dark:text-sky-400"
                          >
                            {copiedKey === `svg-${asset.asset_key}` ? 'Copiado!' : 'Copiar SVG'}
                          </button>
                        </div>
                        <textarea
                          readOnly
                          rows={2}
                          value={asset.svg_markup}
                          className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Rodapé discreto com informações reais do código */}
      <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-3 py-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span className="truncate font-medium text-slate-700 dark:text-slate-300">
          {plan.customTitle}
        </span>
        <span className="shrink-0 tabular-nums whitespace-nowrap">
          {mode === 'single'
            ? `index.html · ${(files.singleHtml.length / 1024).toFixed(1)} KB`
            : `3 arquivos · ${((files.indexHtml.length + files.styleCss.length + files.scriptJs.length) / 1024).toFixed(1)} KB`}
          {' · '}
          {plan.elapsedMs} ms
        </span>
      </div>
    </div>
  );
}
