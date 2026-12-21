import { useMemo, useState } from 'react';
import { Check, Copy, Eraser, Save } from 'lucide-react';
import type { SvgAssetRecord } from '../types';

interface AssetStudioViewProps {
  assets: SvgAssetRecord[];
  onSaveAsset: (asset: SvgAssetRecord) => Promise<void>;
}

const GRID_SIZE = 16;

const DINO_PRESET = [
  '........########',
  '.......##.######',
  '.......#########',
  '.......####.....',
  '.......#######..',
  '.......####.....',
  '#......#####....',
  '#.....######....',
  '##...#######.###',
  '###.########..#.',
  '.##########.....',
  '..#########.....',
  '...#######......',
  '...###..##......',
  '...##...##......',
  '...###..###.....',
];

function makeInitialGrid(): string[] {
  const arr = Array<string>(GRID_SIZE * GRID_SIZE).fill('');
  DINO_PRESET.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '#') arr[y * GRID_SIZE + x] = '#334155';
    });
  });
  return arr;
}

export function AssetStudioView({ assets, onSaveAsset }: AssetStudioViewProps) {
  const [pixels, setPixels] = useState<string[]>(makeInitialGrid);
  const [color, setColor] = useState('#2563eb');
  const [isDrawing, setIsDrawing] = useState(false);
  const [eraseMode, setEraseMode] = useState(false);
  const [spriteName, setSpriteName] = useState('Meu Sprite Custom');
  const [spriteKey, setSpriteKey] = useState('meu_sprite');
  const [savedMsg, setSavedMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState('Todos');

  const { svgMarkup, dataUri } = useMemo(() => {
    const rects: string[] = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      let x = 0;
      while (x < GRID_SIZE) {
        const c = pixels[y * GRID_SIZE + x];
        if (c) {
          let run = 1;
          while (x + run < GRID_SIZE && pixels[y * GRID_SIZE + x + run] === c) run++;
          rects.push(
            `<rect x="${x * 4}" y="${y * 4}" width="${run * 4}" height="4" fill="${c}"/>`
          );
          x += run;
        } else {
          x++;
        }
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" shape-rendering="crispEdges">${rects.join('')}</svg>`;
    const b64 = `data:image/svg+xml;base64,${btoa(svg)}`;
    return { svgMarkup: svg, dataUri: b64 };
  }, [pixels]);

  const categories = useMemo(() => {
    const set = new Set<string>(['Todos']);
    assets.forEach((a) => set.add(a.category));
    return Array.from(set);
  }, [assets]);

  const filteredAssets = useMemo(
    () => (filterCat === 'Todos' ? assets : assets.filter((a) => a.category === filterCat)),
    [assets, filterCat]
  );

  const paintPixel = (index: number, forceErase?: boolean) => {
    setPixels((prev) => {
      const next = [...prev];
      next[index] = forceErase ?? eraseMode ? '' : color;
      return next;
    });
  };

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // noop
    }
  };

  const handleSave = async () => {
    const cleanKey = spriteKey
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_]/g, '_');
    if (!cleanKey) return;
    await onSaveAsset({
      asset_key: cleanKey,
      display_name: spriteName.trim() || cleanKey,
      category: 'Personalizado',
      keywords: `${spriteName.toLowerCase()} ${cleanKey} pixel svg`,
      width: 64,
      height: 64,
      svg_markup: svgMarkup,
      data_uri_base64: dataUri,
      description: 'Sprite criado no editor Pixel Art e salvo no banco .db.',
    });
    setSavedMsg(`Sprite "${cleanKey}" gravado dentro do banco .db!`);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 p-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Criador de Imagem em Código (SVG e Base64)
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Desenhe pixels para gerar um código vetorial puro e uma Data URI Base64 que substitui arquivos .png externos.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300">
              <span>Cor</span>
              <input
                type="color"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value);
                  setEraseMode(false);
                }}
                className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent"
              />
            </label>
            <button
              onClick={() => setEraseMode((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                eraseMode
                  ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Borracha</span>
            </button>
            <button
              onClick={() => setPixels(makeInitialGrid())}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Carregar Dino
            </button>
            <button
              onClick={() => setPixels(Array<string>(GRID_SIZE * GRID_SIZE).fill(''))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Limpar grade
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[352px_1fr]">
          {/* Grade 16x16 */}
          <div
            className="grid w-full max-w-[352px] select-none grid-cols-16 overflow-hidden rounded-xl border border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-950"
            onPointerUp={() => setIsDrawing(false)}
            onPointerLeave={() => setIsDrawing(false)}
          >
            {pixels.map((bg, i) => (
              <div
                key={i}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setIsDrawing(true);
                  paintPixel(i, e.button === 2 ? true : undefined);
                }}
                onPointerEnter={() => {
                  if (isDrawing) paintPixel(i);
                }}
                style={{ backgroundColor: bg || 'transparent' }}
                className="aspect-square cursor-crosshair border-b border-r border-slate-200/70 dark:border-slate-800/70"
              />
            ))}
          </div>

          {/* Saída Base64 e SVG + salvar no .db */}
          <div className="flex flex-col gap-4 min-w-0">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 dark:border-slate-700 dark:bg-slate-900">
                <img
                  src={dataUri}
                  alt="Prévia sprite"
                  className="h-full w-full object-contain [image-rendering:pixelated]"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Prévia gerada por código
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {dataUri.length.toLocaleString('pt-BR')} caracteres em Base64 · {svgMarkup.length.toLocaleString('pt-BR')} bytes SVG
                </p>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Data URI Base64 (para &lt;img src="..."&gt;)
                </span>
                <button
                  onClick={() => copyText(dataUri, 'editor-b64')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-sky-400"
                >
                  {copiedId === 'editor-b64' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedId === 'editor-b64' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <textarea
                readOnly
                rows={3}
                value={dataUri}
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Código SVG puro
                </span>
                <button
                  onClick={() => copyText(svgMarkup, 'editor-svg')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-sky-400"
                >
                  {copiedId === 'editor-svg' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedId === 'editor-svg' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <textarea
                readOnly
                rows={2}
                value={svgMarkup}
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <input
                type="text"
                value={spriteName}
                onChange={(e) => setSpriteName(e.target.value)}
                placeholder="Nome do sprite"
                className="min-w-[160px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="text"
                value={spriteKey}
                onChange={(e) => setSpriteKey(e.target.value)}
                placeholder="chave_unica"
                className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Salvar no .db</span>
              </button>
            </div>
            {savedMsg && (
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {savedMsg}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Galeria de todos os sprites salvos no .db */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Biblioteca de Sprites no Banco ({filteredAssets.length})
          </h2>
          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-0.5 dark:bg-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filterCat === cat
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAssets.map((a) => (
            <div
              key={a.asset_key}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-700 dark:bg-slate-800">
                  <img
                    src={a.data_uri_base64}
                    alt={a.display_name}
                    className="h-full w-full object-contain [image-rendering:pixelated]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {a.display_name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {a.category} · {a.width}×{a.height}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 flex-1 text-xs text-slate-600 dark:text-slate-400">
                {a.description}
              </p>
              <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  onClick={() => copyText(a.data_uri_base64, `lib-b64-${a.asset_key}`)}
                  className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {copiedId === `lib-b64-${a.asset_key}` ? 'Copiado!' : 'Copiar Base64'}
                </button>
                <button
                  onClick={() => copyText(a.svg_markup, `lib-svg-${a.asset_key}`)}
                  className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {copiedId === `lib-svg-${a.asset_key}` ? 'Copiado!' : 'Copiar SVG'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
