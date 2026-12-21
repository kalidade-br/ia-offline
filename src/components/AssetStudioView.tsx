import { useMemo, useRef, useState } from 'react';
import { Check, Copy, Eraser, ImagePlus, Save, Shuffle } from 'lucide-react';
import type { SvgAssetRecord } from '../types';
import {
  SVG_ARCHETYPES,
  SVG_BADGES,
  SVG_FX,
  SVG_PALETTES,
  SVG_POSES,
  SVG_TOTAL_COMBINATIONS,
  SVG_WEAPONS,
  generateSvgVariant,
  searchSvgCatalog,
} from '../../api/_devIaCore.js';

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
  const [genArch, setGenArch] = useState('commando');
  const [genPal, setGenPal] = useState('metalslug');
  const [genWeapon, setGenWeapon] = useState('rifle');
  const [genPose, setGenPose] = useState('shoot');
  const [genBadge, setGenBadge] = useState('card_grid');
  const [genFx, setGenFx] = useState('muzzle');
  const [genFlip, setGenFlip] = useState(false);
  const [genRes, setGenRes] = useState(256);
  const [genOutline, setGenOutline] = useState(true);
  const [genShading, setGenShading] = useState(true);
  const [genQuery, setGenQuery] = useState('');
  const [convRes, setConvRes] = useState(32);
  const [convSvg, setConvSvg] = useState<{ name: string; svg: string; dataUri: string; grid: number } | null>(null);
  const imgImportRef = useRef<HTMLInputElement>(null);

  const handleImportImageToSvg = async (file: File) => {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('Falha ao carregar imagem.'));
        im.src = url;
      });
      const size = convRes;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, size, size);
      const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
      const dw = Math.max(1, Math.round(img.naturalWidth * scale));
      const dh = Math.max(1, Math.round(img.naturalHeight * scale));
      const ox = Math.floor((size - dw) / 2);
      const oy = Math.floor((size - dh) / 2);
      ctx.drawImage(img, ox, oy, dw, dh);
      const data = ctx.getImageData(0, 0, size, size).data;
      const toHex = (v: number) => v.toString(16).padStart(2, '0');
      const rects: string[] = [];
      for (let y = 0; y < size; y++) {
        let x = 0;
        while (x < size) {
          const i = (y * size + x) * 4;
          const a = data[i + 3];
          if (a < 32) { x++; continue; }
          const hex = `#${toHex(data[i])}${toHex(data[i + 1])}${toHex(data[i + 2])}`;
          let run = 1;
          while (x + run < size) {
            const j = (y * size + x + run) * 4;
            if (data[j + 3] < 32) break;
            const h2 = `#${toHex(data[j])}${toHex(data[j + 1])}${toHex(data[j + 2])}`;
            if (h2 !== hex) break;
            run++;
          }
          rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${hex}"${a < 240 ? ` fill-opacity="${(a / 255).toFixed(2)}"` : ''}/>`);
          x += run;
        }
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${genRes}" height="${genRes}" shape-rendering="crispEdges">${rects.join('')}</svg>`;
      const dataUri = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
      setConvSvg({ name: file.name.replace(/\.[^.]+$/, ''), svg, dataUri, grid: size });
      setSavedMsg(`"${file.name}" convertido para SVG Pixel HD (${size}×${size} grade)!`);
      setTimeout(() => setSavedMsg(''), 3500);
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const generatedSprite = useMemo(
    () =>
      generateSvgVariant({
        archetype: genArch,
        palette: genPal,
        weapon: genWeapon,
        pose: genPose,
        badge: genBadge,
        fx: genFx,
        flip: genFlip,
        resolution: genRes,
        hdOutline: genOutline,
        hdShading: genShading,
      }),
    [genArch, genPal, genWeapon, genPose, genBadge, genFx, genFlip, genRes, genOutline, genShading]
  );

  const downloadGeneratedPng = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = genRes;
      canvas.height = genRes;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, genRes, genRes);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${generatedSprite.archetype}_${genRes}px.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    };
    img.src = generatedSprite.dataUri;
  };

  const catalogSamples = useMemo(
    () => searchSvgCatalog(genQuery, 'Todos', 18),
    [genQuery]
  );

  const randomizeVariant = () => {
    setGenArch(SVG_ARCHETYPES[Math.floor(Math.random() * SVG_ARCHETYPES.length)].id);
    setGenPal(SVG_PALETTES[Math.floor(Math.random() * SVG_PALETTES.length)].id);
    setGenWeapon(SVG_WEAPONS[Math.floor(Math.random() * SVG_WEAPONS.length)].id);
    setGenPose(SVG_POSES[Math.floor(Math.random() * SVG_POSES.length)].id);
    setGenBadge(SVG_BADGES[Math.floor(Math.random() * SVG_BADGES.length)].id);
    setGenFx(SVG_FX[Math.floor(Math.random() * SVG_FX.length)].id);
    setGenFlip(Math.random() < 0.35);
  };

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
              Fábrica Combinatória de SVG (Metal Slug, Soldados, Veículos &amp; Itens)
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              {SVG_ARCHETYPES.length} arquétipos base × {SVG_PALETTES.length} paletas × {SVG_WEAPONS.length} armas × {SVG_POSES.length} poses × {SVG_BADGES.length} fundos × {SVG_FX.length} efeitos ={' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {SVG_TOTAL_COMBINATIONS.toLocaleString('pt-BR')} combinações únicas
              </strong>{' '}
              em SVG/Base64 puro.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={imgImportRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.gif,.avif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImportImageToSvg(f);
                e.target.value = '';
              }}
            />
            <select
              aria-label="Grade PNG para SVG"
              value={convRes}
              onChange={(e) => setConvRes(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value={24}>Grade 24×24</option>
              <option value={32}>Grade 32×32</option>
              <option value={48}>Grade 48×48</option>
            </select>
            <button
              type="button"
              onClick={() => imgImportRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Converter PNG → SVG HD</span>
            </button>
            <button
              type="button"
              onClick={randomizeVariant}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Sortear variante</span>
            </button>
          </div>
        </div>
        {convSvg && (
          <div className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/60 dark:bg-sky-950/30">
            <img src={convSvg.dataUri} alt={convSvg.name} className="h-24 w-24 rounded-lg border border-sky-200 bg-white p-1 object-contain [image-rendering:pixelated] dark:border-sky-800 dark:bg-slate-900" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Convertido: {convSvg.name}.svg ({convSvg.grid}×{convSvg.grid} → {genRes}px HD)
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => copyText(convSvg.svg, 'conv-svg')} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                  {copiedId === 'conv-svg' ? 'Copiado!' : 'Copiar SVG'}
                </button>
                <button type="button" onClick={() => copyText(convSvg.dataUri, 'conv-b64')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  {copiedId === 'conv-b64' ? 'Copiado!' : 'Copiar Base64'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveAsset({
                      asset_key: `img_${convSvg.name.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 28)}`,
                      display_name: `${convSvg.name} (Pixel SVG)`,
                      category: 'Importado',
                      keywords: `${convSvg.name.toLowerCase()} svg pixel importado`,
                      width: genRes,
                      height: genRes,
                      svg_markup: convSvg.svg,
                      data_uri_base64: convSvg.dataUri,
                      description: `Sprite pixel-art ${convSvg.grid}×${convSvg.grid} convertido de imagem.`,
                    });
                    setSavedMsg(`"${convSvg.name}" salvo no banco .db!`);
                    setTimeout(() => setSavedMsg(''), 3000);
                  }}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  Salvar no .db
                </button>
                <button type="button" onClick={() => setConvSvg(null)} className="rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400">
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex h-40 w-40 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
              <img
                src={generatedSprite.dataUri}
                alt={generatedSprite.name}
                className="h-full w-full object-contain [image-rendering:pixelated]"
              />
            </div>
            <p className="text-center text-xs font-semibold text-slate-900 dark:text-slate-100">
              {generatedSprite.name}
            </p>
            <div className="flex w-full gap-1.5">
              <button
                type="button"
                onClick={() => copyText(generatedSprite.dataUri, 'gen-b64')}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copiedId === 'gen-b64' ? 'Copiado!' : 'Base64'}
              </button>
              <button
                type="button"
                onClick={() => copyText(generatedSprite.svg, 'gen-svg')}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copiedId === 'gen-svg' ? 'Copiado!' : 'SVG'}
              </button>
              <button
                type="button"
                onClick={downloadGeneratedPng}
                className="flex-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
              >
                PNG HD
              </button>
            </div>
            <button
              type="button"
              onClick={async () => {
                await onSaveAsset({
                  asset_key: generatedSprite.id.slice(0, 48),
                  display_name: generatedSprite.name,
                  category: generatedSprite.category,
                  keywords: `${generatedSprite.name.toLowerCase()} svg pixel metal slug hd`,
                  width: genRes,
                  height: genRes,
                  svg_markup: generatedSprite.svg,
                  data_uri_base64: generatedSprite.dataUri,
                  description: `Sprite HD (${genRes}px) gerado na Fábrica Combinatória SVG do Forja.`,
                });
                setSavedMsg(`"${generatedSprite.name}" (${genRes}px) salvo no banco .db!`);
                setTimeout(() => setSavedMsg(''), 3000);
              }}
              className="w-full rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Salvar variante no .db
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Personagem / Asset
                <select value={genArch} onChange={(e) => setGenArch(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                  {SVG_ARCHETYPES.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.category})</option>)}
                </select>
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Paleta / Facção
                <select value={genPal} onChange={(e) => setGenPal(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                  {SVG_PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Arma / Acessório
                <select value={genWeapon} onChange={(e) => setGenWeapon(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                  {SVG_WEAPONS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Pose / Frame
                <select value={genPose} onChange={(e) => setGenPose(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                  {SVG_POSES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Fundo / Badge
                <select value={genBadge} onChange={(e) => setGenBadge(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                  {SVG_BADGES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Efeito Especial
                <select value={genFx} onChange={(e) => setGenFx(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                  {SVG_FX.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={genFlip} onChange={(e) => setGenFlip(e.target.checked)} />
                Espelhar
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={genOutline} onChange={(e) => setGenOutline(e.target.checked)} />
                Contorno HD
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={genShading} onChange={(e) => setGenShading(e.target.checked)} />
                Sombreado HD
              </label>
              <select
                aria-label="Resolução de saída"
                value={genRes}
                onChange={(e) => setGenRes(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value={80}>80 px</option>
                <option value={128}>128 px</option>
                <option value={256}>256 px (HD)</option>
                <option value={512}>512 px (Full HD)</option>
                <option value={1024}>1024 px (Ultra)</option>
              </select>
              <input
                value={genQuery}
                onChange={(e) => setGenQuery(e.target.value)}
                placeholder="Buscar entre 99 tipos (dragão, espada, gato, tanque, submarino, café, pizza)..."
                className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {catalogSamples.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setGenArch(s.archetype);
                    setGenPal(s.palette);
                    setGenWeapon(s.weapon);
                    setGenBadge(s.badge);
                  }}
                  title={s.name}
                  className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-2 text-center hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-950"
                >
                  <img src={s.dataUri} alt={s.name} className="h-12 w-12 object-contain [image-rendering:pixelated]" />
                  <span className="line-clamp-1 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                    {s.name.split(' · ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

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
