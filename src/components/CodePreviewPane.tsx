import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileText,
  GitCompare,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  CodeTab,
  GeneratedFiles,
  GenerationPlan,
  OutputMode,
  SvgAssetRecord,
} from '../types';
import { inspectCode } from '../../api/_devIaCore.js';

interface CodePreviewPaneProps {
  files: GeneratedFiles | null;
  plan: GenerationPlan | null;
  mode: OutputMode;
  assets: SvgAssetRecord[];
  preferredTab?: CodeTab | null;
  onQuickPrompt?: (prompt: string) => void;
  onChangeFile: (tab: 'index.html' | 'style.css' | 'script.js', value: string) => void;
  onDownloadProject: () => void;
  onClose?: () => void;
}

export function CodePreviewPane({
  files,
  plan,
  mode,
  assets,
  preferredTab,
  onQuickPrompt,
  onChangeFile,
  onDownloadProject,
  onClose,
}: CodePreviewPaneProps) {
  const [activeTab, setActiveTab] = useState<CodeTab>('preview');
  const [reloadKey, setReloadKey] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (preferredTab) setActiveTab(preferredTab);
  }, [preferredTab, plan?.elapsedMs, plan?.customTitle]);

  const effectiveTab: CodeTab =
    mode === 'single' && (activeTab === 'style.css' || activeTab === 'script.js')
      ? 'index.html'
      : activeTab;

  const liveReview = useMemo(() => {
    if (!files || !plan) return null;
    if (plan.review) return plan.review;
    const src = plan.isScriptArtifact
      ? files.scriptJs
      : plan.language === 'css'
        ? files.styleCss
        : files.singleHtml;
    return inspectCode(src, plan.filename || (plan.isScriptArtifact ? 'script.js' : 'index.html'));
  }, [files, plan]);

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

  const diffBadge = plan.diff?.changed ? ` (+${plan.diff.added}/-${plan.diff.removed})` : '';
  const reviewBadge = liveReview ? ` (${liveReview.score})` : '';

  const tabs: { id: CodeTab; label: string; icon: React.ReactNode }[] =
    mode === 'single'
      ? [
          { id: 'preview', label: 'Prévia', icon: <Eye className="h-3.5 w-3.5" /> },
          { id: 'index.html', label: plan.filename || 'index.html', icon: <Code2 className="h-3.5 w-3.5" /> },
          ...(plan.diff?.changed
            ? [{ id: 'diff' as CodeTab, label: `Diff${diffBadge}`, icon: <GitCompare className="h-3.5 w-3.5" /> }]
            : []),
          { id: 'review', label: `Revisão${reviewBadge}`, icon: <ShieldCheck className="h-3.5 w-3.5" /> },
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
          { id: 'script.js', label: plan.isScriptArtifact && plan.filename ? plan.filename : 'script.js', icon: <Code2 className="h-3.5 w-3.5" /> },
          ...(plan.diff?.changed
            ? [{ id: 'diff' as CodeTab, label: `Diff${diffBadge}`, icon: <GitCompare className="h-3.5 w-3.5" /> }]
            : []),
          { id: 'review', label: `Revisão${reviewBadge}`, icon: <ShieldCheck className="h-3.5 w-3.5" /> },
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
            <span>
              {plan.isScriptArtifact
                ? 'Baixar .js'
                : plan.filename && mode === 'single'
                  ? `Baixar`
                  : mode === 'single'
                    ? 'Baixar HTML'
                    : 'Baixar ZIP'}
            </span>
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

        {effectiveTab === 'diff' && (
          <div className="h-full overflow-auto bg-slate-950 font-mono text-[12px] leading-6 text-slate-200">
            {!plan.diff?.changed ? (
              <div className="flex h-full items-center justify-center p-6 text-sm text-slate-400">
                Nenhuma modificação recente para comparar nesta versão.
              </div>
            ) : (
              <div>
                <div className="sticky top-0 flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs">
                  <span className="font-semibold text-slate-200">
                    Comparação antes × depois
                  </span>
                  <span className="tabular-nums">
                    <span className="text-emerald-400">+{plan.diff.added} adicionada(s)</span>
                    {' · '}
                    <span className="text-rose-400">-{plan.diff.removed} removida(s)</span>
                  </span>
                </div>
                {plan.diff.rows.map((row, idx) => (
                  <div
                    key={idx}
                    className={`flex px-3 ${
                      row.kind === 'add'
                        ? 'bg-emerald-950/60 text-emerald-200'
                        : row.kind === 'remove'
                          ? 'bg-rose-950/60 text-rose-200'
                          : 'text-slate-400'
                    }`}
                  >
                    <span className="w-10 shrink-0 select-none pr-2 text-right opacity-50 tabular-nums">
                      {row.oldLine ?? ''}
                    </span>
                    <span className="w-10 shrink-0 select-none pr-2 text-right opacity-50 tabular-nums">
                      {row.newLine ?? ''}
                    </span>
                    <span className="w-4 shrink-0 select-none font-bold">
                      {row.kind === 'add' ? '+' : row.kind === 'remove' ? '-' : ' '}
                    </span>
                    <span className="whitespace-pre-wrap break-all">{row.text || ' '}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {effectiveTab === 'review' && liveReview && (
          <div className="h-full space-y-4 overflow-y-auto p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-neutral-400">
                  Revisão do código · {liveReview.language.toUpperCase()}
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-neutral-100 tabular-nums">
                  Nota {liveReview.score}/100
                </p>
                <p className="text-xs text-slate-500 dark:text-neutral-400 tabular-nums">
                  {liveReview.lines.toLocaleString('pt-BR')} linhas ·{' '}
                  {liveReview.bytes >= 1_048_576
                    ? `${(liveReview.bytes / 1_048_576).toFixed(2)} MB`
                    : `${(liveReview.bytes / 1024).toFixed(1)} KB`}{' '}
                  · {liveReview.functions.length} função(ões)
                </p>
              </div>
              {onQuickPrompt && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onQuickPrompt('explica meu HTML completo e cada seção')}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                  >
                    Explicar HTML completo
                  </button>
                  {liveReview.issues.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onQuickPrompt('corrige todos os avisos e melhora o código')}
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                    >
                      Corrigir avisos automaticamente
                    </button>
                  )}
                </div>
              )}
            </div>

            {liveReview.media &&
              (liveReview.media.imgTotal > 0 ||
                liveReview.media.svgCount > 0 ||
                liveReview.media.base64Count > 0 ||
                liveReview.media.canvasCount > 0 ||
                liveReview.media.videoCount > 0 ||
                liveReview.media.audioCount > 0) && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-neutral-400">
                      Imagens, SVG &amp; Base64
                    </h3>
                    {onQuickPrompt && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onQuickPrompt('explica as imagens e SVGs desse arquivo')}
                          className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                        >
                          Explicar imagens e SVGs
                        </button>
                        {liveReview.media.imgTotal > liveReview.media.imgLazy && (
                          <button
                            type="button"
                            onClick={() => onQuickPrompt('nas imagens adiciona loading lazy')}
                            className="rounded-md bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                          >
                            Otimizar (lazy)
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                    <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-neutral-800/70">
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400">Imagens</p>
                      <p className="font-semibold text-slate-900 dark:text-neutral-100 tabular-nums">
                        {liveReview.media.imgTotal}
                        {liveReview.media.imgMissingAlt > 0
                          ? ` (${liveReview.media.imgMissingAlt} sem alt)`
                          : ''}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-neutral-800/70">
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400">Base64 embutido</p>
                      <p className="font-semibold text-slate-900 dark:text-neutral-100 tabular-nums">
                        {liveReview.media.base64Count} ·{' '}
                        {liveReview.media.base64Bytes >= 1_048_576
                          ? `${(liveReview.media.base64Bytes / 1_048_576).toFixed(2)} MB`
                          : `${(liveReview.media.base64Bytes / 1024).toFixed(1)} KB`}{' '}
                        ({liveReview.media.base64SharePct}%)
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-neutral-800/70">
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400">SVGs</p>
                      <p className="font-semibold text-slate-900 dark:text-neutral-100 tabular-nums">
                        {liveReview.media.svgCount} ({liveReview.media.svgPaths + liveReview.media.svgCircles + liveReview.media.svgRects} formas)
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-neutral-800/70">
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400">Mídia / Canvas</p>
                      <p className="font-semibold text-slate-900 dark:text-neutral-100 tabular-nums">
                        {liveReview.media.canvasCount} canvas · {liveReview.media.videoCount} vídeo · {liveReview.media.audioCount} áudio
                      </p>
                    </div>
                  </div>
                  {Object.keys(liveReview.media.imageFormats).length > 0 && (
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-neutral-400">
                      Formatos:{' '}
                      {Object.entries(liveReview.media.imageFormats)
                        .map(([fmt, count]) => `${fmt.toUpperCase()} (${count})`)
                        .join(' · ')}
                    </p>
                  )}
                </div>
              )}

            {((liveReview.modernFeatures && liveReview.modernFeatures.length > 0) ||
              (liveReview.jsApis && liveReview.jsApis.length > 0)) && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-neutral-400">
                  Recursos HTML5 / CSS / JS detectados
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(liveReview.modernFeatures || []).map((feat) => (
                    <span
                      key={`f-${feat}`}
                      className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      {feat}
                    </span>
                  ))}
                  {(liveReview.jsApis || []).map((api) => (
                    <span
                      key={`a-${api}`}
                      className="rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                    >
                      {api}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {liveReview.sections && liveReview.sections.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-neutral-400">
                  Mapa estrutural ({liveReview.sections.length} seções)
                </h3>
                <div className="space-y-1.5">
                  {liveReview.sections.slice(0, 18).map((sec, idx) => (
                    <div
                      key={`${sec.tag}-${sec.startLine}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs dark:bg-neutral-800/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-800 dark:text-neutral-100">
                          <span className="font-mono text-slate-500 dark:text-neutral-400">
                            &lt;{sec.tag}&gt;
                          </span>{' '}
                          {sec.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400 tabular-nums">
                          L{sec.startLine}–L{sec.endLine} ·{' '}
                          {sec.bytes >= 1_048_576
                            ? `${(sec.bytes / 1_048_576).toFixed(2)} MB`
                            : `${(sec.bytes / 1024).toFixed(1)} KB`}
                          {sec.meaning ? ` · ${sec.meaning}` : ''}
                        </p>
                      </div>
                      {onQuickPrompt && (
                        <button
                          type="button"
                          onClick={() =>
                            onQuickPrompt(`explica da linha ${sec.startLine} a ${sec.endLine}`)
                          }
                          className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-700"
                        >
                          Explicar
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {liveReview.variables.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-neutral-400">
                  Variáveis detectadas ({liveReview.variables.length})
                </h3>
                <div className="space-y-1.5">
                  {liveReview.variables.slice(0, 12).map((v, i) => (
                    <div
                      key={`${v.name}-${v.line}-${i}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs dark:bg-neutral-800/70"
                    >
                      <span className="truncate text-slate-800 dark:text-neutral-200">
                        <span className="text-slate-400">L{v.line}</span> {v.name} = <strong>{v.value}</strong>
                      </span>
                      {onQuickPrompt && /live|vida|hp|health|heart/i.test(v.name) && (
                        <button
                          type="button"
                          onClick={() => onQuickPrompt('coloque vida ilimitada')}
                          className="shrink-0 rounded bg-emerald-600 px-2 py-0.5 font-sans text-[11px] font-semibold text-white hover:bg-emerald-500"
                        >
                          ∞ Ilimitada
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-neutral-400">
                Diagnóstico ({liveReview.issues.length})
              </h3>
              {liveReview.issues.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Nenhum erro ou aviso estrutural encontrado!</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {liveReview.issues.map((iss, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-neutral-800/70"
                    >
                      <AlertTriangle
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          iss.severity === 'error'
                            ? 'text-red-500'
                            : iss.severity === 'warn'
                              ? 'text-amber-500'
                              : 'text-sky-500'
                        }`}
                      />
                      <div>
                        <span className="font-mono font-semibold text-slate-700 dark:text-neutral-200">
                          L{iss.line}
                        </span>{' '}
                        <span className="text-slate-600 dark:text-neutral-300">{iss.message}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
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
