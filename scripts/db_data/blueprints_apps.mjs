// Blueprints completos de aplicativos, ferramentas e sites para o banco SQLite (.db).

export const APP_BLUEPRINTS = [
  {
    blueprint_id: 'calculator_pro',
    title: 'Calculadora Científica',
    category: 'Ferramentas',
    keywords: 'calculadora calc cientifica conta matematica soma dividir raiz seno',
    description: 'Calculadora completa com modo científico, histórico de operações, atalhos de teclado e memória.',
    required_assets: '',
    html_body: `<main class="calc-app">
  <section class="calc-card">
    <header class="calc-hdr">
      <h1>{{TITLE}}</h1>
      <button id="sciToggle" class="ghost-btn">Científica</button>
    </header>
    <div class="display">
      <div id="expr" class="expr"></div>
      <div id="out" class="out">0</div>
    </div>
    <div id="sciRow" class="sci-grid hidden">
      <button data-fn="sin">sen</button><button data-fn="cos">cos</button><button data-fn="tan">tan</button><button data-fn="sqrt">√</button>
      <button data-fn="log">log</button><button data-fn="sq">x²</button><button data-v="(">(</button><button data-v=")">)</button>
      <button data-v="3.14159265">π</button><button data-v="2.71828182">e</button><button data-fn="pct">%</button><button data-fn="inv">1/x</button>
    </div>
    <div class="pad">
      <button data-a="clr" class="muted">C</button><button data-a="del" class="muted">⌫</button><button data-v="/" class="op">÷</button><button data-v="*" class="op">×</button>
      <button data-v="7">7</button><button data-v="8">8</button><button data-v="9">9</button><button data-v="-" class="op">−</button>
      <button data-v="4">4</button><button data-v="5">5</button><button data-v="6">6</button><button data-v="+" class="op">+</button>
      <button data-v="1">1</button><button data-v="2">2</button><button data-v="3">3</button><button data-a="eq" class="eq">=</button>
      <button data-v="0" class="zero">0</button><button data-v=".">.</button>
    </div>
  </section>
  <aside class="hist-card">
    <div class="hist-hdr"><h2>Histórico</h2><button id="clrHist" class="ghost-btn">Limpar</button></div>
    <ul id="hist" class="hist-list"><li class="empty">Nenhuma conta ainda.</li></ul>
  </aside>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.calc-app{display:grid;grid-template-columns:340px 240px;gap:16px;max-width:600px;width:100%}
@media(max-width:640px){.calc-app{grid-template-columns:1fr}}
.calc-card,.hist-card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:18px}
.calc-hdr,.hist-hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
h1{font-size:1.1rem;font-weight:700}h2{font-size:.92rem;font-weight:600}
.ghost-btn{background:transparent;border:1px solid rgba(100,116,139,.28);color:var(--text);padding:5px 10px;border-radius:7px;font-size:.78rem;cursor:pointer}
.display{background:rgba(100,116,139,.08);border-radius:12px;padding:14px;text-align:right;margin-bottom:12px;font-variant-numeric:tabular-nums}
.expr{min-height:18px;font-size:.82rem;opacity:.6;word-break:break-all}
.out{font-size:2rem;font-weight:700;word-break:break-all}
.sci-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}
.sci-grid.hidden{display:none}
.pad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
button{cursor:pointer}
.pad button,.sci-grid button{border:1px solid rgba(100,116,139,.18);border-radius:10px;padding:13px 0;font-size:1.05rem;font-weight:600;background:rgba(100,116,139,.06);color:var(--text)}
.sci-grid button{padding:8px 0;font-size:.85rem}
.pad button:hover,.sci-grid button:hover{filter:brightness(.94)}
.pad .op{color:var(--primary);background:rgba(37,99,235,.1)}
.pad .eq{background:var(--primary);color:#fff;grid-row:span 2}
.pad .zero{grid-column:span 2}
.hist-list{list-style:none;display:grid;gap:8px;max-height:360px;overflow-y:auto;font-variant-numeric:tabular-nums}
.hist-list li{padding:8px 10px;border-radius:8px;background:rgba(100,116,139,.07);font-size:.84rem;cursor:pointer;text-align:right}
.hist-list li small{display:block;opacity:.6;font-size:.74rem}
.hist-list .empty{text-align:center;opacity:.55;cursor:default;background:transparent}`,
    js_code: `(()=>{const exprEl=document.getElementById('expr'),outEl=document.getElementById('out'),histEl=document.getElementById('hist'),sciRow=document.getElementById('sciRow');
let expr='',hist=({{STORAGE_ENABLED}}?JSON.parse(localStorage.getItem('forja_calc_h')||'[]'):[]);
const renderHist=()=>{histEl.innerHTML=hist.length?'':'<li class="empty">Nenhuma conta ainda.</li>';hist.forEach(h=>{const li=document.createElement('li');li.innerHTML='<small></small><strong></strong>';li.querySelector('small').textContent=h.e;li.querySelector('strong').textContent='= '+h.r;li.onclick=()=>{expr=String(h.r);sync();};histEl.appendChild(li);});};
const sync=()=>{exprEl.textContent=expr;outEl.textContent=expr||'0';};
const safeEval=s=>{const cleaned=s.replace(/[^0-9+\\-*/.()]/g,'');if(!cleaned)return 0;const v=Function('"use strict";return ('+cleaned+')')();if(!Number.isFinite(v))throw new Error('err');return Math.round(v*1e10)/1e10;};
const calc=()=>{try{const r=safeEval(expr);hist.unshift({e:expr,r});hist=hist.slice(0,20);if({{STORAGE_ENABLED}})localStorage.setItem('forja_calc_h',JSON.stringify(hist));exprEl.textContent=expr+' =';outEl.textContent=r;expr=String(r);renderHist();}catch{outEl.textContent='Erro';expr='';}};
const applyFn=fn=>{try{const v=safeEval(expr||'0');let r=v;if(fn==='sin')r=Math.sin(v*Math.PI/180);if(fn==='cos')r=Math.cos(v*Math.PI/180);if(fn==='tan')r=Math.tan(v*Math.PI/180);if(fn==='sqrt')r=Math.sqrt(v);if(fn==='log')r=Math.log10(v);if(fn==='sq')r=v*v;if(fn==='pct')r=v/100;if(fn==='inv')r=1/v;r=Math.round(r*1e10)/1e10;expr=String(r);sync();}catch{outEl.textContent='Erro';expr='';}};
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{expr+=b.dataset.v;sync();});
document.querySelectorAll('[data-fn]').forEach(b=>b.onclick=()=>applyFn(b.dataset.fn));
document.querySelector('[data-a="clr"]').onclick=()=>{expr='';sync();};
document.querySelector('[data-a="del"]').onclick=()=>{expr=expr.slice(0,-1);sync();};
document.querySelector('[data-a="eq"]').onclick=calc;
document.getElementById('sciToggle').onclick=()=>sciRow.classList.toggle('hidden');
document.getElementById('clrHist').onclick=()=>{hist=[];if({{STORAGE_ENABLED}})localStorage.removeItem('forja_calc_h');renderHist();};
window.addEventListener('keydown',e=>{if(/[0-9+\\-*/.()]/.test(e.key)){expr+=e.key;sync();}else if(e.key==='Enter'){e.preventDefault();calc();}else if(e.key==='Backspace'){expr=expr.slice(0,-1);sync();}else if(e.key==='Escape'){expr='';sync();}});
renderHist();})();`,
  },

  {
    blueprint_id: 'todo_kanban',
    title: 'Quadro Kanban de Tarefas',
    category: 'Produtividade',
    keywords: 'tarefa tarefas todo kanban lista checklist afazeres organizador metas',
    description: 'Gerenciador visual com 3 colunas, arrastar e soltar, prioridades, filtro de busca e persistência offline.',
    required_assets: '',
    html_body: `<main class="kb">
  <header class="kb-top">
    <div><h1>{{TITLE}}</h1><p>Arraste os cartões entre as colunas · Salvo automaticamente</p></div>
    <div class="kb-actions">
      <input id="search" class="inp" placeholder="Buscar tarefa..." />
      <select id="prio" class="inp"><option value="normal">Normal</option><option value="alta">Alta</option><option value="baixa">Baixa</option></select>
      <input id="newTitle" class="inp" placeholder="Nova tarefa..." />
      <button id="addBtn" class="btn">Adicionar</button>
    </div>
  </header>
  <section class="cols">
    <div class="col" data-col="todo"><h2>A Fazer <span id="c-todo">0</span></h2><div class="list" id="l-todo"></div></div>
    <div class="col" data-col="doing"><h2>Fazendo <span id="c-doing">0</span></h2><div class="list" id="l-doing"></div></div>
    <div class="col" data-col="done"><h2>Concluído <span id="c-done">0</span></h2><div class="list" id="l-done"></div></div>
  </section>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;padding:24px}
.kb{max-width:1120px;margin:0 auto}
.kb-top{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px}
h1{font-size:1.5rem;font-weight:700}.kb-top p{font-size:.86rem;opacity:.65;margin-top:4px}
.kb-actions{display:flex;gap:8px;flex-wrap:wrap}
.inp{padding:9px 12px;border-radius:9px;border:1px solid rgba(100,116,139,.3);background:var(--surface);color:var(--text);font-size:.88rem}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 16px;border-radius:9px;font-weight:600;font-size:.88rem;cursor:pointer}
.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
@media(max-width:820px){.cols{grid-template-columns:1fr}}
.col{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:14px;padding:14px;min-height:360px}
.col.over{outline:2px dashed var(--primary)}
.col h2{font-size:.92rem;font-weight:700;display:flex;justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(100,116,139,.16)}
.col h2 span{opacity:.6;font-variant-numeric:tabular-nums}
.list{display:grid;gap:10px;min-height:260px;align-content:start}
.card{background:var(--bg);border:1px solid rgba(100,116,139,.2);border-radius:10px;padding:12px;cursor:grab}
.card-title{font-size:.92rem;font-weight:600;margin-bottom:8px}
.card-meta{display:flex;justify-content:space-between;align-items:center;font-size:.75rem;opacity:.75}
.prio-alta{color:#dc2626;font-weight:700}.prio-normal{color:var(--primary)}.prio-baixa{color:#16a34a}
.card-btns{display:flex;gap:6px}
.mini{border:1px solid rgba(100,116,139,.28);background:transparent;color:var(--text);padding:3px 7px;border-radius:6px;font-size:.72rem;cursor:pointer}`,
    js_code: `(()=>{const key='forja_kanban_v1';
let tasks=({{STORAGE_ENABLED}}?JSON.parse(localStorage.getItem(key)||'null'):null)||[
  {id:1,title:'Planejar estrutura do projeto',col:'todo',prio:'alta'},
  {id:2,title:'Criar layout responsivo',col:'doing',prio:'normal'},
  {id:3,title:'Exportar sprites SVG em Base64',col:'done',prio:'baixa'}
];
let dragId=null;
const save=()=>{if({{STORAGE_ENABLED}})localStorage.setItem(key,JSON.stringify(tasks));render();};
const render=()=>{
  const q=document.getElementById('search').value.toLowerCase();
  ['todo','doing','done'].forEach(col=>{
    const el=document.getElementById('l-'+col);el.innerHTML='';
    const list=tasks.filter(t=>t.col===col&&t.title.toLowerCase().includes(q));
    document.getElementById('c-'+col).textContent=list.length;
    list.forEach(t=>{
      const c=document.createElement('div');c.className='card';c.draggable=true;
      c.ondragstart=()=>dragId=t.id;
      c.innerHTML='<div class="card-title"></div><div class="card-meta"><span class="prio-'+t.prio+'">Prioridade '+t.prio+'</span><div class="card-btns"><button class="mini mv">→</button><button class="mini del">×</button></div></div>';
      c.querySelector('.card-title').textContent=t.title;
      c.querySelector('.mv').onclick=()=>{t.col=t.col==='todo'?'doing':t.col==='doing'?'done':'todo';save();};
      c.querySelector('.del').onclick=()=>{tasks=tasks.filter(x=>x.id!==t.id);save();};
      el.appendChild(c);
    });
  });
};
document.querySelectorAll('.col').forEach(colEl=>{
  colEl.ondragover=e=>{e.preventDefault();colEl.classList.add('over');};
  colEl.ondragleave=()=>colEl.classList.remove('over');
  colEl.ondrop=()=>{colEl.classList.remove('over');const t=tasks.find(x=>x.id===dragId);if(t){t.col=colEl.dataset.col;save();}};
});
document.getElementById('addBtn').onclick=()=>{const inp=document.getElementById('newTitle');if(!inp.value.trim())return;tasks.unshift({id:Date.now(),title:inp.value.trim(),col:'todo',prio:document.getElementById('prio').value});inp.value='';save();};
document.getElementById('newTitle').onkeydown=e=>{if(e.key==='Enter')document.getElementById('addBtn').click();};
document.getElementById('search').oninput=render;
render();})();`,
  },

  {
    blueprint_id: 'pomodoro_timer',
    title: 'Temporizador Pomodoro & Cronômetro',
    category: 'Produtividade',
    keywords: 'pomodoro timer temporizador cronometro relogio foco estudo alarme',
    description: 'Anel de progresso SVG animado, modos Foco/Pausa, cronômetro com voltas e alerta sonoro Web Audio.',
    required_assets: 'coffee_cup',
    html_body: `<main class="tm">
  <h1>{{TITLE}}</h1>
  <div class="tabs">
    <button data-m="25" class="active">Foco 25m</button>
    <button data-m="5">Pausa 5m</button>
    <button data-m="15">Longa 15m</button>
  </div>
  <div class="ring-wrap">
    <svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" class="bg"/><circle cx="110" cy="110" r="96" class="fg" id="ring"/></svg>
    <div class="center"><strong id="clock">25:00</strong><span id="status">Sessões concluídas: 0</span></div>
  </div>
  <div class="actions">
    <button id="start" class="btn">Iniciar</button>
    <button id="pause" class="ghost">Pausar</button>
    <button id="reset" class="ghost">Zerar</button>
  </div>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.tm{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:18px;padding:28px;max-width:420px;width:100%;text-align:center}
h1{font-size:1.3rem;font-weight:700;margin-bottom:16px}
.tabs{display:flex;gap:6px;background:rgba(100,116,139,.1);padding:5px;border-radius:10px;margin-bottom:20px}
.tabs button{flex:1;padding:8px;border:none;border-radius:7px;background:transparent;color:var(--text);font-weight:600;font-size:.84rem;cursor:pointer}
.tabs button.active{background:var(--surface);color:var(--primary);box-shadow:0 2px 6px rgba(0,0,0,.08)}
.ring-wrap{position:relative;width:220px;height:220px;margin:0 auto 22px}
svg{width:100%;height:100%;transform:rotate(-90deg)}
circle{fill:none;stroke-width:10}
circle.bg{stroke:rgba(100,116,139,.16)}
circle.fg{stroke:var(--primary);stroke-linecap:round;transition:stroke-dashoffset .35s linear}
.center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.center strong{font-size:2.9rem;font-weight:700;font-variant-numeric:tabular-nums}
.center span{font-size:.8rem;opacity:.65;margin-top:4px}
.actions{display:flex;gap:10px;justify-content:center}
.btn{background:var(--primary);color:#fff;border:none;padding:10px 22px;border-radius:9px;font-weight:600;cursor:pointer}
.ghost{background:transparent;border:1px solid rgba(100,116,139,.3);color:var(--text);padding:10px 18px;border-radius:9px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{const ring=document.getElementById('ring'),clk=document.getElementById('clock'),st=document.getElementById('status');
const C=2*Math.PI*96;ring.style.strokeDasharray=C;
let total=25*60,left=total,t=null,done=({{STORAGE_ENABLED}}?Number(localStorage.getItem('forja_pomo_done')||0):0);
const chime=()=>{if(!{{SOUND_ENABLED}})return;try{const ac=new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=660;g.gain.value=.08;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.45);}catch{}};
const draw=()=>{const m=Math.floor(left/60),s=left%60;clk.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');ring.style.strokeDashoffset=C*(1-left/total);st.textContent='Sessões concluídas: '+done;};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');clearInterval(t);t=null;total=Number(b.dataset.m)*60;left=total;draw();});
document.getElementById('start').onclick=()=>{if(t)return;t=setInterval(()=>{if(left>0){left--;draw();}else{clearInterval(t);t=null;done++;if({{STORAGE_ENABLED}})localStorage.setItem('forja_pomo_done',done);chime();draw();}},1000);};
document.getElementById('pause').onclick=()=>{clearInterval(t);t=null;};
document.getElementById('reset').onclick=()=>{clearInterval(t);t=null;left=total;draw();};
draw();})();`,
  },

  {
    blueprint_id: 'notes_markdown',
    title: 'Bloco de Notas Markdown',
    category: 'Produtividade',
    keywords: 'nota notas bloco anotacao markdown editor texto diario caderno',
    description: 'Editor de notas com múltiplas páginas salvas localmente, prévia Markdown em tempo real e exportação.',
    required_assets: '',
    html_body: `<main class="notes">
  <aside class="side">
    <div class="side-top"><h1>{{TITLE}}</h1><button id="newBtn" class="btn">+ Nota</button></div>
    <ul id="list" class="list"></ul>
  </aside>
  <section class="editor">
    <div class="ed-top"><input id="titleInp" class="title-inp" placeholder="Título da nota" /><span id="count">0 palavras</span><button id="dlBtn" class="ghost">Baixar .md</button></div>
    <div class="panes">
      <textarea id="area" placeholder="Escreva em Markdown (# Título, **negrito**, - lista)..."></textarea>
      <article id="preview" class="preview"></article>
    </div>
  </section>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh}
.notes{display:grid;grid-template-columns:260px 1fr;min-height:100vh}
@media(max-width:760px){.notes{grid-template-columns:1fr}}
.side{background:var(--surface);border-right:1px solid rgba(100,116,139,.2);padding:16px}
.side-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
h1{font-size:1.05rem;font-weight:700}
.btn{background:var(--primary);color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:600;font-size:.82rem;cursor:pointer}
.ghost{background:transparent;border:1px solid rgba(100,116,139,.28);color:var(--text);padding:6px 12px;border-radius:8px;font-size:.8rem;cursor:pointer}
.list{list-style:none;display:grid;gap:6px}
.list li{padding:9px 10px;border-radius:8px;cursor:pointer;font-size:.88rem;display:flex;justify-content:space-between;align-items:center}
.list li.active{background:rgba(37,99,235,.12);color:var(--primary);font-weight:600}
.list li button{border:none;background:transparent;color:inherit;opacity:.6;cursor:pointer}
.editor{display:flex;flex-direction:column;height:100vh}
.ed-top{display:flex;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid rgba(100,116,139,.2);background:var(--surface)}
.title-inp{flex:1;font-size:1.08rem;font-weight:700;background:transparent;border:none;color:var(--text);outline:none}
#count{font-size:.78rem;opacity:.6;font-variant-numeric:tabular-nums}
.panes{flex:1;display:grid;grid-template-columns:1fr 1fr;min-height:0}
@media(max-width:760px){.panes{grid-template-columns:1fr}}
textarea{padding:18px;background:var(--bg);color:var(--text);border:none;border-right:1px solid rgba(100,116,139,.2);outline:none;resize:none;font-family:ui-monospace,monospace;font-size:.9rem;line-height:1.6}
.preview{padding:18px;overflow-y:auto;line-height:1.65;font-size:.95rem}
.preview h1,.preview h2,.preview h3{margin:12px 0 6px;font-weight:700}
.preview code{background:rgba(100,116,139,.15);padding:2px 5px;border-radius:4px;font-family:ui-monospace,monospace}
.preview ul{margin:8px 0 8px 20px;list-style:disc}`,
    js_code: `(()=>{const key='forja_notes_v1';
let notes=({{STORAGE_ENABLED}}?JSON.parse(localStorage.getItem(key)||'null'):null)||[{id:1,title:'Bem-vindo',body:'# Minhas Notas\\n\\nEscreva em **Markdown** aqui.\\n\\n- Tudo funciona offline\\n- Use \`código\` em destaque\\n- Baixe quando quiser'}];
let activeId=notes[0].id;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const md=s=>esc(s).replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>').replace(/\\*\\*(.*?)\\*\\*/g,'<strong>$1</strong>').replace(/\`(.*?)\`/g,'<code>$1</code>').replace(/^- (.*)$/gm,'<li>$1</li>').replace(/(<li>.*<\\/li>)/gs,'<ul>$1</ul>').replace(/\\n/g,'<br>');
const save=()=>{if({{STORAGE_ENABLED}})localStorage.setItem(key,JSON.stringify(notes));};
const renderList=()=>{const ul=document.getElementById('list');ul.innerHTML='';notes.forEach(n=>{const li=document.createElement('li');li.className=n.id===activeId?'active':'';const sp=document.createElement('span');sp.textContent=n.title||'Sem título';const del=document.createElement('button');del.textContent='×';del.onclick=e=>{e.stopPropagation();if(notes.length===1)return;notes=notes.filter(x=>x.id!==n.id);activeId=notes[0].id;save();loadActive();};li.onclick=()=>{activeId=n.id;loadActive();};li.append(sp,del);ul.appendChild(li);});};
const loadActive=()=>{const n=notes.find(x=>x.id===activeId)||notes[0];document.getElementById('titleInp').value=n.title;document.getElementById('area').value=n.body;updatePreview(n.body);renderList();};
const updatePreview=t=>{document.getElementById('preview').innerHTML=md(t);const wc=t.trim()?t.trim().split(/\\s+/).length:0;document.getElementById('count').textContent=wc+' palavras';};
document.getElementById('area').oninput=e=>{const n=notes.find(x=>x.id===activeId);n.body=e.target.value;updatePreview(n.body);save();};
document.getElementById('titleInp').oninput=e=>{const n=notes.find(x=>x.id===activeId);n.title=e.target.value;renderList();save();};
document.getElementById('newBtn').onclick=()=>{const n={id:Date.now(),title:'Nova nota',body:''};notes.unshift(n);activeId=n.id;save();loadActive();};
document.getElementById('dlBtn').onclick=()=>{const n=notes.find(x=>x.id===activeId);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([n.body],{type:'text/markdown'}));a.download=(n.title||'nota')+'.md';a.click();};
loadActive();})();`,
  },

  {
    blueprint_id: 'finance_dashboard',
    title: 'Painel Financeiro Pessoal',
    category: 'Finanças',
    keywords: 'financeiro financas gastos despesas dinheiro orcamento dashboard painel grafico saldo vendas lucro',
    description: 'Controle completo de entradas e saídas com gráficos SVG em barras, saldo automático, filtro e exportação CSV.',
    required_assets: '',
    html_body: `<main class="fin">
  <header class="fin-top"><div><h1>{{TITLE}}</h1><p>Acompanhe entradas, despesas e saldo mensal offline</p></div><button id="csvBtn" class="ghost">Exportar CSV</button></header>
  <section class="kpis">
    <div class="kpi"><span>Entradas</span><strong id="kIn" class="pos">R$ 0,00</strong></div>
    <div class="kpi"><span>Saídas</span><strong id="kOut" class="neg">R$ 0,00</strong></div>
    <div class="kpi"><span>Saldo Atual</span><strong id="kBal">R$ 0,00</strong></div>
  </section>
  <section class="grid">
    <div class="card">
      <h2>Novo lançamento</h2>
      <form id="txForm" class="form">
        <input id="txDesc" class="inp" required placeholder="Descrição (ex: Salário, Mercado)" />
        <input id="txVal" class="inp" type="number" step="0.01" required placeholder="Valor (R$)" />
        <select id="txType" class="inp"><option value="in">Entrada</option><option value="out">Saída</option></select>
        <select id="txCat" class="inp"><option>Geral</option><option>Alimentação</option><option>Moradia</option><option>Transporte</option><option>Lazer</option><option>Trabalho</option></select>
        <button class="btn" type="submit">Registrar</button>
      </form>
    </div>
    <div class="card">
      <h2>Resumo por categoria (SVG)</h2>
      <svg id="chart" viewBox="0 0 420 190"></svg>
    </div>
  </section>
  <section class="card">
    <div class="tbl-top"><h2>Lançamentos</h2><input id="q" class="inp" placeholder="Filtrar..." /></div>
    <div class="tbl-wrap"><table><thead><tr><th>Descrição</th><th>Categoria</th><th>Tipo</th><th style="text-align:right">Valor</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>
  </section>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;padding:24px}
.fin{max-width:1080px;margin:0 auto;display:grid;gap:18px}
.fin-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
h1{font-size:1.45rem;font-weight:700}.fin-top p{font-size:.86rem;opacity:.65;margin-top:3px}
h2{font-size:1rem;font-weight:700;margin-bottom:12px}
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
@media(max-width:640px){.kpis{grid-template-columns:1fr}}
.kpi,.card{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:14px;padding:18px}
.kpi span{font-size:.82rem;opacity:.65;display:block;margin-bottom:6px}
.kpi strong{font-size:1.5rem;font-variant-numeric:tabular-nums}
.pos{color:#16a34a}.neg{color:#dc2626}
.grid{display:grid;grid-template-columns:340px 1fr;gap:16px}
@media(max-width:820px){.grid{grid-template-columns:1fr}}
.form{display:grid;gap:10px}
.inp{padding:9px 12px;border-radius:9px;border:1px solid rgba(100,116,139,.28);background:var(--bg);color:var(--text);font-size:.9rem}
.btn{background:var(--primary);color:#fff;border:none;padding:10px 16px;border-radius:9px;font-weight:600;cursor:pointer}
.ghost{background:transparent;border:1px solid rgba(100,116,139,.3);color:var(--text);padding:8px 14px;border-radius:9px;font-size:.85rem;cursor:pointer}
svg{width:100%;height:auto;display:block}
.tbl-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}
.tbl-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:.9rem;font-variant-numeric:tabular-nums}
th,td{padding:10px;border-bottom:1px solid rgba(100,116,139,.18);text-align:left}
.del{border:none;background:transparent;color:#dc2626;cursor:pointer;font-size:1rem}`,
    js_code: `(()=>{const key='forja_fin_v1';
let txs=({{STORAGE_ENABLED}}?JSON.parse(localStorage.getItem(key)||'null'):null)||[
  {id:1,desc:'Salário mensal',val:4500,type:'in',cat:'Trabalho'},
  {id:2,desc:'Aluguel',val:1450,type:'out',cat:'Moradia'},
  {id:3,desc:'Supermercado',val:620,type:'out',cat:'Alimentação'},
  {id:4,desc:'Transporte',val:210,type:'out',cat:'Transporte'}
];
const brl=v=>'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const save=()=>{if({{STORAGE_ENABLED}})localStorage.setItem(key,JSON.stringify(txs));render();};
const render=()=>{
  const q=document.getElementById('q').value.toLowerCase();
  const sumIn=txs.filter(t=>t.type==='in').reduce((a,b)=>a+b.val,0);
  const sumOut=txs.filter(t=>t.type==='out').reduce((a,b)=>a+b.val,0);
  document.getElementById('kIn').textContent=brl(sumIn);
  document.getElementById('kOut').textContent=brl(sumOut);
  const bal=sumIn-sumOut;const kb=document.getElementById('kBal');kb.textContent=brl(bal);kb.className=bal>=0?'pos':'neg';
  const tb=document.getElementById('rows');tb.innerHTML='';
  txs.filter(t=>t.desc.toLowerCase().includes(q)||t.cat.toLowerCase().includes(q)).forEach(t=>{
    const tr=document.createElement('tr');
    tr.innerHTML='<td></td><td></td><td></td><td style="text-align:right"></td><td><button class="del">×</button></td>';
    tr.children[0].textContent=t.desc;tr.children[1].textContent=t.cat;
    tr.children[2].textContent=t.type==='in'?'Entrada':'Saída';
    tr.children[3].textContent=(t.type==='in'?'+ ':'- ')+brl(t.val);tr.children[3].className=t.type==='in'?'pos':'neg';
    tr.querySelector('.del').onclick=()=>{txs=txs.filter(x=>x.id!==t.id);save();};
    tb.appendChild(tr);
  });
  const cats={};txs.filter(t=>t.type==='out').forEach(t=>cats[t.cat]=(cats[t.cat]||0)+t.val);
  const entries=Object.entries(cats);const max=Math.max(1,...entries.map(e=>e[1]));
  const ch=document.getElementById('chart');
  ch.innerHTML=entries.length?entries.map(([k,v],i)=>{const y=18+i*32,w=Math.max(8,(v/max)*240);return '<text x="4" y="'+(y+14)+'" font-size="11" fill="currentColor" opacity=".75">'+k+'</text><rect x="98" y="'+y+'" width="'+w+'" height="20" rx="5" fill="var(--primary)" opacity="'+(0.65+(i%2)*0.3)+'"/><text x="'+(106+w)+'" y="'+(y+14)+'" font-size="11" fill="currentColor">'+brl(v)+'</text>';}).join(''):'<text x="210" y="95" text-anchor="middle" font-size="12" fill="currentColor" opacity=".5">Sem despesas registradas</text>';
};
document.getElementById('txForm').onsubmit=e=>{e.preventDefault();txs.unshift({id:Date.now(),desc:document.getElementById('txDesc').value.trim(),val:Math.abs(Number(document.getElementById('txVal').value)),type:document.getElementById('txType').value,cat:document.getElementById('txCat').value});e.target.reset();save();};
document.getElementById('q').oninput=render;
document.getElementById('csvBtn').onclick=()=>{const csv=['Descricao,Categoria,Tipo,Valor',...txs.map(t=>'"'+t.desc+'",'+t.cat+','+t.type+','+t.val)].join('\\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='financas.csv';a.click();};
render();})();`,
  },

  {
    blueprint_id: 'paint_studio',
    title: 'Estúdio de Desenho (Paint)',
    category: 'Criativo',
    keywords: 'paint desenho desenhar pintar pincel lousa canvas arte rabisco',
    description: 'Lousa criativa com pincel, borracha, linha, retângulo, círculo, paleta de cores, desfazer e download PNG.',
    required_assets: '',
    html_body: `<main class="pt">
  <header class="bar">
    <h1>{{TITLE}}</h1>
    <div class="tools">
      <button data-t="brush" class="active">Pincel</button>
      <button data-t="line">Linha</button>
      <button data-t="rect">Retângulo</button>
      <button data-t="circle">Círculo</button>
      <button data-t="eraser">Borracha</button>
      <input type="color" id="col" value="#2563eb" title="Cor" />
      <input type="range" id="sz" min="2" max="32" value="6" title="Espessura" />
      <button id="undo">Desfazer</button>
      <button id="clear">Limpar</button>
      <button id="save" class="pri">Baixar PNG</button>
    </div>
  </header>
  <canvas id="c" width="900" height="500"></canvas>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:18px}
.pt{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:16px;max-width:940px;width:100%}
.bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}
h1{font-size:1.15rem;font-weight:700}
.tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
button{padding:7px 11px;border-radius:8px;border:1px solid rgba(100,116,139,.28);background:transparent;color:var(--text);font-size:.82rem;font-weight:600;cursor:pointer}
button.active,button.pri{background:var(--primary);color:#fff;border-color:var(--primary)}
canvas{width:100%;height:auto;background:#ffffff;border-radius:12px;border:1px solid rgba(100,116,139,.28);display:block;touch-action:none;cursor:crosshair}`,
    js_code: `(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),col=document.getElementById('col'),sz=document.getElementById('sz');
x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
let tool='brush',drawing=false,sx=0,sy=0,snap=null,hist=[];
const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*(c.width/r.width),y:(e.clientY-r.top)*(c.height/r.height)};};
const pushHist=()=>{hist.push(x.getImageData(0,0,c.width,c.height));if(hist.length>20)hist.shift();};
c.addEventListener('pointerdown',e=>{pushHist();drawing=true;const p=pos(e);sx=p.x;sy=p.y;snap=x.getImageData(0,0,c.width,c.height);x.beginPath();x.moveTo(sx,sy);});
c.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e);x.lineCap='round';x.lineJoin='round';x.lineWidth=Number(sz.value);x.strokeStyle=tool==='eraser'?'#ffffff':col.value;
if(tool==='brush'||tool==='eraser'){x.lineTo(p.x,p.y);x.stroke();}
else{x.putImageData(snap,0,0);x.beginPath();if(tool==='line'){x.moveTo(sx,sy);x.lineTo(p.x,p.y);}else if(tool==='rect'){x.rect(sx,sy,p.x-sx,p.y-sy);}else if(tool==='circle'){const r=Math.hypot(p.x-sx,p.y-sy);x.arc(sx,sy,r,0,Math.PI*2);}x.stroke();}});
window.addEventListener('pointerup',()=>drawing=false);
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-t]').forEach(o=>o.classList.remove('active'));b.classList.add('active');tool=b.dataset.t;});
document.getElementById('undo').onclick=()=>{if(hist.length)x.putImageData(hist.pop(),0,0);};
document.getElementById('clear').onclick=()=>{pushHist();x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);};
document.getElementById('save').onclick=()=>{const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='desenho.png';a.click();};})();`,
  },

  {
    blueprint_id: 'piano_synth',
    title: 'Piano & Sintetizador Web',
    category: 'Áudio',
    keywords: 'piano teclado musica sintetizador synth som melodia tocar notas',
    description: 'Piano interativo usando Web Audio API com escolha de onda, teclado do computador (A-L) e gravador de melodias.',
    required_assets: '',
    html_body: `<main class="pn">
  <header class="top">
    <div><h1>{{TITLE}}</h1><p>Clique nas teclas ou use A, S, D, F, G, H, J, K no teclado</p></div>
    <div class="ctrls">
      <select id="wave" class="sel"><option value="triangle">Suave (Triângulo)</option><option value="sine">Pura (Seno)</option><option value="square">Retrô (Quadrada)</option><option value="sawtooth">Brilhante (Serra)</option></select>
      <button id="rec" class="btn">Gravar</button>
      <button id="play" class="ghost">Tocar</button>
    </div>
  </header>
  <div id="keys" class="keys"></div>
  <p id="info" class="info">Pronto para tocar.</p>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.pn{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:22px;max-width:780px;width:100%}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}
h1{font-size:1.25rem;font-weight:700}.top p{font-size:.82rem;opacity:.65;margin-top:3px}
.ctrls{display:flex;gap:8px;flex-wrap:wrap}
.sel{padding:8px 10px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:var(--bg);color:var(--text)}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer}
.ghost{background:transparent;border:1px solid rgba(100,116,139,.3);color:var(--text);padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer}
.keys{display:flex;position:relative;height:210px;gap:4px;user-select:none}
.k{flex:1;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;border-radius:0 0 10px 10px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:12px;font-size:.78rem;font-weight:600;cursor:pointer}
.k.on{background:var(--primary);color:#fff}
.k small{opacity:.55;font-size:.68rem;margin-top:2px}
.info{margin-top:12px;font-size:.84rem;opacity:.75;text-align:center}`,
    js_code: `(()=>{const notes=[['Dó','KeyA','A',261.63],['Ré','KeyS','S',293.66],['Mi','KeyD','D',329.63],['Fá','KeyF','F',349.23],['Sol','KeyG','G',392.00],['Lá','KeyH','H',440.00],['Si','KeyJ','J',493.88],['Dó+','KeyK','K',523.25],['Ré+','KeyL','L',587.33]];
const wrap=document.getElementById('keys'),info=document.getElementById('info'),wave=document.getElementById('wave');
let ac=null,recording=false,recStart=0,seq=[];
const playNote=(n,el,record=true)=>{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=wave.value;o.frequency.value=n[3];g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.55);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.56);
if(el){el.classList.add('on');setTimeout(()=>el.classList.remove('on'),180);}
info.textContent='Nota: '+n[0]+' ('+Math.round(n[3])+' Hz)';
if(recording&&record)seq.push({t:Date.now()-recStart,n});};
const els={};notes.forEach(n=>{const b=document.createElement('button');b.className='k';b.innerHTML='<span>'+n[0]+'</span><small>'+n[2]+'</small>';b.onpointerdown=()=>playNote(n,b);wrap.appendChild(b);els[n[1]]={n,b};});
window.addEventListener('keydown',e=>{if(e.repeat)return;const hit=els[e.code];if(hit)playNote(hit.n,hit.b);});
document.getElementById('rec').onclick=e=>{recording=!recording;if(recording){seq=[];recStart=Date.now();e.target.textContent='Parar gravação';info.textContent='Gravando melodia...';}else{e.target.textContent='Gravar';info.textContent=seq.length+' notas gravadas!';}};
document.getElementById('play').onclick=()=>{if(!seq.length){info.textContent='Grave uma melodia primeiro.';return;}seq.forEach(ev=>setTimeout(()=>playNote(ev.n,els[ev.n[1]].b,false),ev.t));};})();`,
  },

  {
    blueprint_id: 'quiz_brasil',
    title: 'Quiz Interativo',
    category: 'Educação',
    keywords: 'quiz perguntas respostas trivia prova teste conhecimentos escola',
    description: 'Jogo de perguntas e respostas com temporizador, explicação instantânea e relatório final de acertos.',
    required_assets: 'trophy_cup',
    html_body: `<main class="qz"><header class="top"><h1>{{TITLE}}</h1><span id="prog">1 / 6</span></header><div class="bar"><div id="fill"></div></div><h2 id="q"></h2><div id="opts" class="opts"></div><p id="exp" class="exp"></p><button id="next" class="btn hidden">Próxima</button></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.qz{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:26px;max-width:560px;width:100%}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}h1{font-size:1.15rem;font-weight:700}#prog{font-size:.86rem;opacity:.65;font-variant-numeric:tabular-nums}
.bar{height:7px;background:rgba(100,116,139,.18);border-radius:99px;overflow:hidden;margin-bottom:20px}#fill{height:100%;background:var(--primary);width:0%;transition:width .3s}
h2{font-size:1.2rem;line-height:1.4;margin-bottom:16px}
.opts{display:grid;gap:10px}.opts button{text-align:left;padding:12px 14px;border-radius:10px;border:1px solid rgba(100,116,139,.28);background:var(--bg);color:var(--text);font-size:.94rem;cursor:pointer}
.opts button.ok{background:#16a34a;color:#fff;border-color:#16a34a}.opts button.no{background:#dc2626;color:#fff;border-color:#dc2626}
.exp{margin-top:14px;font-size:.88rem;opacity:.85;min-height:22px}
.btn{margin-top:12px;background:var(--primary);color:#fff;border:none;padding:10px 20px;border-radius:9px;font-weight:600;cursor:pointer}.hidden{display:none}
.trophy{width:76px;height:76px;margin:0 auto 12px;display:block}`,
    js_code: `(()=>{const data=[
{q:'Qual linguagem estrutura o conteúdo de uma página web?',o:['CSS','HTML','SQL','JSON'],a:1,e:'HTML define a estrutura semântica e os elementos da página.'},
{q:'Qual tag permite embutir um gráfico vetorial diretamente no HTML?',o:['<svg>','<mp3>','<zip>','<csv>'],a:0,e:'SVG descreve gráficos vetoriais com código XML leve e nítido.'},
{q:'Qual recurso do navegador guarda dados localmente sem precisar de servidor?',o:['localStorage','SMTP','FTP','SSH'],a:0,e:'localStorage armazena pares chave/valor no próprio dispositivo.'},
{q:'Qual é a capital do Brasil?',o:['São Paulo','Rio de Janeiro','Brasília','Salvador'],a:2,e:'Brasília foi inaugurada em 1960 como a capital federal.'},
{q:'O formato Base64 em data:image/svg+xml;base64,... serve para quê?',o:['Hospedar vídeo 4K','Embutir uma imagem diretamente em texto','Comprimir bancos SQL','Criar fontes 3D'],a:1,e:'Data URIs em Base64 permitem carregar imagens sem arquivo externo.'},
{q:'Qual propriedade CSS cria layouts em grade com linhas e colunas?',o:['display: grid','font-style','text-align','opacity'],a:0,e:'CSS Grid organiza elementos facilmente em duas dimensões.'}
];
let idx=0,score=0,answered=false;
const qEl=document.getElementById('q'),oEl=document.getElementById('opts'),exp=document.getElementById('exp'),next=document.getElementById('next');
const render=()=>{
  if(idx>=data.length){document.getElementById('fill').style.width='100%';qEl.innerHTML='<img src="{{ASSET_trophy_cup}}" class="trophy" alt="Troféu">Resultado: '+score+' de '+data.length;qEl.style.textAlign='center';oEl.innerHTML='';exp.textContent='';next.textContent='Jogar novamente';next.classList.remove('hidden');next.onclick=()=>{idx=0;score=0;qEl.style.textAlign='left';render();};return;}
  answered=false;const it=data[idx];document.getElementById('prog').textContent=(idx+1)+' / '+data.length;document.getElementById('fill').style.width=(idx/data.length*100)+'%';qEl.textContent=it.q;exp.textContent='';next.classList.add('hidden');next.textContent='Próxima';oEl.innerHTML='';
  it.o.forEach((txt,i)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=()=>{if(answered)return;answered=true;if(i===it.a){b.classList.add('ok');score++;}else{b.classList.add('no');oEl.children[it.a].classList.add('ok');}exp.textContent=it.e;next.classList.remove('hidden');};oEl.appendChild(b);});
  next.onclick=()=>{idx++;render();};
};render();})();`,
  },

  {
    blueprint_id: 'landing_page',
    title: 'Página de Apresentação',
    category: 'Sites',
    keywords: 'site landing page pagina empresa negocio portfolio curriculo loja',
    description: 'Site responsivo completo com hero, banner vetorial SVG embutido, recursos, preços mensal/anual, FAQ e formulário.',
    required_assets: 'hero_studio',
    html_body: `<header class="nav"><a class="brand" href="#">{{TITLE}}</a><nav><a href="#recursos">Recursos</a><a href="#planos">Planos</a><a href="#faq">Dúvidas</a></nav><a href="#contato" class="btn">Começar</a></header>
<section class="hero"><div><h1>Construa produtos digitais mais rápido e com qualidade</h1><p>Uma página completa, rápida e 100% independente com gráficos vetoriais SVG embutidos diretamente no código.</p><div class="hero-cta"><a href="#contato" class="btn">Solicitar proposta</a><a href="#recursos" class="ghost">Ver recursos</a></div></div><img src="{{ASSET_hero_studio}}" alt="Painel do produto" /></section>
<section id="recursos" class="sec"><h2>Principais recursos</h2><div class="cards"><article><h3>Desempenho imediato</h3><p>Sem dependências externas ou arquivos pesados para carregar.</p></article><article><h3>Design adaptável</h3><p>Organização limpa que funciona bem no computador e no celular.</p></article><article><h3>Código aberto e editável</h3><p>HTML semântico, CSS organizado e JavaScript puro.</p></article></div></section>
<section id="planos" class="sec"><div class="plan-hdr"><h2>Planos transparentes</h2><div class="seg"><button id="mBtn" class="on">Mensal</button><button id="yBtn">Anual (-20%)</button></div></div><div class="cards"><article><h3>Essencial</h3><strong class="price" data-m="R$ 49" data-y="R$ 39">R$ 49</strong><p>Ideal para projetos pessoais e páginas rápidas.</p></article><article><h3>Profissional</h3><strong class="price" data-m="R$ 129" data-y="R$ 103">R$ 129</strong><p>Recursos avançados para equipes em crescimento.</p></article><article><h3>Empresarial</h3><strong class="price" data-m="Sob consulta" data-y="Sob consulta">Sob consulta</strong><p>Atendimento dedicado e personalização completa.</p></article></div></section>
<section id="faq" class="sec"><h2>Perguntas frequentes</h2><details><summary>Funciona offline?</summary><p>Sim, todo o layout e a ilustração SVG ficam dentro do próprio código.</p></details><details><summary>Posso separar CSS e JS?</summary><p>Sim, basta alternar para arquivos separados na barra do estúdio.</p></details></section>
<section id="contato" class="sec"><h2>Entre em contato</h2><form id="cForm" class="form"><input required placeholder="Seu nome" /><input type="email" required placeholder="seu@email.com" /><textarea rows="3" placeholder="Conte sobre seu projeto"></textarea><button class="btn" type="submit">Enviar mensagem</button><p id="cMsg" class="ok"></p></form></section>
<footer class="ft">© 2026 {{TITLE}} · Feito localmente sem APIs externas.</footer>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);line-height:1.55}
a{color:inherit;text-decoration:none}
.nav{max-width:1140px;margin:0 auto;padding:18px 24px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.brand{font-weight:700;font-size:1.15rem}
.nav nav{display:flex;gap:22px;font-size:.9rem;opacity:.8}.nav nav a:hover{opacity:1}
@media(max-width:640px){.nav nav{display:none}}
.btn{background:var(--primary);color:#fff;padding:10px 20px;border-radius:9px;font-weight:600;font-size:.9rem;border:none;cursor:pointer;display:inline-block}
.ghost{border:1px solid rgba(100,116,139,.3);padding:10px 20px;border-radius:9px;font-weight:600;font-size:.9rem;display:inline-block}
.hero{max-width:1140px;margin:28px auto 52px;padding:0 24px;display:grid;grid-template-columns:1.1fr 1fr;gap:40px;align-items:center}
@media(max-width:860px){.hero{grid-template-columns:1fr}}
.hero h1{font-size:clamp(2rem,4vw,3rem);line-height:1.12;letter-spacing:-.025em;margin-bottom:14px}
.hero p{font-size:1.05rem;opacity:.75;margin-bottom:22px;max-width:520px}
.hero-cta{display:flex;gap:12px;flex-wrap:wrap}
.hero img{width:100%;height:auto;border-radius:16px;border:1px solid rgba(100,116,139,.2)}
.sec{max-width:1140px;margin:0 auto 56px;padding:0 24px}
h2{font-size:1.6rem;font-weight:700;margin-bottom:20px;letter-spacing:-.02em}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
@media(max-width:780px){.cards{grid-template-columns:1fr}}
.cards article{background:var(--surface);border:1px solid rgba(100,116,139,.2);border-radius:14px;padding:22px}
.cards h3{font-size:1.05rem;margin-bottom:8px}.cards p{font-size:.9rem;opacity:.75}
.plan-hdr{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px}.plan-hdr h2{margin:0}
.seg{display:flex;gap:4px;background:rgba(100,116,139,.12);padding:4px;border-radius:9px}
.seg button{border:none;background:transparent;color:var(--text);padding:7px 14px;border-radius:6px;font-size:.82rem;font-weight:600;cursor:pointer}
.seg button.on{background:var(--surface);color:var(--primary)}
.price{display:block;font-size:1.75rem;color:var(--primary);margin:8px 0}
details{border-bottom:1px solid rgba(100,116,139,.2);padding:14px 0}summary{font-weight:600;cursor:pointer}details p{margin-top:6px;opacity:.78;font-size:.92rem}
.form{display:grid;gap:12px;max-width:520px}.form input,.form textarea{padding:11px 14px;border-radius:9px;border:1px solid rgba(100,116,139,.28);background:var(--surface);color:var(--text);font-family:inherit}
.ok{color:#16a34a;font-weight:600;font-size:.9rem}
.ft{border-top:1px solid rgba(100,116,139,.18);padding:24px;text-align:center;font-size:.84rem;opacity:.65}`,
    js_code: `(()=>{const m=document.getElementById('mBtn'),y=document.getElementById('yBtn');
const set=k=>{m.classList.toggle('on',k==='m');y.classList.toggle('on',k==='y');document.querySelectorAll('.price').forEach(p=>p.textContent=p.dataset[k]);};
m.onclick=()=>set('m');y.onclick=()=>set('y');
document.getElementById('cForm').onsubmit=e=>{e.preventDefault();document.getElementById('cMsg').textContent='Mensagem registrada com sucesso!';e.target.reset();};})();`,
  },

  {
    blueprint_id: 'unit_converter',
    title: 'Conversor Universal & Senhas',
    category: 'Ferramentas',
    keywords: 'conversor converter unidades moeda temperatura imc senha password sorteador',
    description: 'Pacote de utilitários offline: conversor de temperatura/distância/peso, calculadora de IMC e gerador criptográfico de senhas.',
    required_assets: '',
    html_body: `<main class="ut">
  <h1>{{TITLE}}</h1>
  <div class="grid">
    <section class="card">
      <h2>Temperatura</h2>
      <div class="row"><label>Celsius (°C)<input id="tC" type="number" value="25" /></label><label>Fahrenheit (°F)<input id="tF" type="number" value="77" /></label><label>Kelvin (K)<input id="tK" type="number" value="298.15" /></label></div>
    </section>
    <section class="card">
      <h2>Distância</h2>
      <div class="row"><label>Metros (m)<input id="dM" type="number" value="1000" /></label><label>Quilômetros (km)<input id="dKm" type="number" value="1" /></label><label>Milhas (mi)<input id="dMi" type="number" value="0.621" /></label></div>
    </section>
    <section class="card">
      <h2>Calculadora de IMC</h2>
      <div class="row"><label>Peso (kg)<input id="wKg" type="number" value="70" /></label><label>Altura (m)<input id="hM" type="number" step="0.01" value="1.75" /></label></div>
      <p id="imcOut" class="res"></p>
    </section>
    <section class="card">
      <h2>Gerador de Senhas</h2>
      <div class="pw-box"><code id="pw"></code><button id="pwCp" class="ghost">Copiar</button></div>
      <div class="pw-ctrl"><label>Tamanho: <span id="pwLenLbl">16</span><input id="pwLen" type="range" min="8" max="32" value="16" /></label><button id="pwGen" class="btn">Gerar</button></div>
    </section>
  </div>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;padding:24px}
.ut{max-width:920px;margin:0 auto}h1{font-size:1.5rem;font-weight:700;margin-bottom:18px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}@media(max-width:720px){.grid{grid-template-columns:1fr}}
.card{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:14px;padding:20px}
h2{font-size:1rem;font-weight:700;margin-bottom:12px}
.row{display:grid;gap:10px}label{display:grid;gap:4px;font-size:.82rem;opacity:.85}
input[type=number]{padding:9px 12px;border-radius:8px;border:1px solid rgba(100,116,139,.28);background:var(--bg);color:var(--text);font-size:.95rem;font-variant-numeric:tabular-nums}
.res{margin-top:12px;font-weight:700;color:var(--primary)}
.pw-box{display:flex;gap:8px;align-items:center;background:var(--bg);padding:10px 12px;border-radius:9px;border:1px solid rgba(100,116,139,.25);margin-bottom:12px}
.pw-box code{flex:1;font-family:ui-monospace,monospace;font-size:.92rem;word-break:break-all}
.pw-ctrl{display:flex;justify-content:space-between;align-items:center;gap:12px}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:600;cursor:pointer}
.ghost{background:transparent;border:1px solid rgba(100,116,139,.3);color:var(--text);padding:6px 12px;border-radius:7px;font-size:.8rem;cursor:pointer}`,
    js_code: `(()=>{const tC=document.getElementById('tC'),tF=document.getElementById('tF'),tK=document.getElementById('tK');
tC.oninput=()=>{const c=Number(tC.value);tF.value=(c*9/5+32).toFixed(2);tK.value=(c+273.15).toFixed(2);};
tF.oninput=()=>{const f=Number(tF.value),c=(f-32)*5/9;tC.value=c.toFixed(2);tK.value=(c+273.15).toFixed(2);};
tK.oninput=()=>{const k=Number(tK.value),c=k-273.15;tC.value=c.toFixed(2);tF.value=(c*9/5+32).toFixed(2);};
const dM=document.getElementById('dM'),dKm=document.getElementById('dKm'),dMi=document.getElementById('dMi');
dM.oninput=()=>{const m=Number(dM.value);dKm.value=(m/1000).toFixed(3);dMi.value=(m/1609.344).toFixed(3);};
dKm.oninput=()=>{const km=Number(dKm.value);dM.value=(km*1000).toFixed(1);dMi.value=(km*0.621371).toFixed(3);};
dMi.oninput=()=>{const mi=Number(dMi.value);dM.value=(mi*1609.344).toFixed(1);dKm.value=(mi*1.609344).toFixed(3);};
const imc=()=>{const w=Number(document.getElementById('wKg').value),h=Number(document.getElementById('hM').value);if(!h)return;const v=w/(h*h);const cl=v<18.5?'Abaixo do peso':v<25?'Peso adequado':v<30?'Sobrepeso':'Obesidade';document.getElementById('imcOut').textContent='IMC: '+v.toFixed(1)+' · '+cl;};
document.getElementById('wKg').oninput=imc;document.getElementById('hM').oninput=imc;imc();
const genPw=()=>{const len=Number(document.getElementById('pwLen').value);document.getElementById('pwLenLbl').textContent=len;const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';const arr=new Uint32Array(len);crypto.getRandomValues(arr);document.getElementById('pw').textContent=Array.from(arr,v=>chars[v%chars.length]).join('');};
document.getElementById('pwLen').oninput=genPw;document.getElementById('pwGen').onclick=genPw;
document.getElementById('pwCp').onclick=()=>{navigator.clipboard?.writeText(document.getElementById('pw').textContent);};genPw();})();`,
  },

  {
    blueprint_id: 'pixel_composer',
    title: 'Editor Pixel Art & Gerador SVG/Base64',
    category: 'Criativo',
    keywords: 'pixel pixelart sprite svg base64 datauri imagem icone png vetor matriz',
    description: 'Desenhe sprites 16×16 e veja na hora o código <svg> e a string data:image/svg+xml;base64,... pronta para colar no HTML.',
    required_assets: '',
    html_body: `<main class="px">
  <header class="top">
    <div><h1>{{TITLE}}</h1><p>Desenhe pixels para gerar código SVG puro e Base64 (sem arquivo .png externo)</p></div>
    <div class="ctrls">
      <input type="color" id="col" value="#334155" />
      <button id="presetDino" class="ghost">Carregar Dino</button>
      <button id="clear" class="ghost">Limpar</button>
    </div>
  </header>
  <section class="layout">
    <div id="grid" class="grid"></div>
    <div class="out">
      <div class="preview-box"><img id="prevImg" alt="Prévia SVG Base64" /><span>Prévia em &lt;img src="data:image/svg+xml;base64,..."&gt;</span></div>
      <label>Código SVG embutido<textarea id="svgOut" readonly></textarea></label>
      <label>Código Data URI Base64 (números, letras e pontos)<textarea id="b64Out" readonly></textarea></label>
    </div>
  </section>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;padding:24px}
.px{max-width:1020px;margin:0 auto}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}
h1{font-size:1.35rem;font-weight:700}.top p{font-size:.84rem;opacity:.68;margin-top:3px}
.ctrls{display:flex;gap:8px;align-items:center}
.ghost{background:var(--surface);border:1px solid rgba(100,116,139,.3);color:var(--text);padding:8px 14px;border-radius:8px;font-weight:600;font-size:.84rem;cursor:pointer}
.layout{display:grid;grid-template-columns:416px 1fr;gap:20px;align-items:start}
@media(max-width:860px){.layout{grid-template-columns:1fr}}
.grid{display:grid;grid-template-columns:repeat(16,1fr);background:var(--surface);border:1px solid rgba(100,116,139,.3);border-radius:12px;overflow:hidden;user-select:none;touch-action:none}
.cell{aspect-ratio:1;border-right:1px solid rgba(100,116,139,.12);border-bottom:1px solid rgba(100,116,139,.12);cursor:crosshair}
.out{display:grid;gap:14px}
.preview-box{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:12px;padding:16px;display:flex;align-items:center;gap:16px}
.preview-box img{width:64px;height:64px;image-rendering:pixelated;background:rgba(100,116,139,.08);border-radius:8px;padding:4px}
.preview-box span{font-size:.82rem;opacity:.75}
label{display:grid;gap:6px;font-size:.84rem;font-weight:600}
textarea{min-height:118px;padding:10px;border-radius:10px;border:1px solid rgba(100,116,139,.28);background:var(--surface);color:var(--text);font-family:ui-monospace,monospace;font-size:.76rem;resize:vertical}`,
    js_code: `(()=>{const N=16,grid=document.getElementById('grid'),col=document.getElementById('col');
let data=Array(N*N).fill(''),down=false;
const dinoPreset=['........########','.......##.######','.......#########','.......####.....','.......#######..','.......####.....','#......#####....','#.....######....','##...#######.###','###.########..#.','.##########.....','..#########.....','...#######......','...###..##......','...##...##......','...###..###.....'];
const compile=()=>{
  let rects='';
  for(let y=0;y<N;y++){for(let x=0;x<N;x++){const c=data[y*N+x];if(c)rects+='<rect x="'+(x*4)+'" y="'+(y*4)+'" width="4" height="4" fill="'+c+'"/>';}}
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" shape-rendering="crispEdges">'+rects+'</svg>';
  const b64='data:image/svg+xml;base64,'+btoa(svg);
  document.getElementById('svgOut').value=svg;
  document.getElementById('b64Out').value=b64;
  document.getElementById('prevImg').src=b64;
};
const paint=(i,el,erase)=>{data[i]=erase?'':col.value;el.style.background=data[i]||'transparent';compile();};
const build=()=>{grid.innerHTML='';data.forEach((v,i)=>{const d=document.createElement('div');d.className='cell';d.style.background=v||'transparent';d.onpointerdown=e=>{e.preventDefault();down=true;paint(i,d,e.button===2||v===col.value);};d.onpointerenter=e=>{if(down)paint(i,d,e.buttons===2);};grid.appendChild(d);});compile();};
window.addEventListener('pointerup',()=>down=false);
document.getElementById('presetDino').onclick=()=>{data=Array(N*N).fill('');dinoPreset.forEach((row,y)=>{[...row].forEach((ch,x)=>{if(ch==='#')data[y*N+x]='#334155';});});build();};
document.getElementById('clear').onclick=()=>{data=Array(N*N).fill('');build();};
document.getElementById('presetDino').click();})();`,
  },
];
