import type { SvgAssetRecord } from '../types';

export interface SiteDomainRow {
  domain_key: string;
  name: string;
  keywords: string;
  theme_id: string;
  primary_color: string;
  accent_color: string;
  bg_color: string;
  surface_color: string;
  text_color: string;
  asset_key: string;
  secondary_asset: string;
  hero_title: string;
  hero_subtitle: string;
  cta_primary: string;
  cta_secondary: string;
  widget_type: 'quotes' | 'catalog' | 'checklist' | string;
  section_title: string;
  list_title: string;
  features_json: string;
  items_json: string;
  checklist_json: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 140;
}

export function buildDomainSite(
  domain: SiteDomainRow,
  customTitle: string,
  assetsMap: Map<string, SvgAssetRecord>,
  palette: {
    primary: string;
    accent: string;
    bg: string;
    surface: string;
    text: string;
    isDark: boolean;
  }
): {
  htmlBody: string;
  cssCode: string;
  jsCode: string;
  includedAssets: string[];
  widgetLabel: string;
} {
  const features = safeJsonParse<[string, string][]>(domain.features_json, []);
  const items = safeJsonParse<string[]>(domain.items_json, []);
  const checklist = safeJsonParse<string[]>(domain.checklist_json, []);

  const primaryAsset = assetsMap.get(domain.asset_key);
  const secondaryAsset = assetsMap.get(domain.secondary_asset);
  const mainUri = primaryAsset?.data_uri_base64 || '';
  const secUri = secondaryAsset?.data_uri_base64 || '';
  const includedAssets = [domain.asset_key, domain.secondary_asset].filter((k) => assetsMap.has(k));

  const borderAlpha = palette.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)';
  const subtleBg = palette.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)';
  const mutedText = palette.isDark ? 'rgba(241,245,249,0.72)' : 'rgba(15,23,42,0.68)';

  const isGreetingClock = domain.domain_key === 'bom_dia' || domain.domain_key === 'boa_noite';
  const widgetLabel =
    domain.widget_type === 'quotes'
      ? isGreetingClock
        ? 'Relógio + Mensagens + Checklist'
        : 'Mensagens Interativas + Checklist'
      : domain.widget_type === 'checklist'
      ? 'Checklist com Progresso + Guia'
      : 'Catálogo Pesquisável + Favoritos + Formulário';

  const storageKey = `forja_domain_${domain.domain_key.replace(/[^a-z0-9_]/g, '_')}`;

  const featuresHtml = features
    .map(
      ([t, d]) => `
        <article class="card">
          <h3>${escapeHtml(t)}</h3>
          <p>${escapeHtml(d)}</p>
        </article>`
    )
    .join('');

  let interactiveSectionHtml = '';
  if (domain.widget_type === 'quotes') {
    interactiveSectionHtml = `
      <section class="panel quote-panel" id="destaque">
        <div class="panel-head">
          <h2>${escapeHtml(domain.section_title)}</h2>
          ${isGreetingClock ? '<span id="liveClock" class="clock-readout">00:00:00</span>' : ''}
        </div>
        ${isGreetingClock ? '<p id="dynamicGreeting" class="greeting-note"></p>' : ''}
        <blockquote id="quoteDisplay" class="quote-box">${escapeHtml(items[0] || domain.hero_subtitle)}</blockquote>
        <div class="btn-row">
          <button type="button" id="nextQuoteBtn" class="btn btn-primary">${escapeHtml(domain.cta_primary)}</button>
          <button type="button" id="copyQuoteBtn" class="btn btn-ghost">${escapeHtml(domain.cta_secondary)}</button>
          <span id="copyStatus" class="status-msg" aria-live="polite"></span>
        </div>
      </section>

      <section class="panel" id="lista">
        <div class="panel-head">
          <h2>${escapeHtml(domain.list_title)}</h2>
          <span id="progressLabel" class="muted">0% concluído</span>
        </div>
        <div class="progress-track"><div id="progressBar" class="progress-fill"></div></div>
        <form id="checkForm" class="add-row">
          <input id="checkInput" type="text" placeholder="Adicionar nova meta ou lembrete..." />
          <button type="submit" class="btn btn-primary">Adicionar</button>
        </form>
        <ul id="checkList" class="check-list"></ul>
      </section>`;
  } else if (domain.widget_type === 'checklist') {
    interactiveSectionHtml = `
      <section class="panel" id="lista">
        <div class="panel-head">
          <h2>${escapeHtml(domain.list_title)}</h2>
          <span id="progressLabel" class="muted">0% concluído</span>
        </div>
        <div class="progress-track"><div id="progressBar" class="progress-fill"></div></div>
        <form id="checkForm" class="add-row">
          <input id="checkInput" type="text" placeholder="Adicionar novo item..." />
          <button type="submit" class="btn btn-primary">Adicionar</button>
        </form>
        <ul id="checkList" class="check-list"></ul>
      </section>

      <section class="panel" id="destaque">
        <div class="panel-head">
          <h2>Recomendações em Destaque</h2>
          <input id="catalogSearch" type="search" class="search-input" placeholder="Filtrar..." />
        </div>
        <div id="catalogGrid" class="catalog-grid"></div>
      </section>`;
  } else {
    interactiveSectionHtml = `
      <section class="panel" id="destaque">
        <div class="panel-head">
          <h2>${escapeHtml(domain.list_title)}</h2>
          <div class="head-controls">
            <input id="catalogSearch" type="search" class="search-input" placeholder="Buscar no catálogo..." />
            <button type="button" id="onlyFavsBtn" class="btn btn-ghost btn-sm">Favoritos (0)</button>
          </div>
        </div>
        <div id="catalogGrid" class="catalog-grid"></div>
        <form id="catalogAddForm" class="add-row">
          <input id="catalogAddInput" type="text" placeholder="Adicionar novo item ao catálogo..." />
          <button type="submit" class="btn btn-primary">Incluir</button>
        </form>
      </section>

      <div class="two-col">
        <section class="panel" id="lista">
          <div class="panel-head">
            <h2>Checklist Rápido</h2>
            <span id="progressLabel" class="muted">0% concluído</span>
          </div>
          <div class="progress-track"><div id="progressBar" class="progress-fill"></div></div>
          <form id="checkForm" class="add-row">
            <input id="checkInput" type="text" placeholder="Novo lembrete..." />
            <button type="submit" class="btn btn-primary">Adicionar</button>
          </form>
          <ul id="checkList" class="check-list"></ul>
        </section>

        <section class="panel" id="contato">
          <div class="panel-head">
            <h2>${escapeHtml(domain.cta_secondary)}</h2>
          </div>
          <form id="contactForm" class="contact-form">
            <label>Seu nome
              <input id="contactName" type="text" required placeholder="Ex.: Alex" />
            </label>
            <label>E-mail ou contato
              <input id="contactEmail" type="text" required placeholder="seuemail@exemplo.com" />
            </label>
            <label>Mensagem
              <textarea id="contactMsg" rows="3" placeholder="Conte o que você procura..."></textarea>
            </label>
            <button type="submit" class="btn btn-primary">Enviar mensagem</button>
            <p id="contactStatus" class="status-msg" aria-live="polite"></p>
          </form>
        </section>
      </div>`;
  }

  const htmlBody = `
  <header class="site-header">
    <div class="container header-inner">
      <a href="#inicio" class="brand">
        ${mainUri ? `<img src="${mainUri}" alt="${escapeHtml(domain.name)}" class="brand-icon" />` : ''}
        <span>${escapeHtml(customTitle)}</span>
      </a>
      <nav class="nav-links" aria-label="Navegação principal">
        <a href="#recursos">Destaques</a>
        <a href="#destaque">Explorar</a>
        <a href="#lista">Lista</a>
        ${domain.widget_type === 'catalog' ? '<a href="#contato">Contato</a>' : ''}
      </nav>
    </div>
  </header>

  <main id="inicio" class="container main-content">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(domain.name)}</p>
        <h1>${escapeHtml(domain.hero_title)}</h1>
        <p class="hero-sub">${escapeHtml(domain.hero_subtitle)}</p>
        <div class="btn-row">
          <a href="#destaque" class="btn btn-primary">${escapeHtml(domain.cta_primary)}</a>
          <a href="${domain.widget_type === 'catalog' ? '#contato' : '#lista'}" class="btn btn-ghost">${escapeHtml(domain.cta_secondary)}</a>
        </div>
      </div>
      <div class="hero-visual">
        ${mainUri ? `<img src="${mainUri}" alt="${escapeHtml(domain.name)}" class="hero-sprite" />` : ''}
        ${secUri ? `<img src="${secUri}" alt="" class="hero-sprite-sec" aria-hidden="true" />` : ''}
      </div>
    </section>

    <section id="recursos" class="cards-grid">
      ${featuresHtml}
    </section>

    ${interactiveSectionHtml}
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>${escapeHtml(customTitle)} · ${escapeHtml(domain.name)}</span>
      <span>Funciona 100% offline com dados salvos no navegador</span>
    </div>
  </footer>`;

  const cssCode = `
body {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
  min-height: 100vh;
}
.container { width: 100%; max-width: 1080px; margin: 0 auto; padding: 0 22px; }
.site-header {
  position: sticky; top: 0; z-index: 10;
  background: var(--surface);
  border-bottom: 1px solid ${borderAlpha};
}
.header-inner {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  min-height: 64px; flex-wrap: wrap;
}
.brand {
  display: inline-flex; align-items: center; gap: 10px;
  color: var(--text); text-decoration: none; font-weight: 800; font-size: 1.05rem;
}
.brand-icon { width: 32px; height: 32px; object-fit: contain; }
.nav-links { display: flex; align-items: center; gap: 18px; }
.nav-links a {
  color: ${mutedText}; text-decoration: none; font-size: 0.9rem; font-weight: 600;
  transition: color 0.15s;
}
.nav-links a:hover { color: var(--primary); }

.main-content { padding: 34px 22px 54px; display: grid; gap: 26px; }
.hero {
  background: var(--surface);
  border: 1px solid ${borderAlpha};
  border-radius: 20px;
  padding: 36px;
  display: grid;
  grid-template-columns: 1.35fr 0.65fr;
  align-items: center;
  gap: 28px;
}
.eyebrow {
  font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
  color: var(--primary); margin-bottom: 10px;
}
.hero h1 { font-size: clamp(1.7rem, 3.2vw, 2.55rem); line-height: 1.15; font-weight: 800; letter-spacing: -0.02em; }
.hero-sub { margin-top: 14px; font-size: 1rem; color: ${mutedText}; max-width: 56ch; }
.hero-visual {
  display: flex; align-items: center; justify-content: center; gap: 16px;
  min-height: 160px; border-radius: 16px; background: ${subtleBg};
  border: 1px solid ${borderAlpha}; padding: 20px;
}
.hero-sprite { width: 96px; height: 96px; object-fit: contain; filter: drop-shadow(0 8px 18px rgba(0,0,0,0.12)); }
.hero-sprite-sec { width: 56px; height: 56px; object-fit: contain; opacity: 0.9; align-self: flex-end; }

.btn-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 22px; }
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 10px; padding: 10px 18px; font-size: 0.9rem; font-weight: 700;
  text-decoration: none; cursor: pointer; border: 1px solid transparent; transition: transform 0.12s, opacity 0.15s;
}
.btn:hover { opacity: 0.92; transform: translateY(-1px); }
.btn-sm { padding: 7px 12px; font-size: 0.8rem; }
.btn-primary { background: var(--primary); color: ${isLightColor(palette.primary) ? '#0f172a' : '#ffffff'}; }
.btn-ghost { background: transparent; border-color: ${borderAlpha}; color: var(--text); }

.cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
.card {
  background: var(--surface); border: 1px solid ${borderAlpha};
  border-radius: 16px; padding: 22px;
}
.card h3 { font-size: 1.02rem; font-weight: 700; margin-bottom: 6px; }
.card p { font-size: 0.92rem; color: ${mutedText}; }

.panel {
  background: var(--surface); border: 1px solid ${borderAlpha};
  border-radius: 18px; padding: 26px; display: grid; gap: 16px;
}
.panel-head {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
}
.panel-head h2 { font-size: 1.2rem; font-weight: 800; }
.head-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.muted { font-size: 0.85rem; color: ${mutedText}; font-variant-numeric: tabular-nums; }
.clock-readout {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1rem; font-weight: 700; color: var(--primary);
}
.greeting-note { font-size: 0.92rem; color: ${mutedText}; font-weight: 600; }
.quote-box {
  background: ${subtleBg}; border: 1px solid ${borderAlpha}; border-radius: 14px;
  padding: 24px; font-size: clamp(1.1rem, 2.2vw, 1.4rem); font-weight: 600; line-height: 1.45;
  transition: opacity 0.2s ease;
}
.quote-panel .btn-row { margin-top: 2px; }
.status-msg { font-size: 0.86rem; color: var(--primary); font-weight: 600; }

.progress-track { width: 100%; height: 8px; border-radius: 99px; background: ${subtleBg}; overflow: hidden; }
.progress-fill { height: 100%; width: 0%; background: var(--primary); transition: width 0.25s ease; }

.add-row { display: flex; gap: 8px; flex-wrap: wrap; }
.add-row input, .search-input, .contact-form input, .contact-form textarea {
  flex: 1; min-width: 180px; padding: 10px 13px; border-radius: 10px;
  border: 1px solid ${borderAlpha}; background: var(--bg); color: var(--text);
  font-size: 0.92rem; outline: none;
}
.add-row input:focus, .search-input:focus, .contact-form input:focus, .contact-form textarea:focus {
  border-color: var(--primary);
}
.search-input { max-width: 240px; flex: 0 1 220px; }

.check-list { list-style: none; display: grid; gap: 8px; }
.check-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  background: ${subtleBg}; border: 1px solid ${borderAlpha}; border-radius: 10px;
  padding: 10px 12px;
}
.check-label { display: flex; align-items: center; gap: 10px; cursor: pointer; flex: 1; font-size: 0.94rem; }
.check-label input { width: 17px; height: 17px; accent-color: var(--primary); cursor: pointer; }
.check-done { text-decoration: line-through; opacity: 0.55; }
.icon-btn {
  background: transparent; border: none; color: ${mutedText}; cursor: pointer;
  font-size: 0.9rem; font-weight: 700; padding: 4px 8px; border-radius: 6px;
}
.icon-btn:hover { background: ${subtleBg}; color: var(--text); }
.fav-active { color: #f59e0b !important; }

.catalog-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; }
.catalog-card {
  background: ${subtleBg}; border: 1px solid ${borderAlpha}; border-radius: 12px;
  padding: 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
}
.catalog-card p { font-size: 0.93rem; font-weight: 600; line-height: 1.45; }
.catalog-card-foot { display: flex; align-items: center; justify-content: space-between; }
.catalog-meta { font-size: 0.78rem; color: ${mutedText}; }
.empty-note { font-size: 0.9rem; color: ${mutedText}; padding: 12px 0; }

.two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
.contact-form { display: grid; gap: 12px; }
.contact-form label { display: grid; gap: 5px; font-size: 0.86rem; font-weight: 600; }

.site-footer {
  border-top: 1px solid ${borderAlpha}; padding: 22px 0; margin-top: 10px;
  font-size: 0.84rem; color: ${mutedText};
}
.footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; }

@media (max-width: 720px) {
  .hero { grid-template-columns: 1fr; padding: 24px; }
  .hero-visual { min-height: 120px; }
}`;

  const jsCode = `
(function () {
  var STORAGE_KEY = ${JSON.stringify(storageKey)};
  var DEFAULT_ITEMS = ${JSON.stringify(items)};
  var DEFAULT_CHECKLIST = ${JSON.stringify(checklist.map((text) => ({ text, done: false })))};
  var WIDGET_TYPE = ${JSON.stringify(domain.widget_type)};
  var IS_GREETING_CLOCK = ${JSON.stringify(isGreetingClock)};

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {
      checks: DEFAULT_CHECKLIST.slice(),
      catalog: DEFAULT_ITEMS.slice(),
      favs: [],
      quoteIdx: 0
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  var state = loadState();
  if (!Array.isArray(state.checks)) state.checks = DEFAULT_CHECKLIST.slice();
  if (!Array.isArray(state.catalog)) state.catalog = DEFAULT_ITEMS.slice();
  if (!Array.isArray(state.favs)) state.favs = [];

  // Checklist interativo com barra de progresso
  var checkListEl = document.getElementById('checkList');
  var checkForm = document.getElementById('checkForm');
  var checkInput = document.getElementById('checkInput');
  var progressBar = document.getElementById('progressBar');
  var progressLabel = document.getElementById('progressLabel');

  function renderChecks() {
    if (!checkListEl) return;
    checkListEl.innerHTML = '';
    var doneCount = 0;
    state.checks.forEach(function (item, idx) {
      if (item.done) doneCount++;
      var li = document.createElement('li');
      li.className = 'check-item';
      var label = document.createElement('label');
      label.className = 'check-label';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!item.done;
      cb.addEventListener('change', function () {
        state.checks[idx].done = cb.checked;
        saveState();
        renderChecks();
      });
      var span = document.createElement('span');
      span.textContent = item.text;
      if (item.done) span.className = 'check-done';
      label.appendChild(cb);
      label.appendChild(span);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.textContent = '×';
      del.title = 'Remover item';
      del.addEventListener('click', function () {
        state.checks.splice(idx, 1);
        saveState();
        renderChecks();
      });

      li.appendChild(label);
      li.appendChild(del);
      checkListEl.appendChild(li);
    });
    var pct = state.checks.length ? Math.round((doneCount / state.checks.length) * 100) : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (progressLabel) progressLabel.textContent = pct + '% concluído (' + doneCount + '/' + state.checks.length + ')';
  }

  if (checkForm && checkInput) {
    checkForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = checkInput.value.trim();
      if (!val) return;
      state.checks.push({ text: val, done: false });
      checkInput.value = '';
      saveState();
      renderChecks();
    });
  }
  renderChecks();

  // Mensagens & relógio (Bom Dia / Boa Noite / Amor)
  if (WIDGET_TYPE === 'quotes') {
    var quoteDisplay = document.getElementById('quoteDisplay');
    var nextQuoteBtn = document.getElementById('nextQuoteBtn');
    var copyQuoteBtn = document.getElementById('copyQuoteBtn');
    var copyStatus = document.getElementById('copyStatus');
    var clockEl = document.getElementById('liveClock');
    var greetEl = document.getElementById('dynamicGreeting');

    function updateClock() {
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, '0');
      var mm = String(now.getMinutes()).padStart(2, '0');
      var ss = String(now.getSeconds()).padStart(2, '0');
      if (clockEl) clockEl.textContent = hh + ':' + mm + ':' + ss;
      if (greetEl) {
        var h = now.getHours();
        var s = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
        var dataStr = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
        greetEl.textContent = s + '! Hoje é ' + dataStr + '.';
      }
    }
    if (IS_GREETING_CLOCK) {
      updateClock();
      setInterval(updateClock, 1000);
    }

    if (quoteDisplay && DEFAULT_ITEMS.length) {
      var idx = (state.quoteIdx || 0) % DEFAULT_ITEMS.length;
      quoteDisplay.textContent = DEFAULT_ITEMS[idx];
      if (nextQuoteBtn) {
        nextQuoteBtn.addEventListener('click', function () {
          idx = (idx + 1) % DEFAULT_ITEMS.length;
          state.quoteIdx = idx;
          saveState();
          quoteDisplay.style.opacity = '0.25';
          setTimeout(function () {
            quoteDisplay.textContent = DEFAULT_ITEMS[idx];
            quoteDisplay.style.opacity = '1';
          }, 120);
        });
      }
    }

    if (copyQuoteBtn && quoteDisplay) {
      copyQuoteBtn.addEventListener('click', function () {
        var text = quoteDisplay.textContent || '';
        function showOk() {
          if (copyStatus) {
            copyStatus.textContent = 'Mensagem copiada!';
            setTimeout(function () { copyStatus.textContent = ''; }, 2400);
          }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(showOk).catch(showOk);
        } else {
          showOk();
        }
      });
    }
  }

  // Catálogo pesquisável + favoritos + inclusão
  var catalogGrid = document.getElementById('catalogGrid');
  var catalogSearch = document.getElementById('catalogSearch');
  var onlyFavsBtn = document.getElementById('onlyFavsBtn');
  var catalogAddForm = document.getElementById('catalogAddForm');
  var catalogAddInput = document.getElementById('catalogAddInput');
  var showOnlyFavs = false;

  function renderCatalog() {
    if (!catalogGrid) return;
    var q = (catalogSearch ? catalogSearch.value : '').toLowerCase().trim();
    if (onlyFavsBtn) {
      onlyFavsBtn.textContent = (showOnlyFavs ? 'Mostrar todos' : 'Favoritos (' + state.favs.length + ')');
    }
    catalogGrid.innerHTML = '';
    var visible = 0;
    state.catalog.forEach(function (entry, idx) {
      var isFav = state.favs.indexOf(entry) !== -1;
      if (showOnlyFavs && !isFav) return;
      if (q && entry.toLowerCase().indexOf(q) === -1) return;
      visible++;
      var card = document.createElement('div');
      card.className = 'catalog-card';
      var p = document.createElement('p');
      p.textContent = entry;
      var foot = document.createElement('div');
      foot.className = 'catalog-card-foot';
      var meta = document.createElement('span');
      meta.className = 'catalog-meta';
      meta.textContent = '#' + (idx + 1);
      var favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'icon-btn' + (isFav ? ' fav-active' : '');
      favBtn.textContent = isFav ? '★ Favorito' : '☆ Salvar';
      favBtn.addEventListener('click', function () {
        var pos = state.favs.indexOf(entry);
        if (pos === -1) state.favs.push(entry);
        else state.favs.splice(pos, 1);
        saveState();
        renderCatalog();
      });
      foot.appendChild(meta);
      foot.appendChild(favBtn);
      card.appendChild(p);
      card.appendChild(foot);
      catalogGrid.appendChild(card);
    });
    if (!visible) {
      var empty = document.createElement('p');
      empty.className = 'empty-note';
      empty.textContent = 'Nenhum item encontrado com esse filtro.';
      catalogGrid.appendChild(empty);
    }
  }

  if (catalogSearch) catalogSearch.addEventListener('input', renderCatalog);
  if (onlyFavsBtn) {
    onlyFavsBtn.addEventListener('click', function () {
      showOnlyFavs = !showOnlyFavs;
      renderCatalog();
    });
  }
  if (catalogAddForm && catalogAddInput) {
    catalogAddForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = catalogAddInput.value.trim();
      if (!val) return;
      state.catalog.unshift(val);
      catalogAddInput.value = '';
      saveState();
      renderCatalog();
    });
  }
  renderCatalog();

  // Formulário de contato / inscrição
  var contactForm = document.getElementById('contactForm');
  var contactStatus = document.getElementById('contactStatus');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('contactName');
      var name = nameEl ? nameEl.value.trim() : 'Visitante';
      if (contactStatus) {
        contactStatus.textContent = 'Obrigado, ' + name + '! Mensagem registrada localmente.';
      }
      contactForm.reset();
      setTimeout(function () {
        if (contactStatus) contactStatus.textContent = '';
      }, 4500);
    });
  }
})();`;

  return {
    htmlBody,
    cssCode,
    jsCode,
    includedAssets,
    widgetLabel,
  };
}

export function buildUniversalCustomDomain(
  prompt: string,
  extractedTopic: string,
  explicitTheme: {
    id: string;
    primary: string;
    accent: string;
    bg: string;
    surface: string;
    text: string;
  } | null
): SiteDomainRow {
  const title = extractedTopic.length >= 2 ? extractedTopic : 'Seu Novo Site';
  const norm = prompt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // Detecta cor/clima mencionado no pedido para deixar o site coerente com palavras soltas
  let palette = explicitTheme ?? {
    id: 'indigo',
    primary: '#4f46e5',
    accent: '#0ea5e9',
    bg: '#f8fafc',
    surface: '#ffffff',
    text: '#0f172a',
  };
  let assetKey = 'rocket_launch';
  let secondaryAsset = 'star_gold';

  if (/\b(azul|mar|oceano|agua|ceu)\b/.test(norm)) {
    palette = { id: 'ocean', primary: '#0284c7', accent: '#06b6d4', bg: '#f0f9ff', surface: '#ffffff', text: '#0c4a6e' };
    assetKey = 'plane_trip';
  } else if (/\b(verde|folha|mata|floresta|campo|tartaruga)\b/.test(norm)) {
    palette = { id: 'emerald', primary: '#059669', accent: '#10b981', bg: '#f0fdf4', surface: '#ffffff', text: '#064e3b' };
    assetKey = 'sun_morning';
  } else if (/\b(vermelho|fogo|quente|laranja|amarelo|sol)\b/.test(norm)) {
    palette = { id: 'sunset', primary: '#ea580c', accent: '#f59e0b', bg: '#fff7ed', surface: '#ffffff', text: '#431407' };
    assetKey = 'sun_morning';
  } else if (/\b(rosa|roxo|lilas|fofo)\b/.test(norm)) {
    palette = { id: 'sunset', primary: '#db2777', accent: '#a855f7', bg: '#fdf2f8', surface: '#ffffff', text: '#500724' };
    assetKey = 'heart_icon';
  } else if (/\b(preto|escuro|dark|neon|noturno|noite)\b/.test(norm)) {
    palette = { id: 'dark', primary: '#38bdf8', accent: '#6366f1', bg: '#0f172a', surface: '#1e293b', text: '#f1f5f9' };
    assetKey = 'moon_night';
  }

  return {
    domain_key: 'custom_' + title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 20),
    name: title,
    keywords: norm,
    theme_id: palette.id,
    primary_color: palette.primary,
    accent_color: palette.accent,
    bg_color: palette.bg,
    surface_color: palette.surface,
    text_color: palette.text,
    asset_key: assetKey,
    secondary_asset: secondaryAsset,
    hero_title: title,
    hero_subtitle: `Página web interativa criada localmente para "${title}", com catálogo editável, checklist e formulário de contato.`,
    cta_primary: 'Explorar itens',
    cta_secondary: 'Enviar mensagem',
    widget_type: 'catalog',
    section_title: `Sobre ${title}`,
    list_title: `Itens de ${title}`,
    features_json: JSON.stringify([
      ['Feito sob medida', `Estrutura adaptada diretamente ao tema "${title}".`],
      ['Totalmente editável', 'Adicione novos itens, marque favoritos e personalize suas notas no navegador.'],
      ['100% offline', 'Funciona sem servidor externo e pode ser baixado como HTML único ou arquivos separados.'],
    ]),
    items_json: JSON.stringify([
      `Destaque principal de ${title}`,
      `Guia rápido e informações sobre ${title}`,
      `Galeria de ideias e referências para ${title}`,
      `Próximos passos e novidades de ${title}`,
    ]),
    checklist_json: JSON.stringify([
      `Personalizar título e descrição de ${title}`,
      'Adicionar itens reais ao catálogo',
      'Testar o formulário de contato',
    ]),
  };
}
