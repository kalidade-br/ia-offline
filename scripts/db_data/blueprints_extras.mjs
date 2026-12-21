// Blueprints adicionais de aplicações HTML/CSS/JS para o banco local (.db),
// cobrindo desde o clássico "Hello World" até loja virtual, cardápio, 2048,
// campo minado, forca, login, currículo, sorteador, hábitos e bateria eletrônica.

export const EXTRA_BLUEPRINTS = [
  {
    blueprint_id: 'hello_world',
    title: 'Hello World (Olá, Mundo!)',
    category: 'Básico',
    keywords: 'hello world word ola oi mundo primeiro html simples basico exemplo teste',
    description: 'Página HTML clássica "Hello World!" limpa, responsiva e interativa com troca de idioma, contador de saudações e botão de tema.',
    required_assets: '',
    html_body: `<main class="hw-wrap">
  <section class="hw-card">
    <h1 id="hwTitle">Hello, World!</h1>
    <p id="hwSub" class="hw-sub">Sua primeira página HTML gerada localmente pelo banco .db.</p>
    <div class="hw-actions">
      <button id="hwGreet" class="hw-btn">Mudar idioma</button>
      <button id="hwTheme" class="hw-ghost">Alternar cor</button>
    </div>
    <p id="hwCount" class="hw-meta">Saudações exibidas: 1</p>
  </section>
</main>`,
    css_code: `body {
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  transition: background 0.25s, color 0.25s;
}
.hw-wrap { width: 100%; max-width: 520px; }
.hw-card {
  background: var(--surface);
  border: 1px solid rgba(100,116,139,0.22);
  border-radius: 18px;
  padding: 40px 32px;
  text-align: center;
  box-shadow: 0 12px 32px rgba(15,23,42,0.06);
}
h1 {
  font-size: clamp(2.1rem, 5vw, 3rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--primary);
}
.hw-sub { margin-top: 12px; font-size: 1rem; opacity: 0.72; line-height: 1.5; }
.hw-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 26px; }
.hw-btn {
  background: var(--primary); color: #fff; border: none;
  padding: 10px 20px; border-radius: 10px; font-weight: 600; font-size: 0.92rem; cursor: pointer;
}
.hw-ghost {
  background: transparent; color: var(--text); border: 1px solid rgba(100,116,139,0.3);
  padding: 10px 20px; border-radius: 10px; font-weight: 600; font-size: 0.92rem; cursor: pointer;
}
.hw-meta { margin-top: 22px; font-size: 0.82rem; opacity: 0.58; font-variant-numeric: tabular-nums; }`,
    js_code: `(function () {
  "use strict";
  const greetings = [
    ['Hello, World!', 'Sua primeira página HTML gerada localmente pelo banco .db.'],
    ['Olá, Mundo!', 'Tudo funcionando em HTML, CSS e JavaScript puro.'],
    ['¡Hola, Mundo!', 'Pronto para editar ou baixar no formato que você preferir.'],
    ['Bonjour, le Monde!', 'Código simples, leve e 100% offline.'],
    ['Ciao, Mondo!', 'Use o editor para personalizar textos, cores e botões.'],
    ['こんにちは、世界！', 'Exemplo multilíngue clássico de programação.']
  ];
  const palettes = ['#2563eb', '#059669', '#ea580c', '#4f46e5', '#0284c7', '#be185d'];
  let idx = 0, pIdx = 0;
  const t = document.getElementById('hwTitle');
  const s = document.getElementById('hwSub');
  const c = document.getElementById('hwCount');
  document.getElementById('hwGreet').onclick = () => {
    idx = (idx + 1) % greetings.length;
    t.textContent = greetings[idx][0];
    s.textContent = greetings[idx][1];
    c.textContent = 'Saudações exibidas: ' + (idx + 1);
  };
  document.getElementById('hwTheme').onclick = () => {
    pIdx = (pIdx + 1) % palettes.length;
    document.documentElement.style.setProperty('--primary', palettes[pIdx]);
  };
})();`,
  },

  {
    blueprint_id: 'click_counter',
    title: 'Contador de Cliques',
    category: 'Básico',
    keywords: 'contador clique cliques contar botao numero somar diminuir zerar',
    description: 'Contador simples e responsivo com botões +1, -1, +10, zerar, meta opcional e salvamento local.',
    required_assets: '',
    html_body: `<main class="cc"><section class="card"><h1>{{TITLE}}</h1><div id="val" class="val">0</div><div class="row"><button id="dec" class="ghost">−1</button><button id="inc" class="btn">+1</button><button id="inc10" class="ghost">+10</button></div><div class="row"><button id="rst" class="link">Zerar contador</button></div></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.cc{width:100%;max-width:380px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:18px;padding:34px 26px;text-align:center}
h1{font-size:1.15rem;font-weight:700;opacity:.8}.val{font-size:4.4rem;font-weight:800;font-variant-numeric:tabular-nums;color:var(--primary);margin:18px 0}
.row{display:flex;gap:10px;justify-content:center;margin-top:12px}
.btn{background:var(--primary);color:#fff;border:none;padding:12px 28px;border-radius:11px;font-size:1.1rem;font-weight:700;cursor:pointer}
.ghost{background:transparent;color:var(--text);border:1px solid rgba(100,116,139,.3);padding:12px 18px;border-radius:11px;font-size:1rem;font-weight:600;cursor:pointer}
.link{background:none;border:none;color:var(--text);opacity:.6;font-size:.84rem;cursor:pointer;text-decoration:underline}`,
    js_code: `(()=>{const vEl=document.getElementById('val');let n=({{STORAGE_ENABLED}}?Number(localStorage.getItem('forja_cnt')||0):0);
const sync=()=>{vEl.textContent=n;if({{STORAGE_ENABLED}})localStorage.setItem('forja_cnt',String(n));};
document.getElementById('inc').onclick=()=>{n++;sync();};
document.getElementById('dec').onclick=()=>{n--;sync();};
document.getElementById('inc10').onclick=()=>{n+=10;sync();};
document.getElementById('rst').onclick=()=>{n=0;sync();};sync();})();`,
  },

  {
    blueprint_id: 'digital_clock',
    title: 'Relógio Digital & Data',
    category: 'Ferramentas',
    keywords: 'relogio digital hora horas data calendario agora minuto segundo 24h',
    description: 'Relógio digital em tempo real com data completa em português, alternância 12h/24h e modo tela cheia.',
    required_assets: '',
    html_body: `<main class="ck"><section class="card"><p id="dt" class="dt"></p><div id="tm" class="tm">00:00:00</div><div class="bar"><button id="fmt" class="btn">Formato 12h</button><button id="sec" class="ghost">Ocultar segundos</button></div></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.ck{width:100%;max-width:600px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:20px;padding:42px 28px;text-align:center}
.dt{font-size:1.05rem;opacity:.7;text-transform:capitalize}
.tm{font-family:ui-monospace,monospace;font-size:clamp(3rem,10vw,5.4rem);font-weight:700;letter-spacing:.03em;color:var(--primary);margin:14px 0 24px;font-variant-numeric:tabular-nums}
.bar{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 18px;border-radius:9px;font-weight:600;cursor:pointer}
.ghost{background:transparent;color:var(--text);border:1px solid rgba(100,116,139,.3);padding:9px 18px;border-radius:9px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{let h24=true,showSec=true;const tm=document.getElementById('tm'),dt=document.getElementById('dt');
const tick=()=>{const now=new Date();dt.textContent=now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
tm.textContent=now.toLocaleTimeString('pt-BR',{hour12:!h24,hour:'2-digit',minute:'2-digit',...(showSec?{second:'2-digit'}:{})});};
document.getElementById('fmt').onclick=e=>{h24=!h24;e.target.textContent=h24?'Formato 12h':'Formato 24h';tick();};
document.getElementById('sec').onclick=e=>{showSec=!showSec;e.target.textContent=showSec?'Ocultar segundos':'Mostrar segundos';tick();};
tick();setInterval(tick,500);})();`,
  },

  {
    blueprint_id: 'login_page',
    title: 'Tela de Login e Cadastro',
    category: 'Sites',
    keywords: 'login entrar senha cadastro conta autenticacao signup signin formulario',
    description: 'Página de acesso moderna com abas Entrar/Criar conta, mostrar/ocultar senha e validação em português.',
    required_assets: '',
    html_body: `<main class="lg"><section class="card"><h1>{{TITLE}}</h1><p class="sub">Acesse sua conta ou crie um cadastro de demonstração local.</p><div class="tabs"><button id="tIn" class="on">Entrar</button><button id="tUp">Criar conta</button></div><form id="f"><div id="nameRow" class="field hide"><label>Nome completo</label><input id="nm" placeholder="Seu nome" /></div><div class="field"><label>E-mail</label><input type="email" id="em" required placeholder="voce@exemplo.com" /></div><div class="field"><label>Senha</label><div class="pw"><input type="password" id="pw" required minlength="6" placeholder="Mínimo 6 caracteres" /><button type="button" id="eye">Ver</button></div></div><button class="btn" type="submit" id="subBtn">Entrar</button><p id="msg" class="msg"></p></form></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.lg{width:100%;max-width:410px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:28px}
h1{font-size:1.35rem;font-weight:700}.sub{font-size:.86rem;opacity:.68;margin-top:4px;margin-bottom:18px}
.tabs{display:flex;gap:4px;background:rgba(100,116,139,.1);padding:4px;border-radius:9px;margin-bottom:18px}
.tabs button{flex:1;padding:8px;border:none;border-radius:6px;background:transparent;color:var(--text);font-weight:600;font-size:.84rem;cursor:pointer}
.tabs button.on{background:var(--surface);color:var(--primary)}
form{display:grid;gap:14px}.field{display:grid;gap:5px}.hide{display:none}
label{font-size:.82rem;font-weight:600}
input{width:100%;padding:10px 12px;border-radius:9px;border:1px solid rgba(100,116,139,.3);background:var(--bg);color:var(--text);font-size:.92rem}
.pw{display:flex;gap:6px}.pw button{padding:0 12px;border-radius:9px;border:1px solid rgba(100,116,139,.3);background:transparent;color:var(--text);font-size:.8rem;cursor:pointer}
.btn{background:var(--primary);color:#fff;border:none;padding:11px;border-radius:9px;font-weight:600;font-size:.94rem;cursor:pointer}
.msg{font-size:.84rem;color:#16a34a;font-weight:600;text-align:center;min-height:18px}`,
    js_code: `(()=>{let mode='in';const tIn=document.getElementById('tIn'),tUp=document.getElementById('tUp'),nr=document.getElementById('nameRow'),sb=document.getElementById('subBtn'),msg=document.getElementById('msg');
tIn.onclick=()=>{mode='in';tIn.classList.add('on');tUp.classList.remove('on');nr.classList.add('hide');sb.textContent='Entrar';msg.textContent='';};
tUp.onclick=()=>{mode='up';tUp.classList.add('on');tIn.classList.remove('on');nr.classList.remove('hide');sb.textContent='Criar conta';msg.textContent='';};
document.getElementById('eye').onclick=e=>{const p=document.getElementById('pw');const show=p.type==='password';p.type=show?'text':'password';e.target.textContent=show?'Ocultar':'Ver';};
document.getElementById('f').onsubmit=e=>{e.preventDefault();const em=document.getElementById('em').value;msg.textContent=mode==='in'?'Login simulado com '+em+'!':'Conta criada localmente para '+em+'!';};})();`,
  },

  {
    blueprint_id: 'portfolio_cv',
    title: 'Currículo & Portfólio',
    category: 'Sites',
    keywords: 'curriculo cv portfolio perfil apresentacao desenvolvedor designer sobre mim',
    description: 'Página de currículo/portfólio elegante com foto SVG embutida, habilidades, projetos, experiência e impressão para PDF.',
    required_assets: 'robot_head',
    html_body: `<main class="cv"><header class="top"><img src="{{ASSET_robot_head}}" alt="Avatar" /><div><h1>{{TITLE}}</h1><p>Desenvolvedor Web · São Paulo, Brasil · contato@exemplo.com</p></div><button onclick="window.print()" class="btn">Imprimir PDF</button></header>
<section><h2>Sobre</h2><p>Profissional focado em construir aplicações rápidas, limpas e acessíveis usando HTML, CSS e JavaScript moderno.</p></section>
<section><h2>Projetos em destaque</h2><div class="grid"><article><h3>Gerador Offline</h3><p>Criação de páginas web diretamente no navegador com SQLite local.</p></article><article><h3>Painel Financeiro</h3><p>Acompanhamento de receitas e despesas com gráficos SVG leves.</p></article><article><h3>Jogos em Canvas</h3><p>Experiências 2D responsivas com sprites vetoriais embutidos.</p></article></div></section>
<section><h2>Experiência</h2><ul class="exp"><li><strong>Desenvolvedor Front-End</strong> · Estúdio Digital (2024 – Atual)</li><li><strong>Programador Júnior</strong> · Agência Web (2022 – 2024)</li></ul></section>
<section><h2>Habilidades</h2><p class="skills">HTML5 · CSS3 · JavaScript · SVG · SQLite · Design Responsivo · Acessibilidade</p></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);padding:28px 18px;line-height:1.6}
.cv{max-width:840px;margin:0 auto;background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:16px;padding:32px;display:grid;gap:26px}
.top{display:flex;align-items:center;gap:18px;flex-wrap:wrap;border-bottom:1px solid rgba(100,116,139,.2);padding-bottom:20px}
.top img{width:64px;height:64px;border-radius:14px;background:rgba(100,116,139,.1);padding:6px}
.top div{flex:1;min-width:200px}h1{font-size:1.55rem;font-weight:700}.top p{font-size:.88rem;opacity:.7}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 16px;border-radius:9px;font-weight:600;cursor:pointer}
h2{font-size:1.05rem;font-weight:700;color:var(--primary);margin-bottom:8px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(max-width:680px){.grid{grid-template-columns:1fr}}
.grid article{padding:14px;border-radius:10px;border:1px solid rgba(100,116,139,.2);background:var(--bg)}.grid h3{font-size:.94rem;margin-bottom:4px}.grid p{font-size:.84rem;opacity:.78}
.exp{padding-left:18px;display:grid;gap:6px;font-size:.92rem}
.skills{font-size:.92rem;font-weight:500;opacity:.85}
@media print{.btn{display:none}body{padding:0}.cv{border:none}}`,
    js_code: ``,
  },

  {
    blueprint_id: 'link_bio',
    title: 'Página de Links (Bio)',
    category: 'Sites',
    keywords: 'links linktree bio redes sociais instagram youtube tiktok perfil',
    description: 'Página estilo Linktree para concentrar todos os seus links, redes sociais e botão copiar contato.',
    required_assets: 'rocket_launch',
    html_body: `<main class="bio"><section class="card"><img src="{{ASSET_rocket_launch}}" alt="Perfil" class="av" /><h1>{{TITLE}}</h1><p>Criador de conteúdo, código e projetos independentes.</p><div class="links"><a href="#site">Meu site oficial</a><a href="#projetos">Portfólio de projetos</a><a href="#youtube">Canal de vídeos</a><a href="#instagram">Instagram</a><button id="cpEmail" class="btn">Copiar e-mail de contato</button></div><p id="ok" class="ok"></p></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.bio{width:100%;max-width:420px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:20px;padding:32px 24px;text-align:center}
.av{width:76px;height:76px;margin:0 auto 12px;display:block;background:rgba(100,116,139,.08);padding:10px;border-radius:99px}
h1{font-size:1.35rem;font-weight:700}.card>p{font-size:.88rem;opacity:.7;margin-top:4px}
.links{display:grid;gap:10px;margin-top:22px}
.links a{display:block;padding:12px 16px;border-radius:11px;border:1px solid rgba(100,116,139,.28);color:var(--text);text-decoration:none;font-weight:600;font-size:.92rem;background:var(--bg)}
.links a:hover{border-color:var(--primary);color:var(--primary)}
.btn{background:var(--primary);color:#fff;border:none;padding:12px;border-radius:11px;font-weight:600;cursor:pointer;font-size:.92rem}
.ok{margin-top:10px;font-size:.82rem;color:#16a34a;font-weight:600;min-height:16px}`,
    js_code: `(()=>{document.getElementById('cpEmail').onclick=()=>{navigator.clipboard?.writeText('contato@exemplo.com');document.getElementById('ok').textContent='E-mail copiado: contato@exemplo.com';};})();`,
  },

  {
    blueprint_id: 'rock_paper_scissors',
    title: 'Pedra, Papel e Tesoura',
    category: 'Jogos',
    keywords: 'pedra papel tesoura jokenpo mao jogo rapido',
    description: 'Jokenpô contra o computador com placar de vitórias, empates, derrotas e histórico.',
    required_assets: '',
    html_body: `<main class="jkp"><section class="card"><h1>{{TITLE}}</h1><div class="score"><span>Você: <b id="sw">0</b></span><span>Empates: <b id="sd">0</b></span><span>CPU: <b id="sl">0</b></span></div><div class="arena"><div id="pPick" class="slot">?</div><span>×</span><div id="cPick" class="slot">?</div></div><p id="res" class="res">Escolha uma jogada</p><div class="btns"><button data-k="Pedra">Pedra</button><button data-k="Papel">Papel</button><button data-k="Tesoura">Tesoura</button></div></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.jkp{width:100%;max-width:440px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:18px;padding:26px;text-align:center}
h1{font-size:1.3rem;font-weight:700}.score{display:flex;justify-content:space-around;font-size:.86rem;opacity:.8;margin:14px 0;font-variant-numeric:tabular-nums}
.arena{display:flex;align-items:center;justify-content:center;gap:16px;margin:18px 0}
.slot{width:110px;height:86px;border-radius:12px;border:1px solid rgba(100,116,139,.25);background:var(--bg);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1rem}
.res{font-size:1.05rem;font-weight:700;color:var(--primary);margin-bottom:16px}
.btns{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.btns button{background:var(--primary);color:#fff;border:none;padding:12px 0;border-radius:10px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{const opts=['Pedra','Papel','Tesoura'];let sw=0,sd=0,sl=0;
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const p=b.dataset.k,c=opts[Math.floor(Math.random()*3)];
document.getElementById('pPick').textContent=p;document.getElementById('cPick').textContent=c;
const res=document.getElementById('res');
if(p===c){sd++;res.textContent='Empate!';}
else if((p==='Pedra'&&c==='Tesoura')||(p==='Papel'&&c==='Pedra')||(p==='Tesoura'&&c==='Papel')){sw++;res.textContent='Você venceu!';}
else{sl++;res.textContent='CPU venceu!';}
document.getElementById('sw').textContent=sw;document.getElementById('sd').textContent=sd;document.getElementById('sl').textContent=sl;});})();`,
  },

  {
    blueprint_id: 'coin_dice_roller',
    title: 'Sorteador: Dados, Moeda e Números',
    category: 'Ferramentas',
    keywords: 'sorteador sortear sorteio dado dados moeda cara coroa roleta aleatorio numero',
    description: 'Pacote com rolador de dados (D6/D20), cara ou coroa e sorteador de números ou nomes.',
    required_assets: '',
    html_body: `<main class="sr"><h1>{{TITLE}}</h1><div class="grid"><section class="card"><h2>Dado Virtual</h2><div id="dOut" class="big">6</div><div class="row"><button data-d="6" class="btn">Rolar D6</button><button data-d="20" class="ghost">Rolar D20</button></div></section><section class="card"><h2>Cara ou Coroa</h2><div id="cOut" class="big">Cara</div><button id="flip" class="btn">Jogar moeda</button></section><section class="card wide"><h2>Sortear Número</h2><div class="inputs"><input id="min" type="number" value="1" /><span>até</span><input id="max" type="number" value="100" /><button id="draw" class="btn">Sortear</button></div><div id="nOut" class="big">—</div></section></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.sr{width:100%;max-width:740px}h1{font-size:1.45rem;font-weight:700;margin-bottom:16px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:620px){.grid{grid-template-columns:1fr}}
.card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:22px;text-align:center}.wide{grid-column:1/-1}
h2{font-size:.98rem;font-weight:700;opacity:.8}.big{font-size:2.8rem;font-weight:800;color:var(--primary);margin:14px 0;font-variant-numeric:tabular-nums}
.row,.inputs{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap}
input{width:96px;padding:9px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:var(--bg);color:var(--text);text-align:center}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 18px;border-radius:9px;font-weight:600;cursor:pointer}
.ghost{background:transparent;color:var(--text);border:1px solid rgba(100,116,139,.3);padding:9px 18px;border-radius:9px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const max=Number(b.dataset.d);document.getElementById('dOut').textContent=1+Math.floor(Math.random()*max);});
document.getElementById('flip').onclick=()=>{document.getElementById('cOut').textContent=Math.random()<0.5?'Cara':'Coroa';};
document.getElementById('draw').onclick=()=>{const a=Number(document.getElementById('min').value),b=Number(document.getElementById('max').value);const lo=Math.min(a,b),hi=Math.max(a,b);document.getElementById('nOut').textContent=lo+Math.floor(Math.random()*(hi-lo+1));};})();`,
  },

  {
    blueprint_id: 'ecommerce_mini',
    title: 'Mini Loja Virtual com Carrinho',
    category: 'Sites',
    keywords: 'loja ecommerce produto produtos carrinho comprar venda catalogo preco',
    description: 'Vitrine responsiva com produtos ilustrados em SVG/Base64, adição/remoção no carrinho e cálculo total automático.',
    required_assets: 'rocket_launch,robot_head,coffee_cup,star_gold',
    html_body: `<main class="sh"><header class="top"><div><h1>{{TITLE}}</h1><p>Catálogo com sprites SVG e carrinho em tempo real</p></div><div class="sum">Carrinho: <b id="cCount">0</b> · <b id="cTotal">R$ 0,00</b></div></header>
<div class="layout"><section id="prods" class="prods"></section><aside class="cart"><h2>Seu Carrinho</h2><ul id="cartList"><li class="empty">Carrinho vazio.</li></ul><div class="tot"><span>Total</span><strong id="tVal">R$ 0,00</strong></div><button id="buy" class="btn">Finalizar pedido</button><p id="bMsg" class="ok"></p></aside></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;padding:24px}
.sh{max-width:1080px;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px}
h1{font-size:1.45rem;font-weight:700}.top p{font-size:.86rem;opacity:.68}.sum{font-size:.9rem;font-variant-numeric:tabular-nums}
.layout{display:grid;grid-template-columns:1fr 310px;gap:20px}@media(max-width:820px){.layout{grid-template-columns:1fr}}
.prods{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}@media(max-width:520px){.prods{grid-template-columns:1fr}}
.p,.cart{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:14px;padding:18px}
.p img{width:64px;height:64px;object-fit:contain;display:block;margin-bottom:10px}
.p h3{font-size:1rem;font-weight:700}.p p{font-size:.84rem;opacity:.7;margin:4px 0 12px}
.p-ft{display:flex;justify-content:space-between;align-items:center;font-variant-numeric:tabular-nums}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 14px;border-radius:9px;font-weight:600;font-size:.86rem;cursor:pointer}
.cart h2{font-size:1rem;font-weight:700;margin-bottom:10px}.cart ul{list-style:none;display:grid;gap:8px;margin-bottom:12px;font-size:.86rem}
.cart li{display:flex;justify-content:space-between;align-items:center;padding:8px;border-radius:8px;background:var(--bg)}
.cart .empty{justify-content:center;opacity:.6;background:transparent}.cart li button{border:none;background:transparent;color:#dc2626;cursor:pointer;font-weight:700}
.tot{display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid rgba(100,116,139,.2);margin-bottom:10px;font-variant-numeric:tabular-nums}
.cart .btn{width:100%}.ok{color:#16a34a;font-size:.84rem;font-weight:600;margin-top:8px;text-align:center}`,
    js_code: `(()=>{const items=[{id:1,n:'Kit Foguete SVG',d:'Pacote de vetores leves',p:39.9,img:"{{ASSET_rocket_launch}}"},{id:2,n:'Avatar Robô',d:'Personagem em código puro',p:29.9,img:"{{ASSET_robot_head}}"},{id:3,n:'Caneca Dev Café',d:'Ilustração minimalista',p:49.9,img:"{{ASSET_coffee_cup}}"},{id:4,n:'Selo Estrela Ouro',d:'Ícone para conquistas',p:19.9,img:"{{ASSET_star_gold}}"}];
const brl=v=>'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2});let cart=[];
const pEl=document.getElementById('prods');items.forEach(it=>{const d=document.createElement('article');d.className='p';d.innerHTML='<img src="'+it.img+'" alt="'+it.n+'"><h3>'+it.n+'</h3><p>'+it.d+'</p><div class="p-ft"><strong>'+brl(it.p)+'</strong><button class="btn">Adicionar</button></div>';d.querySelector('button').onclick=()=>{cart.push(it);render();};pEl.appendChild(d);});
const render=()=>{const ul=document.getElementById('cartList');ul.innerHTML=cart.length?'':'<li class="empty">Carrinho vazio.</li>';cart.forEach((it,i)=>{const li=document.createElement('li');li.innerHTML='<span>'+it.n+'</span><button>×</button>';li.querySelector('button').onclick=()=>{cart.splice(i,1);render();};ul.appendChild(li);});
const tot=cart.reduce((a,b)=>a+b.p,0);document.getElementById('cCount').textContent=cart.length;document.getElementById('cTotal').textContent=brl(tot);document.getElementById('tVal').textContent=brl(tot);};
document.getElementById('buy').onclick=()=>{if(!cart.length)return;document.getElementById('bMsg').textContent='Pedido simulado enviado ('+cart.length+' itens)!';cart=[];render();};})();`,
  },

  {
    blueprint_id: 'restaurant_menu',
    title: 'Cardápio Digital de Restaurante',
    category: 'Sites',
    keywords: 'cardapio restaurante lanchonete pizza hamburguer comida pedido mesa',
    description: 'Cardápio filtrável por categoria com soma do pedido e resumo pronto para copiar.',
    required_assets: 'coffee_cup',
    html_body: `<main class="mn"><header class="top"><h1>{{TITLE}}</h1><div id="cats" class="cats"></div></header><div class="grid"><section id="items" class="items"></section><aside class="ord"><h2>Seu Pedido</h2><ul id="ol"></ul><p class="tot">Total: <strong id="tv">R$ 0,00</strong></p><button id="cp" class="btn">Copiar pedido</button><p id="msg" class="ok"></p></aside></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);padding:24px;min-height:100vh}
.mn{max-width:1020px;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px}h1{font-size:1.45rem;font-weight:700}
.cats{display:flex;gap:6px;flex-wrap:wrap}.cats button{padding:7px 13px;border-radius:8px;border:1px solid rgba(100,116,139,.28);background:var(--surface);color:var(--text);font-size:.82rem;font-weight:600;cursor:pointer}.cats button.on{background:var(--primary);color:#fff;border-color:var(--primary)}
.grid{display:grid;grid-template-columns:1fr 290px;gap:18px}@media(max-width:780px){.grid{grid-template-columns:1fr}}
.items{display:grid;gap:10px}.it,.ord{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:13px;padding:16px}
.it{display:flex;justify-content:space-between;align-items:center;gap:12px}.it h3{font-size:.98rem;font-weight:700}.it p{font-size:.82rem;opacity:.68}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;font-size:.84rem;cursor:pointer}
.ord ul{list-style:none;display:grid;gap:6px;margin:10px 0;font-size:.86rem}.ord li{display:flex;justify-content:space-between}
.tot{border-top:1px solid rgba(100,116,139,.2);padding-top:10px;margin-bottom:10px;font-variant-numeric:tabular-nums}.ok{color:#16a34a;font-size:.82rem;margin-top:8px}`,
    js_code: `(()=>{const data=[{c:'Lanches',n:'Hambúrguer Artesanal',d:'Pão brioche, blend 180g e queijo',p:34},{c:'Lanches',n:'Pizza Margherita',d:'Molho artesanal, mussarela e manjericão',p:52},{c:'Bebidas',n:'Café Especial',d:'Torra média, passado na hora',p:11},{c:'Bebidas',n:'Suco Natural',d:'Laranja ou limão 400ml',p:12},{c:'Sobremesas',n:'Brownie com Sorvete',d:'Chocolate meio amargo',p:22}];
const brl=v=>'R$ '+v.toFixed(2).replace('.',',');let cat='Todos',ord=[];
const catsEl=document.getElementById('cats');['Todos','Lanches','Bebidas','Sobremesas'].forEach(c=>{const b=document.createElement('button');b.textContent=c;b.className=c===cat?'on':'';b.onclick=()=>{cat=c;[...catsEl.children].forEach(x=>x.classList.toggle('on',x.textContent===c));render();};catsEl.appendChild(b);});
const render=()=>{const el=document.getElementById('items');el.innerHTML='';data.filter(x=>cat==='Todos'||x.c===cat).forEach(x=>{const d=document.createElement('div');d.className='it';d.innerHTML='<div><h3>'+x.n+'</h3><p>'+x.d+'</p></div><button class="btn">'+brl(x.p)+' +</button>';d.querySelector('button').onclick=()=>{ord.push(x);renderOrd();};el.appendChild(d);});};
const renderOrd=()=>{const ul=document.getElementById('ol');ul.innerHTML=ord.map((x,i)=>'<li><span>'+x.n+'</span><span>'+brl(x.p)+'</span></li>').join('')||'<li style="opacity:.6">Nenhum item</li>';document.getElementById('tv').textContent=brl(ord.reduce((a,b)=>a+b.p,0));};
document.getElementById('cp').onclick=()=>{if(!ord.length)return;const txt=ord.map(x=>'- '+x.n+' ('+brl(x.p)+')').join('\\n');navigator.clipboard?.writeText(txt);document.getElementById('msg').textContent='Pedido copiado!';};
render();renderOrd();})();`,
  },

  {
    blueprint_id: 'game_2048',
    title: 'Jogo 2048',
    category: 'Jogos',
    keywords: '2048 numero numeros puzzle deslizar bloco somar',
    description: 'Puzzle clássico 2048 com controles por setas/WASD, placar e recorde salvo.',
    required_assets: '',
    html_body: `<main class="g"><div class="top"><h1>{{TITLE}}</h1><div class="sc">Pontos: <b id="sc">0</b> · <button id="rst" class="btn">Novo</button></div></div><div id="bd" class="bd"></div><p class="tip">Use as setas ← ↑ → ↓ para juntar blocos iguais</p></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.g{width:100%;max-width:380px}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}h1{font-size:1.35rem;font-weight:800}.sc{font-size:.88rem;font-variant-numeric:tabular-nums}
.btn{background:var(--primary);color:#fff;border:none;padding:6px 12px;border-radius:7px;font-weight:600;cursor:pointer}
.bd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;background:#cbd5e1;padding:12px;border-radius:14px}
.cell{aspect-ratio:1;border-radius:9px;background:rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.45rem;color:#0f172a}
.tip{text-align:center;font-size:.8rem;opacity:.65;margin-top:10px}`,
    js_code: `(()=>{const cols={0:'rgba(255,255,255,.5)',2:'#f1f5f9',4:'#e2e8f0',8:'#fdba74',16:'#fb923c',32:'#f97316',64:'#ea580c',128:'#fde047',256:'#facc15',512:'#eab308',1024:'#38bdf8',2048:'#2563eb'};
let g,score;const bd=document.getElementById('bd'),sc=document.getElementById('sc');
const add=()=>{const empty=[];g.forEach((v,i)=>{if(!v)empty.push(i);});if(empty.length)g[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<0.9?2:4;};
const slide=row=>{const r=row.filter(Boolean);for(let i=0;i<r.length-1;i++){if(r[i]===r[i+1]){r[i]*=2;score+=r[i];r.splice(i+1,1);}}while(r.length<4)r.push(0);return r;};
const move=dir=>{const old=g.join(',');
if(dir==='L'||dir==='R'){for(let y=0;y<4;y++){let r=g.slice(y*4,y*4+4);if(dir==='R')r.reverse();r=slide(r);if(dir==='R')r.reverse();for(let x=0;x<4;x++)g[y*4+x]=r[x];}}
else{for(let x=0;x<4;x++){let r=[g[x],g[x+4],g[x+8],g[x+12]];if(dir==='D')r.reverse();r=slide(r);if(dir==='D')r.reverse();for(let y=0;y<4;y++)g[y*4+x]=r[y];}}
if(g.join(',')!==old){add();draw();}};
const draw=()=>{sc.textContent=score;bd.innerHTML=g.map(v=>'<div class="cell" style="background:'+(cols[v]||'#1e293b')+';color:'+(v>=32&&v<128||v>=2048?'#fff':'#0f172a')+'">'+(v||'')+'</div>').join('');};
const init=()=>{g=Array(16).fill(0);score=0;add();add();draw();};
window.addEventListener('keydown',e=>{const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D'}[e.code];if(m){e.preventDefault();move(m);}});
document.getElementById('rst').onclick=init;init();})();`,
  },

  {
    blueprint_id: 'hangman_pt',
    title: 'Jogo da Forca',
    category: 'Jogos',
    keywords: 'forca palavra adivinhar letras jogo portugues',
    description: 'Jogo da forca em português com desenho SVG progressivo do boneco, dicas e teclado virtual.',
    required_assets: '',
    html_body: `<main class="fc"><section class="card"><h1>{{TITLE}}</h1><svg id="sv" viewBox="0 0 180 150"></svg><div id="wd" class="wd"></div><p id="st" class="st"></p><div id="kb" class="kb"></div><button id="rst" class="btn">Nova palavra</button></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.fc{width:100%;max-width:460px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:18px;padding:24px;text-align:center}
h1{font-size:1.3rem;font-weight:700}svg{width:170px;height:140px;margin:8px auto;display:block;stroke:currentColor;stroke-width:4;fill:none}
.wd{font-family:ui-monospace,monospace;font-size:1.8rem;font-weight:700;letter-spacing:.28em;margin:10px 0}
.st{font-size:.88rem;opacity:.8;margin-bottom:14px;min-height:20px}
.kb{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-bottom:16px}
.kb button{width:34px;height:34px;border-radius:7px;border:1px solid rgba(100,116,139,.3);background:var(--bg);color:var(--text);font-weight:700;cursor:pointer}
.kb button:disabled{opacity:.35;cursor:default}.btn{background:var(--primary);color:#fff;border:none;padding:9px 18px;border-radius:9px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{const words=[['COMPUTADOR','Máquina eletrônica'],['DINOSSAURO','Animal pré-histórico'],['PROGRAMACAO','Escrever código'],['NAVEGADOR','Abre páginas web'],['PLANETA','Orbita uma estrela'],['BANCO','Guarda dados SQL']];
let word='',hint='',guessed=new Set(),err=0;
const draw=()=>{const p=['<line x1="20" y1="140" x2="100" y2="140"/><line x1="40" y1="140" x2="40" y2="16"/><line x1="40" y1="16" x2="115" y2="16"/><line x1="115" y1="16" x2="115" y2="34"/>',
'<circle cx="115" cy="48" r="14"/>','<line x1="115" y1="62" x2="115" y2="96"/>','<line x1="115" y1="70" x2="96" y2="86"/>','<line x1="115" y1="70" x2="134" y2="86"/>','<line x1="115" y1="96" x2="98" y2="122"/>','<line x1="115" y1="96" x2="132" y2="122"/>'];
document.getElementById('sv').innerHTML=p.slice(0,err+1).join('');
const disp=[...word].map(ch=>guessed.has(ch)?ch:'_').join('');document.getElementById('wd').textContent=disp;
const st=document.getElementById('st');
if(!disp.includes('_'))st.textContent='Parabéns! Você acertou: '+word;
else if(err>=6)st.textContent='Fim de jogo! A palavra era: '+word;
else st.textContent='Dica: '+hint+' · Erros: '+err+' / 6';};
const start=()=>{const pick=words[Math.floor(Math.random()*words.length)];word=pick[0];hint=pick[1];guessed=new Set();err=0;
const kb=document.getElementById('kb');kb.innerHTML='';[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach(l=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{if(err>=6||![...word].some(c=>!guessed.has(c)))return;b.disabled=true;guessed.add(l);if(!word.includes(l))err++;draw();};kb.appendChild(b);});draw();};
document.getElementById('rst').onclick=start;start();})();`,
  },

  {
    blueprint_id: 'habit_tracker',
    title: 'Rastreador de Hábitos Semanal',
    category: 'Produtividade',
    keywords: 'habito habitos rotina semana meta disciplina checklist',
    description: 'Acompanhe hábitos diários de segunda a domingo com marcação rápida e salvamento offline.',
    required_assets: '',
    html_body: `<main class="hb"><header class="top"><h1>{{TITLE}}</h1><form id="f" class="row"><input id="inp" placeholder="Novo hábito (ex: Beber água)" /><button class="btn">Adicionar</button></form></header><section class="card"><div class="wrap"><table><thead><tr><th>Hábito</th><th>Seg</th><th>Ter</th><th>Qua</th><th>Qui</th><th>Sex</th><th>Sáb</th><th>Dom</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);padding:24px;min-height:100vh}
.hb{max-width:920px;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px}h1{font-size:1.45rem;font-weight:700}
.row{display:flex;gap:8px}input{padding:9px 12px;border-radius:9px;border:1px solid rgba(100,116,139,.3);background:var(--surface);color:var(--text)}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 16px;border-radius:9px;font-weight:600;cursor:pointer}
.card{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:14px;padding:16px}.wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse}th,td{padding:10px;border-bottom:1px solid rgba(100,116,139,.16);text-align:center}th:first-child,td:first-child{text-align:left}
.chk{width:24px;height:24px;border-radius:6px;border:1px solid rgba(100,116,139,.35);background:transparent;cursor:pointer;color:#fff;font-weight:700}
.chk.on{background:var(--primary);border-color:var(--primary)}.del{border:none;background:transparent;color:#dc2626;cursor:pointer}`,
    js_code: `(()=>{const key='forja_hab_v1';let list=({{STORAGE_ENABLED}}?JSON.parse(localStorage.getItem(key)||'null'):null)||[{n:'Beber 2L de água',d:[1,1,1,0,0,0,0]},{n:'Estudar 30 min',d:[1,0,1,1,0,0,0]},{n:'Caminhada',d:[0,1,0,1,0,0,0]}];
const save=()=>{if({{STORAGE_ENABLED}})localStorage.setItem(key,JSON.stringify(list));render();};
const render=()=>{const tb=document.getElementById('tb');tb.innerHTML='';list.forEach((h,i)=>{const tr=document.createElement('tr');let html='<td></td>';h.d.forEach((v,j)=>html+='<td><button class="chk '+(v?'on':'')+'" data-j="'+j+'">'+(v?'✓':'')+'</button></td>');html+='<td><button class="del">×</button></td>';tr.innerHTML=html;tr.firstChild.textContent=h.n;
tr.querySelectorAll('.chk').forEach(b=>b.onclick=()=>{const j=Number(b.dataset.j);h.d[j]=h.d[j]?0:1;save();});
tr.querySelector('.del').onclick=()=>{list.splice(i,1);save();};tb.appendChild(tr);});};
document.getElementById('f').onsubmit=e=>{e.preventDefault();const v=document.getElementById('inp').value.trim();if(!v)return;list.push({n:v,d:[0,0,0,0,0,0,0]});document.getElementById('inp').value='';save();};render();})();`,
  },

  {
    blueprint_id: 'color_palette',
    title: 'Gerador de Paletas & Gradientes CSS',
    category: 'Criativo',
    keywords: 'paleta cor cores gradiente css hex design tema',
    description: 'Gere combinações harmônicas de cores e gradientes CSS prontos para copiar.',
    required_assets: '',
    html_body: `<main class="cp"><header class="top"><h1>{{TITLE}}</h1><button id="gen" class="btn">Gerar nova paleta</button></header><div id="cols" class="cols"></div><section class="grad"><div id="gBox" class="gbox"></div><div class="code"><code id="gCss"></code><button id="cpG" class="ghost">Copiar CSS</button></div></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);padding:24px;min-height:100vh}
.cp{max-width:940px;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}h1{font-size:1.45rem;font-weight:700}
.btn{background:var(--primary);color:#fff;border:none;padding:10px 18px;border-radius:9px;font-weight:600;cursor:pointer}
.ghost{background:transparent;border:1px solid rgba(100,116,139,.3);color:var(--text);padding:7px 14px;border-radius:8px;font-size:.82rem;font-weight:600;cursor:pointer}
.cols{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:22px}@media(max-width:680px){.cols{grid-template-columns:repeat(2,1fr)}}
.sw{border-radius:14px;overflow:hidden;border:1px solid rgba(100,116,139,.22);background:var(--surface);cursor:pointer}
.sw .box{height:130px}.sw span{display:block;padding:10px;text-align:center;font-family:ui-monospace,monospace;font-size:.85rem;font-weight:600}
.grad{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:14px;padding:18px}
.gbox{height:110px;border-radius:10px;margin-bottom:12px}.code{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
code{font-family:ui-monospace,monospace;font-size:.84rem;opacity:.85}`,
    js_code: `(()=>{const hslHex=(h,s,l)=>{l/=100;const a=s*Math.min(l,1-l)/100;const f=n=>{const k=(n+h/30)%12;const c=l-a*Math.max(Math.min(k-3,9-k,1),-1);return Math.round(255*c).toString(16).padStart(2,'0');};return '#'+f(0)+f(8)+f(4);};
const gen=()=>{const base=Math.floor(Math.random()*360);const hs=[base,(base+30)%360,(base+65)%360,(base+180)%360,(base+210)%360];const hexes=hs.map((h,i)=>hslHex(h,65+(i%2)*12,42+(i*6)%30));
const el=document.getElementById('cols');el.innerHTML='';hexes.forEach(c=>{const d=document.createElement('div');d.className='sw';d.innerHTML='<div class="box" style="background:'+c+'"></div><span>'+c.toUpperCase()+'</span>';d.onclick=()=>{navigator.clipboard?.writeText(c);d.querySelector('span').textContent='Copiado!';setTimeout(()=>d.querySelector('span').textContent=c.toUpperCase(),900);};el.appendChild(d);});
const css='background: linear-gradient(135deg, '+hexes[0]+', '+hexes[3]+');';document.getElementById('gBox').style.background='linear-gradient(135deg,'+hexes[0]+','+hexes[3]+')';document.getElementById('gCss').textContent=css;};
document.getElementById('gen').onclick=gen;document.getElementById('cpG').onclick=()=>navigator.clipboard?.writeText(document.getElementById('gCss').textContent);gen();})();`,
  },

  {
    blueprint_id: 'drum_machine',
    title: 'Bateria Eletrônica (Pads Web Audio)',
    category: 'Áudio',
    keywords: 'bateria drum beat pad batida som musica ritmo',
    description: '8 pads de bateria sintetizados localmente via Web Audio API (Bumbo, Caixa, Chimbal, Palmas e Toms).',
    required_assets: '',
    html_body: `<main class="dm"><h1>{{TITLE}}</h1><p>Clique nos pads ou use as teclas Q, W, E, R, A, S, D, F</p><div id="pads" class="pads"></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.dm{width:100%;max-width:560px;background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:18px;padding:26px;text-align:center}
h1{font-size:1.35rem;font-weight:700}.dm p{font-size:.86rem;opacity:.68;margin:4px 0 20px}
.pads{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}@media(max-width:480px){.pads{grid-template-columns:repeat(2,1fr)}}
.pad{aspect-ratio:1;border-radius:14px;border:1px solid rgba(100,116,139,.25);background:var(--bg);color:var(--text);font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;transition:transform .08s}
.pad small{opacity:.55;font-size:.74rem}.pad.hit{background:var(--primary);color:#fff;transform:scale(.95)}`,
    js_code: `(()=>{let ac=null;const ctx=()=>ac||(ac=new (window.AudioContext||window.webkitAudioContext)());
const tone=(f1,f2,d,type='sine')=>{const c=ctx(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f1,c.currentTime);o.frequency.exponentialRampToValueAtTime(f2,c.currentTime+d);g.gain.setValueAtTime(.35,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+d);};
const noise=d=>{const c=ctx(),b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),dt=b.getChannelData(0);for(let i=0;i<dt.length;i++)dt[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const g=c.createGain();g.gain.setValueAtTime(.2,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);s.connect(g);g.connect(c.destination);s.start();};
const items=[['Bumbo','Q','KeyQ',()=>tone(150,40,.22)],['Caixa','W','KeyW',()=>{noise(.14);tone(190,80,.08,'triangle');}],['Chimbal','E','KeyE',()=>noise(.05)],['Palma','R','KeyR',()=>noise(.18)],['Tom 1','A','KeyA',()=>tone(220,110,.18)],['Tom 2','S','KeyS',()=>tone(170,85,.18)],['Prato','D','KeyD',()=>noise(.36)],['Bass','F','KeyF',()=>tone(95,50,.28,'sawtooth')]];
const wrap=document.getElementById('pads'),map={};
items.forEach(it=>{const b=document.createElement('button');b.className='pad';b.innerHTML='<span>'+it[0]+'</span><small>'+it[1]+'</small>';const hit=()=>{it[3]();b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),110);};b.onpointerdown=hit;wrap.appendChild(b);map[it[2]]=hit;});
window.addEventListener('keydown',e=>{if(!e.repeat&&map[e.code])map[e.code]();});})();`,
  },

  {
    blueprint_id: 'flashcards_app',
    title: 'Cartões de Estudo (Flashcards)',
    category: 'Educação',
    keywords: 'flashcard flashcards estudo revisar memorizar cartoes pergunta resposta',
    description: 'Baralho de cartões que viram ao clique com adição de novos cartões salvos localmente.',
    required_assets: '',
    html_body: `<main class="fl"><h1>{{TITLE}}</h1><button id="card" class="card"><span id="side">Frente</span><strong id="txt"></strong><small>Clique para virar</small></button><div class="nav"><button id="prev" class="ghost">← Anterior</button><span id="idx">1 / 1</span><button id="next" class="btn">Próximo →</button></div><form id="f" class="add"><input id="fq" placeholder="Frente (pergunta)" required /><input id="fa" placeholder="Verso (resposta)" required /><button class="btn">Adicionar</button></form></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.fl{width:100%;max-width:520px;text-align:center}h1{font-size:1.35rem;font-weight:700;margin-bottom:16px}
.card{width:100%;min-height:210px;background:var(--surface);border:1px solid rgba(100,116,139,.28);border-radius:18px;padding:26px;color:var(--text);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.card span{font-size:.76rem;text-transform:uppercase;letter-spacing:.08em;color:var(--primary);font-weight:700}.card strong{font-size:1.25rem;line-height:1.4}.card small{opacity:.55;font-size:.78rem}
.nav{display:flex;justify-content:space-between;align-items:center;margin:14px 0 20px;font-size:.88rem;font-variant-numeric:tabular-nums}
.add{display:grid;grid-template-columns:1fr 1fr auto;gap:8px}@media(max-width:560px){.add{grid-template-columns:1fr}}
input{padding:9px 11px;border-radius:9px;border:1px solid rgba(100,116,139,.3);background:var(--surface);color:var(--text);font-size:.86rem}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 15px;border-radius:9px;font-weight:600;font-size:.86rem;cursor:pointer}
.ghost{background:transparent;border:1px solid rgba(100,116,139,.3);color:var(--text);padding:8px 14px;border-radius:9px;font-weight:600;font-size:.86rem;cursor:pointer}`,
    js_code: `(()=>{const key='forja_flash_v1';let deck=({{STORAGE_ENABLED}}?JSON.parse(localStorage.getItem(key)||'null'):null)||[{q:'O que significa HTML?',a:'HyperText Markup Language — linguagem de marcação da web.'},{q:'Qual tag inclui CSS em arquivo separado?',a:'<link rel="stylesheet" href="style.css">'},{q:'Para que serve localStorage?',a:'Salvar dados localmente no navegador mesmo offline.'}];
let i=0,back=false;const draw=()=>{const c=deck[i];document.getElementById('side').textContent=back?'Verso (Resposta)':'Frente (Pergunta)';document.getElementById('txt').textContent=back?c.a:c.q;document.getElementById('idx').textContent=(i+1)+' / '+deck.length;};
document.getElementById('card').onclick=()=>{back=!back;draw();};
document.getElementById('prev').onclick=()=>{i=(i-1+deck.length)%deck.length;back=false;draw();};
document.getElementById('next').onclick=()=>{i=(i+1)%deck.length;back=false;draw();};
document.getElementById('f').onsubmit=e=>{e.preventDefault();deck.push({q:document.getElementById('fq').value.trim(),a:document.getElementById('fa').value.trim()});if({{STORAGE_ENABLED}})localStorage.setItem(key,JSON.stringify(deck));i=deck.length-1;back=false;e.target.reset();draw();};draw();})();`,
  },

  {
    blueprint_id: 'blog_page',
    title: 'Blog & Artigos',
    category: 'Sites',
    keywords: 'blog artigo artigos noticia noticias post posts revista jornal leitura',
    description: 'Página de blog limpa com lista de artigos, busca em tempo real e leitor de artigo integrado.',
    required_assets: 'hero_studio',
    html_body: `<main class="bl"><header class="top"><h1>{{TITLE}}</h1><input id="q" placeholder="Buscar artigos..." /></header><div id="list" class="grid"></div><article id="reader" class="reader hide"><button id="back" class="ghost">← Voltar para artigos</button><h2 id="rTitle"></h2><p id="rMeta" class="meta"></p><p id="rBody" class="body"></p></article></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);padding:28px 20px;line-height:1.65}
.bl{max-width:920px;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:24px}h1{font-size:1.6rem;font-weight:700}
input{padding:9px 14px;border-radius:9px;border:1px solid rgba(100,116,139,.3);background:var(--surface);color:var(--text);min-width:220px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}@media(max-width:660px){.grid{grid-template-columns:1fr}}
.post,.reader{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:14px;padding:22px}.post{cursor:pointer}.post:hover{border-color:var(--primary)}
.post h2{font-size:1.1rem;font-weight:700;margin-bottom:6px}.meta{font-size:.78rem;opacity:.6;margin-bottom:10px}.post p{font-size:.9rem;opacity:.78}
.hide{display:none}.ghost{background:transparent;border:1px solid rgba(100,116,139,.3);color:var(--text);padding:7px 14px;border-radius:8px;cursor:pointer;margin-bottom:14px}
.reader h2{font-size:1.6rem;font-weight:700;margin-bottom:6px}.reader .body{font-size:1rem;white-space:pre-line}`,
    js_code: `(()=>{const posts=[{t:'Como criar páginas rápidas em HTML puro',m:'Desenvolvimento · 3 min',s:'Dicas essenciais para sites leves e sem dependências.',b:'Comece sempre com HTML semântico, use variáveis CSS para cores e mantenha o JavaScript em escopo isolado. Assim sua página carrega instantaneamente em qualquer navegador.'},{t:'Gráficos SVG e Base64 direto no código',m:'Design · 4 min',s:'Substitua imagens pesadas por vetores inline.',b:'SVG permite criar ícones, ilustrações e sprites pixel-art diretamente em texto. Quando convertido para data:image/svg+xml;base64, ele funciona em qualquer tag <img> sem arquivo externo.'},{t:'Organizando projetos em arquivo único ou separado',m:'Boas práticas · 2 min',s:'Quando usar index.html junto ou CSS/JS separados.',b:'Para protótipos rápidos e compartilhamento fácil, o arquivo único index.html é ideal. Já para aplicações maiores, separar em index.html, style.css e script.js facilita a manutenção.'}];
const list=document.getElementById('list'),rd=document.getElementById('reader');
const render=()=>{const q=document.getElementById('q').value.toLowerCase();list.innerHTML='';posts.filter(p=>p.t.toLowerCase().includes(q)||p.b.toLowerCase().includes(q)).forEach(p=>{const a=document.createElement('article');a.className='post';a.innerHTML='<p class="meta">'+p.m+'</p><h2>'+p.t+'</h2><p>'+p.s+'</p>';a.onclick=()=>{list.classList.add('hide');rd.classList.remove('hide');document.getElementById('rTitle').textContent=p.t;document.getElementById('rMeta').textContent=p.m;document.getElementById('rBody').textContent=p.b;};list.appendChild(a);});};
document.getElementById('back').onclick=()=>{rd.classList.add('hide');list.classList.remove('hide');};document.getElementById('q').oninput=render;render();})();`,
  },

  {
    blueprint_id: 'minesweeper',
    title: 'Campo Minado',
    category: 'Jogos',
    keywords: 'campo minado mina minas bomba bombs puzzle',
    description: 'Campo Minado 8×8 com 10 minas, contagem de vizinhos e botão direito para bandeira.',
    required_assets: '',
    html_body: `<main class="ms"><div class="top"><h1>{{TITLE}}</h1><button id="rst" class="btn">Reiniciar</button></div><p id="st" class="st">Clique para abrir · Botão direito marca bandeira</p><div id="bd" class="bd"></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.ms{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:20px;width:100%;max-width:380px}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}h1{font-size:1.25rem;font-weight:700}
.st{font-size:.82rem;opacity:.7;margin-bottom:12px}.btn{background:var(--primary);color:#fff;border:none;padding:7px 14px;border-radius:8px;font-weight:600;cursor:pointer}
.bd{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
.c{aspect-ratio:1;border-radius:6px;border:1px solid rgba(100,116,139,.25);background:rgba(100,116,139,.18);color:var(--text);font-weight:700;cursor:pointer}
.c.open{background:var(--bg);cursor:default}.c.mine{background:#dc2626;color:#fff}`,
    js_code: `(()=>{const N=8,M=10;let grid,over;const bd=document.getElementById('bd'),st=document.getElementById('st');
const init=()=>{grid=Array.from({length:N*N},()=>({m:false,o:false,f:false,n:0}));let p=0;while(p<M){const i=Math.floor(Math.random()*N*N);if(!grid[i].m){grid[i].m=true;p++;}}
for(let y=0;y<N;y++)for(let x=0;x<N;x++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<N&&ny>=0&&ny<N&&grid[ny*N+nx].m)c++;}grid[y*N+x].n=c;}over=false;st.textContent='Clique para abrir · Botão direito marca bandeira';draw();};
const reveal=i=>{if(over||grid[i].o||grid[i].f)return;grid[i].o=true;if(grid[i].m){over=true;st.textContent='Você acertou uma mina!';grid.forEach(x=>{if(x.m)x.o=true;});draw();return;}
if(grid[i].n===0){const x=i%N,y=Math.floor(i/N);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<N&&ny>=0&&ny<N)reveal(ny*N+nx);}}
if(grid.every(c=>c.m||c.o)){over=true;st.textContent='Vitória! Todas as áreas seguras abertas.';}draw();};
const draw=()=>{bd.innerHTML='';grid.forEach((c,i)=>{const b=document.createElement('button');b.className='c'+(c.o?' open':'')+(c.o&&c.m?' mine':'');b.textContent=c.o?(c.m?'*':(c.n||'')):(c.f?'F':'');b.onclick=()=>reveal(i);b.oncontextmenu=e=>{e.preventDefault();if(!c.o&&!over){c.f=!c.f;draw();}};bd.appendChild(b);});};
document.getElementById('rst').onclick=init;init();})();`,
  },

  {
    blueprint_id: 'tabuada_trainer',
    title: 'Treino de Tabuada',
    category: 'Educação',
    keywords: 'tabuada multiplicar multiplicacao conta contas matematica exercicio',
    description: 'Pratique a tabuada do 1 ao 10 com correção instantânea e contador de acertos.',
    required_assets: '',
    html_body: `<main class="tb"><section class="card"><h1>{{TITLE}}</h1><p id="sc" class="sc">Acertos: 0 · Erros: 0</p><div id="q" class="q">2 × 3 = ?</div><form id="f" class="row"><input id="ans" type="number" required placeholder="Resposta" /><button class="btn">Verificar</button></form><p id="fb" class="fb"></p></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.tb{width:100%;max-width:400px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:18px;padding:30px;text-align:center}
h1{font-size:1.3rem;font-weight:700}.sc{font-size:.86rem;opacity:.7;margin-top:4px;font-variant-numeric:tabular-nums}
.q{font-size:2.4rem;font-weight:800;color:var(--primary);margin:20px 0}.row{display:flex;gap:8px;justify-content:center}
input{width:130px;padding:10px;border-radius:9px;border:1px solid rgba(100,116,139,.3);background:var(--bg);color:var(--text);font-size:1rem;text-align:center}
.btn{background:var(--primary);color:#fff;border:none;padding:10px 18px;border-radius:9px;font-weight:600;cursor:pointer}.fb{margin-top:14px;font-weight:600;min-height:22px}`,
    js_code: `(()=>{let a=2,b=3,ok=0,no=0;const next=()=>{a=1+Math.floor(Math.random()*10);b=1+Math.floor(Math.random()*10);document.getElementById('q').textContent=a+' × '+b+' = ?';};
document.getElementById('f').onsubmit=e=>{e.preventDefault();const v=Number(document.getElementById('ans').value),fb=document.getElementById('fb');
if(v===a*b){ok++;fb.textContent='Certo! '+a+' × '+b+' = '+(a*b);fb.style.color='#16a34a';}
else{no++;fb.textContent='Ops! A resposta certa é '+(a*b);fb.style.color='#dc2626';}
document.getElementById('sc').textContent='Acertos: '+ok+' · Erros: '+no;document.getElementById('ans').value='';next();};next();})();`,
  },

  {
    blueprint_id: 'custom_html_page',
    title: 'Página HTML Personalizada',
    category: 'Básico',
    keywords: 'pagina html personalizada simples basica site custom texto',
    description: 'Página HTML limpa, moderna e interativa montada sob medida com o texto e os elementos que você pediu.',
    required_assets: '',
    html_body: `<main class="cw"><section class="card"><h1>{{TITLE}}</h1><p id="sub" class="sub">Página HTML gerada sob medida a partir do seu pedido.</p><div class="actions"><button id="act" class="btn">Interagir</button><button id="clr" class="ghost">Trocar cor</button></div><p id="out" class="out"></p></section></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}
.cw{width:100%;max-width:560px}.card{background:var(--surface);border:1px solid rgba(100,116,139,.22);border-radius:18px;padding:38px 30px;text-align:center}
h1{font-size:clamp(1.7rem,4vw,2.4rem);font-weight:800;color:var(--primary);line-height:1.2}
.sub{margin-top:12px;font-size:1rem;opacity:.75}.actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:24px}
.btn{background:var(--primary);color:#fff;border:none;padding:10px 20px;border-radius:10px;font-weight:600;cursor:pointer}
.ghost{background:transparent;color:var(--text);border:1px solid rgba(100,116,139,.3);padding:10px 20px;border-radius:10px;font-weight:600;cursor:pointer}
.out{margin-top:18px;font-size:.88rem;opacity:.72;min-height:20px}`,
    js_code: `(()=>{let clicks=0;const pals=['#2563eb','#059669','#ea580c','#4f46e5','#0284c7'];
document.getElementById('act').onclick=()=>{clicks++;document.getElementById('out').textContent='Botão acionado '+clicks+' vez(es).';};
document.getElementById('clr').onclick=()=>{document.documentElement.style.setProperty('--primary',pals[clicks++%pals.length]);};})();`,
  },
];
