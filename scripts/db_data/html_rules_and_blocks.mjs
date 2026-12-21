// Regras estruturais salvas no .db: "como começar o HTML até terminar"
// para arquivo único (index.html) e arquivos separados (index.html + style.css + script.js).

export const HTML_RULES = [
  [1, 'doctype_head', '1. Cabeçalho DOCTYPE e Metadados', 'Define HTML5, idioma pt-BR, codificação UTF-8 e viewport responsivo.',
    '<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>{{TITLE}}</title>\n  <style>\n{{CSS}}\n  </style>\n</head>',
    '<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>{{TITLE}}</title>\n  <link rel="stylesheet" href="style.css" />\n</head>'
  ],
  [2, 'css_tokens', '2. Tokens de Cor e Reset CSS', 'Inicia o CSS com box-sizing, fonte limpa e variáveis de tema dinâmicas.',
    ':root {\n  --primary: {{PRIMARY}};\n  --accent: {{ACCENT}};\n  --bg: {{BG}};\n  --surface: {{SURFACE}};\n  --text: {{TEXT}};\n}\n* { box-sizing: border-box; margin: 0; padding: 0; }',
    ':root {\n  --primary: {{PRIMARY}};\n  --accent: {{ACCENT}};\n  --bg: {{BG}};\n  --surface: {{SURFACE}};\n  --text: {{TEXT}};\n}\n* { box-sizing: border-box; margin: 0; padding: 0; }'
  ],
  [3, 'body_semantic', '3. Corpo Semântico', 'Insere a marcação principal acessível com suporte a sprites SVG e Base64.',
    '<body>\n{{HTML_BODY}}\n  <script>\n{{JS}}\n  </script>\n</body>\n</html>',
    '<body>\n{{HTML_BODY}}\n  <script src="script.js"></script>\n</body>\n</html>'
  ],
  [4, 'svg_data_uri', '4. Embutimento de Imagens em Código', 'Converte sprites e ilustrações em SVG inline ou data:image/svg+xml;base64 sem arquivos externos.',
    '<img src="data:image/svg+xml;base64,..." alt="sprite" />',
    '<img src="data:image/svg+xml;base64,..." alt="sprite" />'
  ],
  [5, 'js_bootstrap', '5. Inicialização Segura JS', 'Executa a lógica em escopo isolado (IIFE) após o DOM carregar, com Web Audio e localStorage opcionais.',
    '(function() { "use strict"; /* lógica */ })();',
    '(function() { "use strict"; /* lógica */ })();'
  ],
];

// Blocos modulares de código que o Compositor Dinâmico combina quando o pedido é híbrido/customizado
export const CODE_BLOCKS = [
  {
    block_key: 'BLOCK_LIST',
    title: 'Lista Interativa',
    keywords: 'lista compras itens tarefas checklist mercado treino receitas',
    css_snippet: `.mod-list-row{display:flex;gap:8px;margin-bottom:12px}.mod-list-items{list-style:none;display:grid;gap:8px}.mod-list-item{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:rgba(128,128,128,.08)}.mod-list-item label{display:flex;align-items:center;gap:10px;cursor:pointer;flex:1}.mod-done{text-decoration:line-through;opacity:.55}`,
    html_snippet: `<section class="mod-card"><h2>Lista Interativa</h2><div class="mod-list-row"><input id="mlInput" class="mod-input" placeholder="Adicionar item..." /><button id="mlAdd" class="mod-btn">Adicionar</button></div><ul id="mlItems" class="mod-list-items"></ul></section>`,
    js_snippet: `(()=>{const inp=document.getElementById('mlInput'),btn=document.getElementById('mlAdd'),ul=document.getElementById('mlItems');if(!ul)return;let items=JSON.parse(localStorage.getItem('forja_mod_list')||'["Item de exemplo 1","Item de exemplo 2"]');const save=()=>{localStorage.setItem('forja_mod_list',JSON.stringify(items));render();};const render=()=>{ul.innerHTML='';items.forEach((it,i)=>{const t=typeof it==='string'?{text:it,done:false}:it;const li=document.createElement('li');li.className='mod-list-item';li.innerHTML='<label><input type="checkbox" '+(t.done?'checked':'')+'><span class="'+(t.done?'mod-done':'')+'"></span></label><button class="mod-btn-ghost">Remover</button>';li.querySelector('span').textContent=t.text;li.querySelector('input').onchange=()=>{items[i]={text:t.text,done:!t.done};save();};li.querySelector('button').onclick=()=>{items.splice(i,1);save();};ul.appendChild(li);});};btn.onclick=()=>{if(!inp.value.trim())return;items.push({text:inp.value.trim(),done:false});inp.value='';save();};inp.onkeydown=e=>{if(e.key==='Enter')btn.click();};render();})();`,
  },
  {
    block_key: 'BLOCK_TIMER',
    title: 'Cronômetro Rápido',
    keywords: 'timer cronometro tempo pomodoro pausa descanso estudo',
    css_snippet: `.mod-timer-display{font-size:2.4rem;font-weight:700;font-variant-numeric:tabular-nums;text-align:center;margin:10px 0}.mod-timer-actions{display:flex;gap:8px;justify-content:center}`,
    html_snippet: `<section class="mod-card"><h2>Cronômetro</h2><div id="mtDisplay" class="mod-timer-display">00:00.0</div><div class="mod-timer-actions"><button id="mtStart" class="mod-btn">Iniciar</button><button id="mtPause" class="mod-btn-ghost">Pausar</button><button id="mtReset" class="mod-btn-ghost">Zerar</button></div></section>`,
    js_snippet: `(()=>{const disp=document.getElementById('mtDisplay');if(!disp)return;let ms=0,t=null;const fmt=v=>{const s=Math.floor(v/1000),m=Math.floor(s/60);return String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'.'+Math.floor((v%1000)/100);};document.getElementById('mtStart').onclick=()=>{if(t)return;const last=Date.now()-ms;t=setInterval(()=>{ms=Date.now()-last;disp.textContent=fmt(ms);},100);};document.getElementById('mtPause').onclick=()=>{clearInterval(t);t=null;};document.getElementById('mtReset').onclick=()=>{clearInterval(t);t=null;ms=0;disp.textContent='00:00.0';};})();`,
  },
  {
    block_key: 'BLOCK_CALC',
    title: 'Calculadora Compacta',
    keywords: 'calculadora calc conta soma matematica preco desconto',
    css_snippet: `.mod-calc-out{width:100%;text-align:right;font-size:1.5rem;font-weight:700;padding:12px;border-radius:10px;background:rgba(128,128,128,.08);margin-bottom:10px}.mod-calc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}`,
    html_snippet: `<section class="mod-card"><h2>Calculadora</h2><div id="mcOut" class="mod-calc-out">0</div><div id="mcGrid" class="mod-calc-grid"></div></section>`,
    js_snippet: `(()=>{const out=document.getElementById('mcOut'),g=document.getElementById('mcGrid');if(!g)return;let expr='';const keys=['7','8','9','/','4','5','6','*','1','2','3','-','C','0','=','+'];keys.forEach(k=>{const b=document.createElement('button');b.className=k==='='?'mod-btn':'mod-btn-ghost';b.textContent=k;b.onclick=()=>{if(k==='C'){expr='';out.textContent='0';return;}if(k==='='){try{const safe=expr.replace(/[^0-9+\\-*/.()]/g,'');const r=Function('"use strict";return ('+(safe||'0')+')')();expr=String(r);out.textContent=expr;}catch{out.textContent='Erro';expr='';}return;}expr+=k;out.textContent=expr;};g.appendChild(b);});})();`,
  },
  {
    block_key: 'BLOCK_NOTES',
    title: 'Anotações Locais',
    keywords: 'nota notas bloco anotacao texto diario rascunho',
    css_snippet: `.mod-notes-area{width:100%;min-height:130px;padding:12px;border-radius:10px;border:1px solid rgba(128,128,128,.25);background:transparent;color:inherit;resize:vertical;font-family:inherit}`,
    html_snippet: `<section class="mod-card"><h2>Anotações</h2><textarea id="mnArea" class="mod-notes-area" placeholder="Escreva suas notas (salvo automaticamente)..."></textarea></section>`,
    js_snippet: `(()=>{const a=document.getElementById('mnArea');if(!a)return;a.value=localStorage.getItem('forja_mod_notes')||'';a.oninput=()=>localStorage.setItem('forja_mod_notes',a.value);})();`,
  },
  {
    block_key: 'BLOCK_TABLE',
    title: 'Tabela de Registros',
    keywords: 'tabela planilha dados estoque alunos cardapio produtos registros',
    css_snippet: `.mod-table-wrap{overflow-x:auto}.mod-table{width:100%;border-collapse:collapse;font-size:.9rem}.mod-table th,.mod-table td{padding:9px 10px;border-bottom:1px solid rgba(128,128,128,.2);text-align:left}.mod-table-form{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}`,
    html_snippet: `<section class="mod-card"><h2>Tabela de Registros</h2><div class="mod-table-form"><input id="mtbName" class="mod-input" placeholder="Descrição" /><input id="mtbVal" class="mod-input" type="number" placeholder="Valor" style="max-width:120px" /><button id="mtbAdd" class="mod-btn">Incluir</button></div><div class="mod-table-wrap"><table class="mod-table"><thead><tr><th>Item</th><th>Valor</th><th></th></tr></thead><tbody id="mtbBody"></tbody></table></div></section>`,
    js_snippet: `(()=>{const b=document.getElementById('mtbBody'),n=document.getElementById('mtbName'),v=document.getElementById('mtbVal');if(!b)return;let rows=JSON.parse(localStorage.getItem('forja_mod_table')||'[{"name":"Registro A","val":"120"},{"name":"Registro B","val":"85"}]');const save=()=>{localStorage.setItem('forja_mod_table',JSON.stringify(rows));render();};const render=()=>{b.innerHTML='';rows.forEach((r,i)=>{const tr=document.createElement('tr');tr.innerHTML='<td></td><td></td><td><button class="mod-btn-ghost">Excluir</button></td>';tr.children[0].textContent=r.name;tr.children[1].textContent=r.val;tr.querySelector('button').onclick=()=>{rows.splice(i,1);save();};b.appendChild(tr);});};document.getElementById('mtbAdd').onclick=()=>{if(!n.value.trim())return;rows.push({name:n.value.trim(),val:v.value||'0'});n.value='';v.value='';save();};render();})();`,
  },
  {
    block_key: 'BLOCK_FORM',
    title: 'Formulário de Contato',
    keywords: 'formulario contato cadastro login usuario email mensagem reserva',
    css_snippet: `.mod-form{display:grid;gap:10px}.mod-form-msg{font-size:.88rem;color:#16a34a;font-weight:600}`,
    html_snippet: `<section class="mod-card"><h2>Formulário</h2><form id="mfForm" class="mod-form"><input class="mod-input" required placeholder="Seu nome" /><input class="mod-input" type="email" required placeholder="seu@email.com" /><textarea class="mod-input" rows="3" placeholder="Sua mensagem ou observação"></textarea><button class="mod-btn" type="submit">Enviar</button><div id="mfMsg" class="mod-form-msg"></div></form></section>`,
    js_snippet: `(()=>{const f=document.getElementById('mfForm'),m=document.getElementById('mfMsg');if(!f)return;f.onsubmit=e=>{e.preventDefault();m.textContent='Dados registrados localmente com sucesso!';f.reset();};})();`,
  },
  {
    block_key: 'BLOCK_CHART',
    title: 'Gráfico de Barras SVG',
    keywords: 'grafico graficos chart barra relatorio vendas financeiro painel',
    css_snippet: `.mod-chart{width:100%;height:auto;display:block}`,
    html_snippet: `<section class="mod-card"><h2>Gráfico SVG Dinâmico</h2><svg id="mchSvg" class="mod-chart" viewBox="0 0 420 170"></svg><div style="display:flex;justify-content:flex-end;margin-top:8px"><button id="mchRand" class="mod-btn-ghost">Atualizar dados</button></div></section>`,
    js_snippet: `(()=>{const s=document.getElementById('mchSvg');if(!s)return;const draw=()=>{const labels=['Seg','Ter','Qua','Qui','Sex','Sáb'];let html='';labels.forEach((l,i)=>{const v=20+Math.floor(Math.random()*95),x=24+i*64,y=135-v;html+='<rect x="'+x+'" y="'+y+'" width="40" height="'+v+'" rx="6" fill="var(--primary)" opacity="'+(0.65+(i%2)*0.3)+'"/><text x="'+(x+20)+'" y="156" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">'+l+'</text><text x="'+(x+20)+'" y="'+(y-6)+'" text-anchor="middle" font-size="11" fill="currentColor">'+v+'</text>';});s.innerHTML=html;};document.getElementById('mchRand').onclick=draw;draw();})();`,
  },
  {
    block_key: 'BLOCK_FAQ',
    title: 'Perguntas Frequentes',
    keywords: 'faq duvidas acordeao ajuda regras tutorial guia',
    css_snippet: `.mod-faq details{border-bottom:1px solid rgba(128,128,128,.2);padding:10px 0}.mod-faq summary{cursor:pointer;font-weight:600}.mod-faq p{margin-top:6px;opacity:.8;font-size:.92rem}`,
    html_snippet: `<section class="mod-card mod-faq"><h2>Perguntas Frequentes</h2><details><summary>Como os dados são salvos?</summary><p>Tudo fica salvo localmente no seu navegador sem precisar de API ou internet.</p></details><details><summary>Posso editar o código?</summary><p>Sim, altere o HTML, CSS e JavaScript diretamente no editor da Forja.</p></details><details><summary>As imagens usam arquivos externos?</summary><p>Não. Os gráficos são gerados em SVG inline e Data URI Base64.</p></details></section>`,
    js_snippet: ``,
  },
  {
    block_key: 'BLOCK_GALLERY',
    title: 'Galeria de Sprites SVG',
    keywords: 'galeria sprites catalogo fotos icones imagem svg base64',
    css_snippet: `.mod-gal{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px}.mod-gal-item{padding:12px;border-radius:10px;background:rgba(128,128,128,.08);text-align:center;font-size:.78rem}.mod-gal-item img{width:48px;height:48px;object-fit:contain;margin:0 auto 6px;display:block}`,
    html_snippet: `<section class="mod-card"><h2>Sprites em Código (SVG/Base64)</h2><div class="mod-gal"><div class="mod-gal-item"><img src="{{ASSET_dino_runner}}" alt="Dino"/><span>Dino</span></div><div class="mod-gal-item"><img src="{{ASSET_rocket_launch}}" alt="Foguete"/><span>Foguete</span></div><div class="mod-gal-item"><img src="{{ASSET_star_gold}}" alt="Estrela"/><span>Estrela</span></div><div class="mod-gal-item"><img src="{{ASSET_robot_head}}" alt="Robô"/><span>Robô</span></div></div></section>`,
    js_snippet: ``,
  },
];
