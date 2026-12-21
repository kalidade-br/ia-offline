import type { GeneratedFiles, GenerationPlan, ThinkingStep } from '../types';
import { normalizePt } from './sqliteStore';

export interface BehaviorCompileResult {
  reply: string;
  files: GeneratedFiles;
  plan: GenerationPlan;
  thinkingSteps: ThinkingStep[];
  quickReplies?: string[];
}

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectBeforeBodyClose(html: string, snippet: string): string {
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${snippet}\n</body>`);
  }
  return `${html}\n${snippet}`;
}

function makeSteps(title: string, detail: string, plan: GenerationPlan, t0: number): ThinkingStep[] {
  return [
    { step: 1, title: 'Compilador de comportamentos e sistemas', detail: `Analisando "${plan.customTitle}" (${plan.blueprintId}).` },
    { step: 2, title, detail },
    { step: 3, title: 'Código injetado ao vivo', detail: `HTML + CSS + JS compilados e sincronizados em ${Math.max(1, Math.round(performance.now() - t0))} ms.` },
  ];
}

const COLOR_HEX: Record<string, { label: string; main: string; darkBg: string }> = {
  vermelho: { label: 'vermelho', main: '#ef4444', darkBg: '#450a0a' },
  vermelha: { label: 'vermelho', main: '#ef4444', darkBg: '#450a0a' },
  azul: { label: 'azul', main: '#3b82f6', darkBg: '#0c2461' },
  verde: { label: 'verde', main: '#10b981', darkBg: '#052e16' },
  amarelo: { label: 'amarelo', main: '#eab308', darkBg: '#422006' },
  amarela: { label: 'amarelo', main: '#eab308', darkBg: '#422006' },
  roxo: { label: 'roxo', main: '#a855f7', darkBg: '#2e1065' },
  roxa: { label: 'roxo', main: '#a855f7', darkBg: '#2e1065' },
  violeta: { label: 'violeta', main: '#8b5cf6', darkBg: '#2e1065' },
  rosa: { label: 'rosa', main: '#ec4899', darkBg: '#500724' },
  laranja: { label: 'laranja', main: '#f97316', darkBg: '#431407' },
  ciano: { label: 'ciano', main: '#06b6d4', darkBg: '#083344' },
  preto: { label: 'preto', main: '#09090b', darkBg: '#09090b' },
  preta: { label: 'preto', main: '#09090b', darkBg: '#09090b' },
  branco: { label: 'branco', main: '#f8fafc', darkBg: '#ffffff' },
  branca: { label: 'branco', main: '#f8fafc', darkBg: '#ffffff' },
  cinza: { label: 'cinza', main: '#64748b', darkBg: '#1e293b' },
  dourado: { label: 'dourado', main: '#eab308', darkBg: '#422006' },
  dourada: { label: 'dourado', main: '#eab308', darkBg: '#422006' },
  neon: { label: 'neon', main: '#00f5d4', darkBg: '#050510' },
};

function findColor(norm: string): { label: string; main: string; darkBg: string } | null {
  for (const key of Object.keys(COLOR_HEX)) {
    if (new RegExp(`\\b${key}\\b`).test(norm)) return COLOR_HEX[key];
  }
  return null;
}

function safeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^https?:\/\/[a-z0-9.-]+/i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+\.(com|br|net|org|io|app|dev)(\/|$)/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

function extractQuotedText(raw: string): string | null {
  const m = raw.match(/["“'‘]([^"”'’]{1,160})["”'’]/);
  return m ? m[1].trim() : null;
}

function parsePositionCss(norm: string): { label: string; css: string } {
  if (/\bcanto\s+superior\s+esquerdo\b/.test(norm)) return { label: 'no canto superior esquerdo', css: 'top:16px;left:16px;' };
  if (/\bcanto\s+superior\s+direito\b/.test(norm)) return { label: 'no canto superior direito', css: 'top:16px;right:16px;' };
  if (/\bcanto\s+inferior\s+esquerdo\b/.test(norm)) return { label: 'no canto inferior esquerdo', css: 'bottom:16px;left:16px;' };
  if (/\bcanto\s+inferior\s+direito\b/.test(norm)) return { label: 'no canto inferior direito', css: 'bottom:16px;right:16px;' };
  if (/\b(em\s+cima|para\s+cima|no\s+topo|superior)\b/.test(norm)) return { label: 'em cima', css: 'top:16px;left:50%;transform:translateX(-50%);' };
  if (/\b(no\s+centro|no\s+meio)\b/.test(norm)) return { label: 'no centro', css: 'top:50%;left:50%;transform:translate(-50%,-50%);' };
  if (/\b(na\s+esquerda|lado\s+esquerdo)\b/.test(norm)) return { label: 'à esquerda', css: 'bottom:16px;left:16px;' };
  if (/\b(na\s+direita|lado\s+direito)\b/.test(norm)) return { label: 'à direita', css: 'bottom:16px;right:16px;' };
  return { label: 'embaixo (canto inferior direito)', css: 'bottom:18px;right:18px;' };
}

// =========================================================================
// A) COMPILADOR DE SISTEMAS COMPLETOS ("adiciona sistema de moedas e loja", etc.)
// =========================================================================
function tryCompileSystem(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): BehaviorCompileResult | null {
  const wantsSystemVerb = /\b(adiciona|adicionar|adicione|coloca|colocar|coloque|bota|botar|poe|insere|inserir|cria|criar|crie|quero|faz|fazer|faca|monta|montar|implementa|implementar|protege|proteger|trava|travar|bloqueia|bloquear)\b/.test(norm);
  if (!wantsSystemVerb) return null;

  // 1) Sistema de Login / Cadastro / Conta (100% localStorage)
  if (/\b(sistema\s+de\s+(?:login|cadastro|conta|usuario|autenticacao)|tela\s+de\s+login\s+no|coloca\s+login|adiciona\s+login|area\s+de\s+login)\b/.test(norm)) {
    const id = 'forjaSysAuth';
    const snippet = `<!-- FORJA_SYS_AUTH_START -->
<style>
#${id}-btn{position:fixed;top:14px;left:14px;z-index:990;background:${plan.theme.primary || '#2563eb'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font:600 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2)}
#${id}-modal{display:none;position:fixed;inset:0;z-index:1005;background:rgba(15,23,42,.65);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif}
#${id}-card{background:#fff;color:#0f172a;border-radius:16px;padding:22px;max-width:360px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.35)}
#${id}-card input{width:100%;padding:10px 12px;margin:6px 0;border:1px solid #cbd5e1;border-radius:9px;font-size:14px;box-sizing:border-box}
#${id}-card .row{display:flex;gap:8px;margin-top:10px}
#${id}-card button{flex:1;padding:10px;border:none;border-radius:9px;font-weight:700;cursor:pointer}
</style>
<button id="${id}-btn" type="button">Entrar / Conta</button>
<div id="${id}-modal">
  <div id="${id}-card">
    <h3 style="margin:0 0 8px;font-size:18px">Conta local</h3>
    <div id="${id}-status" style="font-size:13px;color:#475569;margin-bottom:8px"></div>
    <input id="${id}-user" type="text" placeholder="Seu usuário ou e-mail" />
    <input id="${id}-pass" type="password" placeholder="Sua senha" />
    <div class="row">
      <button id="${id}-login" type="button" style="background:${plan.theme.primary || '#2563eb'};color:#fff">Entrar / Cadastrar</button>
      <button id="${id}-logout" type="button" style="background:#e2e8f0;color:#0f172a;display:none">Sair</button>
      <button id="${id}-close" type="button" style="background:#e2e8f0;color:#0f172a;flex:0 0 auto">Fechar</button>
    </div>
  </div>
</div>
<script>(function(){
  var KEY='forja_local_auth_v1',USERS='forja_local_users_v1';
  var btn=document.getElementById('${id}-btn'),modal=document.getElementById('${id}-modal'),st=document.getElementById('${id}-status');
  var uEl=document.getElementById('${id}-user'),pEl=document.getElementById('${id}-pass');
  var loginBtn=document.getElementById('${id}-login'),logoutBtn=document.getElementById('${id}-logout'),closeBtn=document.getElementById('${id}-close');
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
  function render(){
    var cur=localStorage.getItem(KEY);
    if(cur){btn.textContent='Olá, '+cur;st.textContent='Logado como '+cur+' (salvo offline neste navegador).';logoutBtn.style.display='inline-block';}
    else{btn.textContent='Entrar / Conta';st.textContent='Digite um usuário e senha para entrar ou criar sua conta local.';logoutBtn.style.display='none';}
  }
  btn.onclick=function(){render();modal.style.display='flex';};
  closeBtn.onclick=function(){modal.style.display='none';};
  logoutBtn.onclick=function(){localStorage.removeItem(KEY);render();};
  loginBtn.onclick=function(){
    var u=uEl.value.trim(),p=pEl.value;
    if(!u||p.length<3){st.textContent='Informe usuário e senha com pelo menos 3 caracteres.';return;}
    var map={};try{map=JSON.parse(localStorage.getItem(USERS)||'{}');}catch(e){}
    if(map[u]&&map[u]!==hash(p)){st.textContent='Senha incorreta para '+u+'.';return;}
    map[u]=hash(p);localStorage.setItem(USERS,JSON.stringify(map));localStorage.setItem(KEY,u);pEl.value='';render();
    setTimeout(function(){modal.style.display='none';},500);
  };
  render();
})();</script>
<!-- FORJA_SYS_AUTH_END -->`;
    const clean = (h: string) => h.replace(/<!-- FORJA_SYS_AUTH_START -->[\s\S]*?<!-- FORJA_SYS_AUTH_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Sistema de Login/Cadastro instalado', 'Autenticação offline completa com hash local e persistência em localStorage.', plan, t0);
    return {
      reply: `Instalei um **sistema de login e cadastro** completo em **"${plan.customTitle}"**! O botão **Entrar / Conta** fica no topo esquerdo e salva tudo offline no navegador.`,
      files: nextFiles,
      plan: { ...plan, withStorage: true, includedModules: [...plan.includedModules.filter((m) => !m.includes('Login')), 'Sistema de Login'], thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Adiciona sistema de moedas e loja', 'Adiciona sistema de comentários', 'Desfaz'],
    };
  }

  // 2) Sistema de Moedas / Loja / Upgrades / Inventário
  if (/\b(sistema\s+de\s+(?:moedas?|dinheiro|loja|upgrades?|compras?|economia)|adiciona\s+(?:uma\s+)?loja|coloca\s+(?:uma\s+)?loja|coloca\s+moedas|adiciona\s+moedas)\b/.test(norm)) {
    const id = 'forjaSysShop';
    const snippet = `<!-- FORJA_SYS_SHOP_START -->
<style>
#${id}-hud{position:fixed;top:14px;left:14px;z-index:990;display:flex;gap:8px;align-items:center;font-family:system-ui,sans-serif}
#${id}-hud button{background:${plan.theme.primary || '#eab308'};color:#0f172a;border:none;border-radius:10px;padding:7px 12px;font:700 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.22)}
#${id}-coin{background:rgba(15,23,42,.88);color:#facc15;padding:7px 12px;border-radius:10px;font:700 13px system-ui,sans-serif;font-variant-numeric:tabular-nums}
#${id}-modal{display:none;position:fixed;inset:0;z-index:1005;background:rgba(15,23,42,.65);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif}
#${id}-card{background:#fff;color:#0f172a;border-radius:16px;padding:20px;max-width:420px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.35)}
#${id}-list .item{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;margin:8px 0;gap:10px}
#${id}-list button{background:#10b981;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer}
#${id}-list button:disabled{background:#94a3b8;cursor:not-allowed}
</style>
<div id="${id}-hud">
  <span id="${id}-coin">Moedas: 0</span>
  <button id="${id}-earn" type="button">+10</button>
  <button id="${id}-open" type="button">Loja</button>
</div>
<div id="${id}-modal">
  <div id="${id}-card">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <h3 style="margin:0;font-size:18px">Loja & Inventário</h3>
      <button id="${id}-close" type="button" style="border:none;background:#e2e8f0;padding:6px 12px;border-radius:8px;font-weight:700;cursor:pointer">Fechar</button>
    </div>
    <div id="${id}-msg" style="font-size:12px;color:#475569;margin-top:6px"></div>
    <div id="${id}-list"></div>
  </div>
</div>
<script>(function(){
  var KEY='forja_shop_state_v1';
  var ITEMS=[
    {id:'turbo',name:'Turbo 2x',desc:'Dobra os ganhos por clique',price:30},
    {id:'vip',name:'Moldura Dourada',desc:'Destaca a tela com borda ouro',price:50},
    {id:'escudo',name:'Escudo Protetor',desc:'Item especial no inventário',price:80},
    {id:'coroa',name:'Coroa Lendária',desc:'Troféu máximo salvo na conta',price:150}
  ];
  var state={coins:20,owned:{}};try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)state=s;}catch(e){}
  function save(){localStorage.setItem(KEY,JSON.stringify(state));}
  function render(){
    document.getElementById('${id}-coin').textContent='Moedas: '+state.coins;
    if(state.owned.vip)document.body.style.boxShadow='inset 0 0 0 6px #facc15';
    var list=document.getElementById('${id}-list');
    list.innerHTML=ITEMS.map(function(it){
      var own=Boolean(state.owned[it.id]);
      return '<div class="item"><div><b>'+it.name+'</b><div style="font-size:12px;color:#64748b">'+it.desc+'</div></div><button data-buy="'+it.id+'" '+(own?'disabled':'')+'>'+(own?'Comprado':it.price+' moedas')+'</button></div>';
    }).join('');
    list.querySelectorAll('button[data-buy]').forEach(function(b){
      b.onclick=function(){
        var item=ITEMS.find(function(x){return x.id===b.getAttribute('data-buy');});
        if(!item||state.owned[item.id])return;
        if(state.coins<item.price){document.getElementById('${id}-msg').textContent='Moedas insuficientes! Precisa de '+item.price+'.';return;}
        state.coins-=item.price;state.owned[item.id]=true;save();render();
        document.getElementById('${id}-msg').textContent='Você comprou '+item.name+'!';
      };
    });
  }
  document.getElementById('${id}-earn').onclick=function(){state.coins+=(state.owned.turbo?20:10);save();render();};
  document.getElementById('${id}-open').onclick=function(){render();document.getElementById('${id}-modal').style.display='flex';};
  document.getElementById('${id}-close').onclick=function(){document.getElementById('${id}-modal').style.display='none';};
  render();
})();</script>
<!-- FORJA_SYS_SHOP_END -->`;
    const clean = (h: string) => h.replace(/<!-- FORJA_SYS_SHOP_START -->[\s\S]*?<!-- FORJA_SYS_SHOP_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Sistema de Moedas & Loja instalado', 'Carteira, botão de ganho, 4 itens/upgrades e inventário salvos no localStorage.', plan, t0);
    return {
      reply: `Adicionei o **sistema de moedas, loja e inventário** em **"${plan.customTitle}"**! Já começa com 20 moedas, botão **+10**, upgrades (incluindo Turbo 2x e Moldura Dourada) e salva automaticamente.`,
      files: nextFiles,
      plan: { ...plan, withStorage: true, includedModules: [...plan.includedModules.filter((m) => !m.includes('Loja')), 'Sistema de Moedas & Loja'], thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Adiciona sistema de conquistas', 'Adiciona sistema de ranking', 'Desfaz'],
    };
  }

  // 3) Sistema de Ranking / Placar / Recordes (localStorage)
  if (/\b(sistema\s+de\s+(?:ranking|recorde|recordes|placar|leaderboard)|tabela\s+de\s+ranking|coloca\s+ranking|adiciona\s+ranking)\b/.test(norm)) {
    const id = 'forjaSysRank';
    const snippet = `<!-- FORJA_SYS_RANK_START -->
<section id="${id}" style="max-width:760px;margin:20px auto;padding:18px;border-radius:14px;border:1px solid rgba(100,116,139,.3);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif">
  <h3 style="margin:0 0 10px;font-size:17px">Ranking & Recordes</h3>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
    <input id="${id}-name" placeholder="Seu nome" style="flex:1;min-width:140px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px" />
    <input id="${id}-pts" type="number" placeholder="Pontos" style="width:110px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px" />
    <button id="${id}-add" type="button" style="background:${plan.theme.primary || '#2563eb'};color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer">Salvar</button>
    <button id="${id}-clr" type="button" style="background:#e2e8f0;color:#0f172a;border:none;border-radius:8px;padding:8px 12px;cursor:pointer">Limpar</button>
  </div>
  <ol id="${id}-list" style="margin:0;padding-left:22px;display:grid;gap:6px;font-size:14px"></ol>
</section>
<script>(function(){
  var KEY='forja_ranking_v1';
  var rows=[];try{rows=JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){}
  function save(){localStorage.setItem(KEY,JSON.stringify(rows));}
  function render(){
    rows.sort(function(a,b){return b.pts-a.pts;});
    var el=document.getElementById('${id}-list');
    el.innerHTML=rows.length?rows.slice(0,10).map(function(r){return '<li><b>'+String(r.name).replace(/[<>&]/g,'')+'</b> — '+r.pts+' pts</li>';}).join(''):'<li style="opacity:.6">Nenhum recorde salvo ainda.</li>';
  }
  document.getElementById('${id}-add').onclick=function(){
    var n=(document.getElementById('${id}-name').value||'Jogador').trim();
    var p=Number(document.getElementById('${id}-pts').value||0);
    if(!Number.isFinite(p))return;
    rows.push({name:n,pts:p});save();render();
  };
  document.getElementById('${id}-clr').onclick=function(){rows=[];save();render();};
  render();
})();</script>
<!-- FORJA_SYS_RANK_END -->`;
    const clean = (h: string) => h.replace(/<!-- FORJA_SYS_RANK_START -->[\s\S]*?<!-- FORJA_SYS_RANK_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Sistema de Ranking instalado', 'Tabela Top 10 ordenada automaticamente com salvamento local.', plan, t0);
    return {
      reply: `Adicionei um **sistema de ranking e recordes Top 10** em **"${plan.customTitle}"**, com ordenação automática e salvamento offline no navegador!`,
      files: nextFiles,
      plan: { ...plan, withStorage: true, includedModules: [...plan.includedModules.filter((m) => !m.includes('Ranking')), 'Sistema de Ranking'], thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 4) Sistema de Conquistas / Medalhas / Missões
  if (/\b(sistema\s+de\s+(?:conquistas?|medalhas?|missoes?|missao|xp|niveis?|nivel)|adiciona\s+conquistas|coloca\s+conquistas)\b/.test(norm)) {
    const id = 'forjaSysAch';
    const snippet = `<!-- FORJA_SYS_ACH_START -->
<section id="${id}" style="max-width:760px;margin:20px auto;padding:18px;border-radius:14px;border:1px solid rgba(100,116,139,.3);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <h3 style="margin:0;font-size:17px">Conquistas & Nível</h3>
    <span id="${id}-lvl" style="font-weight:700;font-size:13px">Nível 1 · 0 XP</span>
  </div>
  <div style="height:10px;border-radius:999px;background:rgba(100,116,139,.2);overflow:hidden;margin-bottom:12px">
    <div id="${id}-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#10b981,#3b82f6);transition:width .25s"></div>
  </div>
  <div id="${id}-list" style="display:grid;gap:8px"></div>
</section>
<script>(function(){
  var KEY='forja_ach_v1';
  var ACHS=[
    {id:'first',title:'Primeiro passo',desc:'Clicar pela primeira vez na página',xp:25},
    {id:'clicks5',title:'Explorador',desc:'Fazer 5 interações',xp:40},
    {id:'stay',title:'Ficou um tempinho',desc:'Permanecer 15 segundos na tela',xp:50}
  ];
  var st={done:{},clicks:0};try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)st=s;}catch(e){}
  function save(){localStorage.setItem(KEY,JSON.stringify(st));}
  function render(){
    var xp=ACHS.reduce(function(sum,a){return sum+(st.done[a.id]?a.xp:0);},0);
    var lvl=1+Math.floor(xp/50);
    document.getElementById('${id}-lvl').textContent='Nível '+lvl+' · '+xp+' XP';
    document.getElementById('${id}-bar').style.width=((xp%50)/50*100)+'%';
    document.getElementById('${id}-list').innerHTML=ACHS.map(function(a){
      var ok=Boolean(st.done[a.id]);
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;border:1px solid '+(ok?'#10b981':'rgba(100,116,139,.25)')+';opacity:'+(ok?'1':'.72')+'"><div><b>'+a.title+'</b><div style="font-size:12px;opacity:.75">'+a.desc+'</div></div><span style="font-weight:700;font-size:12px">'+(ok?'Concluída +'+a.xp+' XP':'Bloqueada')+'</span></div>';
    }).join('');
  }
  function unlock(cid){if(!st.done[cid]){st.done[cid]=true;save();render();}}
  window.addEventListener('click',function(){st.clicks++;unlock('first');if(st.clicks>=5)unlock('clicks5');save();});
  setTimeout(function(){unlock('stay');},15000);
  render();
})();</script>
<!-- FORJA_SYS_ACH_END -->`;
    const clean = (h: string) => h.replace(/<!-- FORJA_SYS_ACH_START -->[\s\S]*?<!-- FORJA_SYS_ACH_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Sistema de Conquistas & XP instalado', 'Barra de progresso, níveis automáticos e conquistas desbloqueadas em tempo real.', plan, t0);
    return {
      reply: `Instalei o **sistema de conquistas, XP e níveis** em **"${plan.customTitle}"**! Ele desbloqueia conquistas automaticamente enquanto você usa a página e salva tudo localmente.`,
      files: nextFiles,
      plan: { ...plan, withStorage: true, includedModules: [...plan.includedModules.filter((m) => !m.includes('Conquistas')), 'Sistema de Conquistas'], thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 5) Sistema de Comentários / Avaliações / Curtidas
  if (/\b(sistema\s+de\s+(?:comentarios?|avaliacoes?|feedback|curtidas?)|caixa\s+de\s+comentarios?|coloca\s+comentarios?|adiciona\s+comentarios?)\b/.test(norm)) {
    const id = 'forjaSysComments';
    const snippet = `<!-- FORJA_SYS_COMMENTS_START -->
<section id="${id}" style="max-width:760px;margin:20px auto;padding:18px;border-radius:14px;border:1px solid rgba(100,116,139,.3);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif">
  <h3 style="margin:0 0 10px;font-size:17px">Comentários</h3>
  <input id="${id}-author" placeholder="Seu nome" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:8px" />
  <textarea id="${id}-text" placeholder="Escreva seu comentário..." rows="2" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cbd5e1;border-radius:9px;margin-bottom:8px"></textarea>
  <button id="${id}-send" type="button" style="background:${plan.theme.primary || '#2563eb'};color:#fff;border:none;border-radius:9px;padding:9px 16px;font-weight:700;cursor:pointer">Publicar</button>
  <div id="${id}-list" style="margin-top:12px;display:grid;gap:8px"></div>
</section>
<script>(function(){
  var KEY='forja_comments_v1',items=[];try{items=JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function save(){localStorage.setItem(KEY,JSON.stringify(items));}
  function render(){
    var el=document.getElementById('${id}-list');
    el.innerHTML=items.length?items.map(function(c,i){return '<div style="padding:10px 12px;border:1px solid rgba(100,116,139,.25);border-radius:10px;display:flex;justify-content:space-between;gap:10px"><div><b>'+esc(c.a)+'</b><div style="font-size:14px;margin-top:2px">'+esc(c.t)+'</div></div><button data-like="'+i+'" style="border:1px solid #cbd5e1;background:transparent;border-radius:8px;padding:4px 10px;cursor:pointer">Curtir ('+(c.l||0)+')</button></div>';}).join(''):'<div style="opacity:.6;font-size:14px">Seja o primeiro a comentar!</div>';
    el.querySelectorAll('button[data-like]').forEach(function(b){b.onclick=function(){var idx=Number(b.getAttribute('data-like'));items[idx].l=(items[idx].l||0)+1;save();render();};});
  }
  document.getElementById('${id}-send').onclick=function(){
    var a=document.getElementById('${id}-author').value.trim()||'Visitante';
    var t=document.getElementById('${id}-text').value.trim();
    if(!t)return;
    items.unshift({a:a,t:t,l:0});document.getElementById('${id}-text').value='';save();render();
  };
  render();
})();</script>
<!-- FORJA_SYS_COMMENTS_END -->`;
    const clean = (h: string) => h.replace(/<!-- FORJA_SYS_COMMENTS_START -->[\s\S]*?<!-- FORJA_SYS_COMMENTS_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Sistema de Comentários instalado', 'Formulário, curtidas por comentário e salvamento offline.', plan, t0);
    return {
      reply: `Adicionei um **sistema de comentários com curtidas** em **"${plan.customTitle}"**! Tudo fica salvo automaticamente neste navegador.`,
      files: nextFiles,
      plan: { ...plan, withStorage: true, includedModules: [...plan.includedModules.filter((m) => !m.includes('Comentários')), 'Sistema de Comentários'], thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 6) Sistema de Sorteio / Dado / Número Aleatório
  if (/\b(sistema\s+de\s+(?:sorteio|roleta|dado|aleatorio)|adiciona\s+(?:um\s+)?(?:sorteio|dado|roleta)|coloca\s+(?:um\s+)?(?:sorteio|dado))\b/.test(norm)) {
    const id = 'forjaSysRand';
    const maxMatch = norm.match(/\b(?:ate|de\s+\d+\s+a|1\s*-\s*)\s*(\d{1,6})\b/);
    const maxN = maxMatch ? Math.max(2, Number(maxMatch[1])) : 100;
    const snippet = `<!-- FORJA_SYS_RAND_START -->
<section id="${id}" style="max-width:520px;margin:20px auto;padding:18px;border-radius:14px;border:1px solid rgba(100,116,139,.3);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif;text-align:center">
  <h3 style="margin:0 0 10px;font-size:17px">Sorteio (1 a ${maxN})</h3>
  <div id="${id}-val" style="font-size:44px;font-weight:800;margin:10px 0;color:${plan.theme.primary || '#2563eb'}">—</div>
  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
    <input id="${id}-min" type="number" value="1" style="width:80px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;text-align:center" />
    <input id="${id}-max" type="number" value="${maxN}" style="width:80px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;text-align:center" />
    <button id="${id}-go" type="button" style="background:${plan.theme.primary || '#2563eb'};color:#fff;border:none;border-radius:8px;padding:9px 18px;font-weight:700;cursor:pointer">Sortear</button>
  </div>
</section>
<script>(function(){
  document.getElementById('${id}-go').onclick=function(){
    var mn=Number(document.getElementById('${id}-min').value)||1;
    var mx=Number(document.getElementById('${id}-max').value)||${maxN};
    if(mx<mn){var tmp=mn;mn=mx;mx=tmp;}
    var v=Math.floor(Math.random()*(mx-mn+1))+mn;
    document.getElementById('${id}-val').textContent=String(v);
  };
})();</script>
<!-- FORJA_SYS_RAND_END -->`;
    const clean = (h: string) => h.replace(/<!-- FORJA_SYS_RAND_START -->[\s\S]*?<!-- FORJA_SYS_RAND_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Sistema de Sorteio instalado', `Gerador aleatório configurável (1 a ${maxN}).`, plan, t0);
    return {
      reply: `Adicionei um **sistema de sorteio** (padrão 1 a ${maxN}, editável direto na tela) em **"${plan.customTitle}"**!`,
      files: nextFiles,
      plan: { ...plan, includedModules: [...plan.includedModules.filter((m) => !m.includes('Sorteio')), 'Sistema de Sorteio'], thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 7) Sistema de Senha / Área Secreta / Cadeado
  if (/\b(sistema\s+de\s+(?:senha|cadeado|area\s+secreta)|protege(?:r)?\s+com\s+senha|coloca\s+senha|adiciona\s+senha|area\s+secreta)\b/.test(norm)) {
    const passMatch = raw.match(/(?:senha)\s*(?:e|é|sera|será|=|:)?\s*["“']?([a-zA-Z0-9@#._-]{2,24})["”']?/i);
    const pwd = passMatch ? passMatch[1] : '1234';
    const id = 'forjaSysLock';
    const snippet = `<!-- FORJA_SYS_LOCK_START -->
<div id="${id}" style="position:fixed;inset:0;z-index:1010;background:rgba(2,6,23,.96);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;color:#fff">
  <div style="background:#0f172a;border:1px solid #334155;border-radius:16px;padding:24px;max-width:340px;width:100%;text-align:center">
    <h3 style="margin:0 0 8px">Área protegida</h3>
    <p style="margin:0 0 14px;font-size:13px;opacity:.75">Digite a senha para acessar.</p>
    <input id="${id}-in" type="password" placeholder="Senha" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:9px;border:1px solid #475569;background:#1e293b;color:#fff;margin-bottom:10px" />
    <div id="${id}-err" style="font-size:12px;color:#f87171;min-height:16px;margin-bottom:8px"></div>
    <button id="${id}-go" type="button" style="width:100%;padding:10px;border:none;border-radius:9px;background:${plan.theme.primary || '#3b82f6'};color:#fff;font-weight:700;cursor:pointer">Entrar</button>
  </div>
</div>
<script>(function(){
  var target=${JSON.stringify(pwd)};
  var ov=document.getElementById('${id}'),inp=document.getElementById('${id}-in'),err=document.getElementById('${id}-err');
  function check(){if(inp.value===target){ov.remove();}else{err.textContent='Senha incorreta.';}}
  document.getElementById('${id}-go').onclick=check;
  inp.addEventListener('keydown',function(e){if(e.key==='Enter')check();});
})();</script>
<!-- FORJA_SYS_LOCK_END -->`;
    const clean = (h: string) => h.replace(/<!-- FORJA_SYS_LOCK_START -->[\s\S]*?<!-- FORJA_SYS_LOCK_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Bloqueio por senha instalado', `Tela de acesso protegida configurada.`, plan, t0);
    return {
      reply: `Adicionei uma **tela de proteção por senha** em **"${plan.customTitle}"**! A senha atual é **\`${pwd}\`** (pode pedir para trocar quando quiser).`,
      files: nextFiles,
      plan: { ...plan, includedModules: [...plan.includedModules.filter((m) => !m.includes('Senha')), 'Bloqueio por Senha'], thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  return null;
}

// =========================================================================
// B) COMPILADOR DE REGRAS EVENTO → AÇÃO ("quando eu clicar no botão vai acontecer isso e aquilo")
// =========================================================================
interface CompiledAction {
  summary: string;
  js: string;
  needsToast?: boolean;
  needsCounter?: boolean;
  needsAudio?: boolean;
  needsFx?: boolean;
}

function compileActionClause(rawClause: string): CompiledAction[] {
  const actions: CompiledAction[] = [];
  const norm = normalizePt(rawClause);
  const quoted = extractQuotedText(rawClause);

  // 1. Mensagem / aviso / popup / toast / notificação (sem window.alert!)
  if (/\b(mensagem|aviso|popup|modal|notificacao|toast|alerta|aparece(?:r)?\s+(?:um\s+|uma\s+)?(?:texto|frase|aviso|mensagem)|mostra(?:r)?\s+(?:um\s+|uma\s+)?(?:texto|frase|aviso|mensagem))\b/.test(norm)) {
    const fallbackText = rawClause.match(/(?:dizendo|escrito|texto|mensagem|aviso|frase)\s*[:\-]?\s*([^,.!]+)$/i)?.[1]?.trim();
    const msg = quoted || (fallbackText && fallbackText.length >= 2 ? fallbackText : 'Ação executada!');
    actions.push({
      summary: `mostrar aviso "${msg}"`,
      needsToast: true,
      js: `showForjaToast(${JSON.stringify(msg)});`,
    });
  }

  // 2. Cor aleatória / mudança de cor do fundo / texto / botão / tema
  if (/\b(cor\s+aleatori|fundo\s+aleatori|muda(?:r)?\s+de\s+cor\s+sozinh|arco\s*iris|aleatori[ao])\b/.test(norm) && /\b(cor|cores|fundo|tema|botao)\b/.test(norm)) {
    actions.push({
      summary: 'trocar para cor aleatória',
      js: `var _c='hsl('+Math.floor(Math.random()*360)+',80%,22%)';document.documentElement.style.background=_c;document.body.style.background=_c;document.body.style.color='#f8fafc';`,
    });
  } else {
    const col = findColor(norm);
    if (col) {
      if (/\b(texto|letra|letras|fonte)\b/.test(norm)) {
        actions.push({
          summary: `mudar cor do texto para ${col.label}`,
          js: `document.body.style.color=${JSON.stringify(col.main)};document.querySelectorAll('h1,h2,h3,p,span,div').forEach(function(el){el.style.color=${JSON.stringify(col.main)};});`,
        });
      } else if (/\b(botao|btn)\b/.test(norm) && !/\bfundo\b/.test(norm)) {
        actions.push({
          summary: `mudar cor do botão para ${col.label}`,
          js: `if(targetEl)targetEl.style.background=${JSON.stringify(col.main)};`,
        });
      } else {
        actions.push({
          summary: `mudar fundo/cor para ${col.label}`,
          js: `document.documentElement.style.background=${JSON.stringify(col.darkBg)};document.body.style.background=${JSON.stringify(col.darkBg)};document.body.style.backgroundImage='none';document.body.style.color=${col.label === 'branco' ? "'#0f172a'" : "'#f8fafc'"};`,
        });
      }
    }
  }

  // 3. Alternar modo escuro / claro
  if (/\b(modo\s+escuro|dark\s*mode|alterna(?:r)?\s+tema|troca(?:r)?\s+(?:o\s+)?tema|claro\s+e\s+escuro|escuro\s+e\s+claro)\b/.test(norm)) {
    actions.push({
      summary: 'alternar tema claro/escuro',
      js: `window.__fgDark=!window.__fgDark;document.body.style.background=window.__fgDark?'#09090b':'#ffffff';document.body.style.color=window.__fgDark?'#f8fafc':'#0f172a';`,
    });
  }

  // 4. Contador (+1 / +N / -1 / zerar)
  if (/\b(soma(?:r)?|aumenta(?:r)?\s+(?:o\s+)?(?:contador|numero|pontos?)|adiciona(?:r)?\s+(?:pontos?|\d+)|conta(?:r)?|contador|\+\s*\d+|subtrai|diminui(?:r)?\s+(?:o\s+)?contador|zera(?:r)?\s+(?:o\s+)?contador)\b/.test(norm)) {
    const isZero = /\bzera/.test(norm);
    const isSub = /\b(subtrai|tira|diminui)\b/.test(norm);
    const numM = norm.match(/\b(\d{1,5})\b/);
    const delta = isZero ? 0 : numM ? Number(numM[1]) : 1;
    if (isZero) {
      actions.push({ summary: 'zerar o contador', needsCounter: true, js: `updateForjaCounter(0, true);` });
    } else if (isSub) {
      actions.push({ summary: `subtrair ${delta} do contador`, needsCounter: true, js: `updateForjaCounter(-${delta}, false);` });
    } else {
      actions.push({ summary: `somar +${delta} no contador`, needsCounter: true, js: `updateForjaCounter(${delta}, false);` });
    }
  }

  // 5. Som / bipe / música / explosão (Web Audio API)
  if (/\b(som|bipe|beep|barulho|audio|musica|apito|explosao|fanfarra|moeda)\b/.test(norm)) {
    const kind = /explos/.test(norm) ? 'boom' : /vitor|fanfar/.test(norm) ? 'win' : /moeda|coin/.test(norm) ? 'coin' : 'beep';
    actions.push({
      summary: `tocar som (${kind})`,
      needsAudio: true,
      js: `playForjaSound(${JSON.stringify(kind)});`,
    });
  }

  // 6. Confete / partículas / tremer a tela / girar / piscar / zoom
  if (/\b(confete|particulas|fogos|estoura|explode)\b/.test(norm)) {
    actions.push({ summary: 'soltar confete', needsFx: true, js: `burstForjaConfetti();` });
  }
  if (/\b(treme|tremer|balanca|balancar|shake)\b/.test(norm)) {
    actions.push({
      summary: 'tremer a tela',
      js: `document.body.animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:360});`,
    });
  }
  if (/\b(gira|girar|roda|rodar|spin)\b/.test(norm)) {
    actions.push({
      summary: 'girar o botão',
      js: `if(targetEl)targetEl.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:550});`,
    });
  }
  if (/\b(pula|pular|zoom|cresce|pulsar|pulsa)\b/.test(norm)) {
    actions.push({
      summary: 'animar com zoom/pulso',
      js: `if(targetEl)targetEl.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:380});`,
    });
  }

  // 7. Mudar texto do próprio botão ou título
  if (/\b(muda(?:r)?|troca(?:r)?|altera(?:r)?)\s+(?:o\s+)?(?:texto|nome|titulo)\b/.test(norm) && quoted) {
    if (/\btitulo\b/.test(norm)) {
      actions.push({
        summary: `trocar título para "${quoted}"`,
        js: `var _h=document.querySelector('h1');if(_h)_h.textContent=${JSON.stringify(quoted)};document.title=${JSON.stringify(quoted)};`,
      });
    } else {
      actions.push({
        summary: `mudar texto do botão para "${quoted}"`,
        js: `if(targetEl)targetEl.textContent=${JSON.stringify(quoted)};`,
      });
    }
  }

  // 8. Esconder / sumir / desaparecer elemento
  if (/\b(esconde|esconder|some|sumir|desaparece|oculta|ocultar)\b/.test(norm)) {
    actions.push({
      summary: 'esconder o botão',
      js: `if(targetEl)targetEl.style.display='none';`,
    });
  }

  // 9. Falar em voz alta (TTS offline do navegador)
  if (/\b(fala|falar|ler\s+em\s+voz|voz\s+alta)\b/.test(norm)) {
    const speech = quoted || 'Olá! Ação executada com sucesso!';
    actions.push({
      summary: `falar em voz alta "${speech}"`,
      js: `if('speechSynthesis' in window){var _u=new SpeechSynthesisUtterance(${JSON.stringify(speech)});_u.lang='pt-BR';window.speechSynthesis.speak(_u);}`,
    });
  }

  // 10. Vibrar celular
  if (/\b(vibra|vibrar|vibracao)\b/.test(norm)) {
    actions.push({
      summary: 'vibrar o celular',
      js: `if(navigator.vibrate)navigator.vibrate([120,60,120]);`,
    });
  }

  // 11. Sorteio de número
  if (/\b(sorteia|sortear|numero\s+aleatorio|dado)\b/.test(norm)) {
    const mx = Number(norm.match(/\b(?:ate|a)\s*(\d{1,6})\b/)?.[1] || 100);
    actions.push({
      summary: `sortear número de 1 a ${mx}`,
      needsToast: true,
      js: `showForjaToast('Número sorteado: ' + (Math.floor(Math.random()*${Math.max(2, mx)})+1));`,
    });
  }

  // 12. Imprimir / copiar texto
  if (/\b(imprime|imprimir|print)\b/.test(norm)) {
    actions.push({ summary: 'abrir impressão', js: `window.print();` });
  }
  if (/\b(copia|copiar)\b/.test(norm)) {
    const txt = quoted || 'Copiado!';
    actions.push({
      summary: 'copiar texto',
      needsToast: true,
      js: `if(navigator.clipboard)navigator.clipboard.writeText(${JSON.stringify(txt)}).catch(function(){});showForjaToast('Copiado!');`,
    });
  }

  // 13. Abrir link seguro (apenas http/https)
  const urlMatch = rawClause.match(/https?:\/\/[^\s"'<>]+/i);
  if (urlMatch) {
    const cleanUrl = safeUrl(urlMatch[0]);
    if (cleanUrl) {
      actions.push({
        summary: `abrir link ${cleanUrl}`,
        js: `var _a=document.createElement('a');_a.href=${JSON.stringify(cleanUrl)};_a.target='_blank';_a.rel='noopener noreferrer';_a.click();`,
      });
    }
  }

  return actions;
}

function tryCompileEventRule(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): BehaviorCompileResult | null {
  const isEventPhrase =
    /\b(quando|se\s+(?:eu\s+)?(?:clicar|apertar|passar|tocar)|ao\s+(?:clicar|apertar|passar|tocar)|depois\s+de\s+\d+|a\s+cada\s+\d+)\b/.test(
      norm
    );
  if (!isEventPhrase) return null;

  // Detecta gatilho (trigger)
  const timerEveryMatch = norm.match(/\ba\s+cada\s+(\d{1,3})\s*(?:s|seg|segundos?)\b/);
  const timerAfterMatch = norm.match(/\bdepois\s+de\s+(\d{1,3})\s*(?:s|seg|segundos?)\b/);
  const keyMatch = norm.match(/\b(?:apertar|pressionar|tecla)\s+(?:a\s+tecla\s+)?(espaco|space|enter|esc|escape|seta\s+esquerda|seta\s+direita|seta\s+cima|seta\s+baixo|[a-z0-9])\b/);
  const isHover = /\b(passar\s+o\s+mouse|mouse\s+em\s+cima|hover)\b/.test(norm);
  const isDblClick = /\b(duplo\s+clique|clicar\s+duas\s+vezes|dois\s+cliques)\b/.test(norm);

  // Separa a parte de ação do gatilho
  let actionPart = raw;
  const splitIdx = raw.search(/\b(?:vai\s+acontecer|acontece|aconteça|faz|faça|ele\s+vai|ela\s+vai|ent[aã]o|muda|mudar|troca|trocar|mostra|mostrar|aparece|aparecer|toca|tocar|solta|soltar|soma|somar|aumenta|aumentar|esconde|esconder|treme|tremer|gira|girar|fala|falar|vibra|vibrar|sorteia|sortear|abre|abrir|alterna|alternar|imprime|copia|pula|pulsa|zera|zerar|:\s)/i);
  if (splitIdx > 0) {
    actionPart = raw.slice(splitIdx);
  }

  // Divide em múltiplas ações ("muda a cor, toca um som e solta confete")
  const rawClauses = actionPart
    .replace(/^(?:vai\s+acontecer(?:\s+isso)?|acontece(?:ra)?|ent[aã]o)\s*[:,-]?\s*/i, '')
    .split(/\s*(?:,|;|\be\s+depois\b|\bdepois\b|\be\s+tamb[eé]m\b|\be\b)\s*/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const compiled: CompiledAction[] = [];
  for (const cl of rawClauses) {
    const acts = compileActionClause(cl);
    compiled.push(...acts);
  }
  // Fallback: tenta compilar a frase inteira se não pegou por cláusulas
  if (compiled.length === 0) {
    compiled.push(...compileActionClause(raw));
  }

  if (compiled.length === 0) return null;

  const needsToast = compiled.some((a) => a.needsToast);
  const needsCounter = compiled.some((a) => a.needsCounter);
  const needsAudio = compiled.some((a) => a.needsAudio);
  const needsFx = compiled.some((a) => a.needsFx);

  const helperParts: string[] = [];
  if (needsToast) {
    helperParts.push(`function showForjaToast(msg){var t=document.getElementById('forjaToast');if(!t){t=document.createElement('div');t.id='forjaToast';t.style.cssText='position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2000;background:rgba(15,23,42,.92);color:#fff;padding:12px 20px;border-radius:12px;font:600 14px system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.35);transition:opacity .25s';document.body.appendChild(t);}t.textContent=msg;t.style.opacity='1';clearTimeout(window.__fgToastT);window.__fgToastT=setTimeout(function(){t.style.opacity='0';},2600);}`);
  }
  if (needsCounter) {
    helperParts.push(`function updateForjaCounter(delta,isSet){var c=document.getElementById('forjaEventCounter');if(!c){c=document.createElement('div');c.id='forjaEventCounter';c.style.cssText='position:fixed;top:16px;right:16px;z-index:1900;background:rgba(15,23,42,.88);color:#fff;padding:8px 14px;border-radius:999px;font:700 14px system-ui,sans-serif;font-variant-numeric:tabular-nums;box-shadow:0 6px 18px rgba(0,0,0,.25)';document.body.appendChild(c);}window.__fgCount=isSet?delta:(window.__fgCount||0)+delta;c.textContent='Contador: '+window.__fgCount;}`);
  }
  if (needsAudio) {
    helperParts.push(`function playForjaSound(k){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var a=new AC(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);var t=a.currentTime;if(k==='boom'){o.type='sawtooth';o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(40,t+.3);g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.start(t);o.stop(t+.34);}else if(k==='win'){o.type='triangle';o.frequency.setValueAtTime(523,t);o.frequency.setValueAtTime(659,t+.09);o.frequency.setValueAtTime(784,t+.18);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.start(t);o.stop(t+.36);}else if(k==='coin'){o.type='sine';o.frequency.setValueAtTime(880,t);o.frequency.setValueAtTime(1320,t+.07);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.22);}else{o.type='sine';o.frequency.setValueAtTime(560,t);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.start(t);o.stop(t+.15);}}catch(e){}}`);
  }
  if (needsFx) {
    helperParts.push(`function burstForjaConfetti(){var cols=['#ef4444','#f59e0b','#10b981','#3b82f6','#ec4899','#a855f7'];for(var i=0;i<36;i++){(function(){var p=document.createElement('div');p.style.cssText='position:fixed;z-index:2001;width:8px;height:8px;border-radius:2px;pointer-events:none;left:50%;top:50%;background:'+cols[i%cols.length];document.body.appendChild(p);var ang=Math.random()*Math.PI*2,dist=80+Math.random()*220;var dx=Math.cos(ang)*dist,dy=Math.sin(ang)*dist-60;p.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx+'px,'+(dy+140)+'px) rotate(360deg) scale(.4)',opacity:0}],{duration:900+Math.random()*400}).onfinish=function(){p.remove();};})();}}`);
  }

  const actionsJs = compiled.map((a) => a.js).join('\n  ');
  const ruleHash = Math.abs(raw.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 11));
  let bindingJs = '';
  let buttonHtml = '';
  let triggerDesc = '';

  if (timerEveryMatch) {
    const secs = Math.max(1, Math.min(120, Number(timerEveryMatch[1])));
    triggerDesc = `a cada ${secs} segundo(s)`;
    bindingJs = `setInterval(function(){var targetEl=null;\n  ${actionsJs}\n}, ${secs * 1000});`;
  } else if (timerAfterMatch) {
    const secs = Math.max(1, Math.min(120, Number(timerAfterMatch[1])));
    triggerDesc = `depois de ${secs} segundo(s)`;
    bindingJs = `setTimeout(function(){var targetEl=null;\n  ${actionsJs}\n}, ${secs * 1000});`;
  } else if (keyMatch) {
    const kRaw = keyMatch[1];
    const codeMap: Record<string, string> = {
      espaco: 'Space', space: 'Space', enter: 'Enter', esc: 'Escape', escape: 'Escape',
      'seta esquerda': 'ArrowLeft', 'seta direita': 'ArrowRight', 'seta cima': 'ArrowUp', 'seta baixo': 'ArrowDown',
    };
    const code = codeMap[kRaw] || (kRaw.length === 1 ? `Key${kRaw.toUpperCase()}` : kRaw);
    triggerDesc = `ao apertar a tecla "${kRaw}"`;
    bindingJs = `window.addEventListener('keydown',function(e){if(e.code===${JSON.stringify(code)}||e.key.toLowerCase()===${JSON.stringify(kRaw.toLowerCase())}){var targetEl=null;\n  ${actionsJs}\n}});`;
  } else {
    // Botão! Procura nome entre aspas no trecho antes da ação; se não existir nenhum botão na página, cria automaticamente!
    const triggerPart = raw.slice(0, splitIdx > 0 ? splitIdx : raw.length);
    const btnLabel = extractQuotedText(triggerPart) || 'Executar';
    const pos = parsePositionCss(norm);
    const evType = isHover ? 'mouseenter' : isDblClick ? 'dblclick' : 'click';
    triggerDesc = isHover
      ? `ao passar o mouse no botão "${btnLabel}"`
      : isDblClick
        ? `ao dar duplo clique no botão "${btnLabel}"`
        : `ao clicar no botão "${btnLabel}"`;

    const existingBtnMatch = /<button\b/i.test(files.singleHtml);
    const createNewBtn = !existingBtnMatch || /\b(cria|adiciona|coloca|bota|novo)\s+(?:um\s+)?bot[ãa]o\b/.test(norm) || Boolean(extractQuotedText(triggerPart));
    if (createNewBtn) {
      buttonHtml = `<button id="forjaEvBtn_${ruleHash}" type="button" style="position:fixed;${pos.css}z-index:994;background:${plan.theme.primary || '#2563eb'};color:#fff;border:none;border-radius:12px;padding:11px 20px;font:700 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.28);">${escapeHtml(btnLabel)}</button>`;
      bindingJs = `var _b=document.getElementById('forjaEvBtn_${ruleHash}');if(_b){_b.addEventListener('${evType}',function(){var targetEl=_b;\n  ${actionsJs}\n});}`;
    } else {
      bindingJs = `document.querySelectorAll('button, .btn').forEach(function(_b){_b.addEventListener('${evType}',function(){var targetEl=_b;\n  ${actionsJs}\n});});`;
    }
  }

  const snippet = `<!-- FORJA_RULE_${ruleHash}_START -->
${buttonHtml}
<script>(function(){
${helperParts.join('\n')}
${bindingJs}
})();</script>
<!-- FORJA_RULE_${ruleHash}_END -->`;

  const nextFiles: GeneratedFiles = {
    ...files,
    singleHtml: injectBeforeBodyClose(files.singleHtml, snippet),
    indexHtml: injectBeforeBodyClose(files.indexHtml, snippet),
  };

  const summaryList = compiled.map((a) => `**${a.summary}**`).join(' + ');
  const steps = makeSteps(
    'Regra interativa compilada',
    `Gatilho: ${triggerDesc} → ${compiled.map((a) => a.summary).join('; ')}.`,
    plan,
    t0
  );
  return {
    reply: `Pronto! Programei essa ação direto em **"${plan.customTitle}"**: ${triggerDesc} → ${summaryList}. Já pode testar na prévia ao lado!`,
    files: nextFiles,
    plan: {
      ...plan,
      includedModules: [...plan.includedModules, `Regra: ${triggerDesc}`].slice(-12),
      thinkingSteps: steps,
    },
    thinkingSteps: steps,
    quickReplies: ['Adiciona sistema de moedas e loja', 'Quando clicar solta confete e toca som', 'Desfaz'],
  };
}

export function tryCompileCustomBehaviorOrSystem(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): BehaviorCompileResult | null {
  // 1) Sistemas completos ("sistema de login", "moedas e loja", "ranking", "conquistas", "comentários", "sorteio", "senha")
  const sysRes = tryCompileSystem(raw, norm, files, plan, t0);
  if (sysRes) return sysRes;

  // 2) Regras dinâmicas Evento → Ação ("quando eu clicar no botão vai acontecer isso e aquilo")
  const evRes = tryCompileEventRule(raw, norm, files, plan, t0);
  if (evRes) return evRes;

  return null;
}
