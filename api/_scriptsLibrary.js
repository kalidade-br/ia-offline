// Forja — Biblioteca de Scripts, Bookmarklets e Utilitários Raros ("1% do mundo")
// Pure ES Module — funciona 100% offline no navegador E na Vercel (/api/dev-ia.js).

function toBookmarklet(code) {
  const withoutComments = code
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const collapsed = withoutComments
    .replace(/\r?\n/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const wrapped = collapsed.startsWith('(') || collapsed.startsWith('!(')
    ? collapsed
    : `(()=>{${collapsed}})()`;
  return `javascript:${encodeURIComponent(wrapped)}`;
}

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const TOAST_HELPER = `const toast=(m)=>{const t=document.createElement('div');t.textContent=m;Object.assign(t.style,{position:'fixed',bottom:'20px',right:'20px',zIndex:2147483647,background:'#0f172a',color:'#f8fafc',padding:'10px 14px',borderRadius:'10px',font:'600 13px system-ui,sans-serif',boxShadow:'0 10px 30px rgba(0,0,0,.35)',maxWidth:'340px'});document.body.appendChild(t);setTimeout(()=>t.remove(),3200);};`;

const DL_HELPER = `const dl=(blob,name)=>{const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);};`;

export const SCRIPT_TEMPLATES = [
  {
    id: 'download-mp4',
    title: 'Baixar Vídeos (MP4 / WebM / MOV) da Página',
    category: 'Mídia & Download',
    filename: 'baixar-mp4.js',
    keywords: [
      'mp4', 'video', 'videos', 'webm', 'mov', 'baixar video', 'download video',
      'baixa um mp4', 'baixar mp4', 'salvar video', 'extrair video', 'pegar video',
    ],
    priority: 100,
    description:
      'Varre tags <video>, <source>, links diretos, histórico de rede (Performance API) e código-fonte da página em busca de arquivos .mp4/.webm/.mov. Abre um seletor flutuante e baixa o arquivo (ou abre em nova aba se o site bloquear CORS).',
    code: `(()=>{
  ${TOAST_HELPER}
  const exts=/\\.(mp4|webm|mov|m4v)(\\?[^"'\\s<>)]*)?$/i;
  const found=new Set();
  document.querySelectorAll('video,video source,source').forEach(el=>{
    ['src','currentSrc','data-src','data-video-url'].forEach(k=>{
      const v=el[k]||el.getAttribute?.(k);
      if(v&&!/^blob:/i.test(v))try{found.add(new URL(v,location.href).href);}catch{}
    });
  });
  document.querySelectorAll('a[href]').forEach(a=>{
    if(exts.test(a.href))found.add(a.href);
  });
  try{
    performance.getEntriesByType('resource').forEach(r=>{
      if(exts.test(r.name)||r.initiatorType==='video')found.add(r.name);
    });
  }catch{}
  const html=document.documentElement.innerHTML;
  const rx=/https?:\\/\\/[^"'\\s<>()]+?\\.(?:mp4|webm|mov|m4v)(?:\\?[^"'\\s<>()]*)?/gi;
  let m;while((m=rx.exec(html))!==null){found.add(m[0].replace(/\\\\u0026/g,'&').replace(/\\\\\\//g,'/'));}
  const list=[...found];
  if(!list.length){toast('Nenhum MP4/WebM direto encontrado. Tente dar play no vídeo ou use o sniffer HLS (.m3u8).');return;}
  const triggerDownload=async(url,idx)=>{
    const clean=(url.split('/').pop()||('video-'+idx+'.mp4')).split('?')[0];
    const name=/\\.(mp4|webm|mov|m4v)$/i.test(clean)?clean:'video-'+(idx+1)+'.mp4';
    toast('Tentando baixar '+name+'...');
    try{
      const r=await fetch(url,{credentials:'include'});
      if(!r.ok)throw new Error('HTTP '+r.status);
      const b=await r.blob();
      const ou=URL.createObjectURL(b);
      const a=document.createElement('a');a.href=ou;a.download=name;document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(ou),2000);
      toast('Download iniciado: '+name);
    }catch{
      const a=document.createElement('a');a.href=url;a.download=name;a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();
      toast('CORS bloqueou download direto — vídeo aberto em nova aba para salvar (Ctrl+S).');
    }
  };
  if(list.length===1){triggerDownload(list[0],0);return;}
  const box=document.createElement('div');
  Object.assign(box.style,{position:'fixed',top:'16px',right:'16px',zIndex:2147483647,width:'360px',maxHeight:'70vh',overflow:'auto',background:'#0f172a',color:'#f8fafc',padding:'14px',borderRadius:'14px',font:'13px system-ui,sans-serif',boxShadow:'0 16px 40px rgba(0,0,0,.45)'});
  const h=document.createElement('div');
  Object.assign(h.style,{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'10px',fontWeight:'700'});
  h.textContent=list.length+' vídeo(s) encontrado(s)';
  const x=document.createElement('button');x.textContent='✕';
  Object.assign(x.style,{background:'transparent',color:'#94a3b8',border:'none',cursor:'pointer',fontSize:'15px'});
  x.onclick=()=>box.remove();h.appendChild(x);box.appendChild(h);
  list.forEach((u,i)=>{
    const row=document.createElement('div');
    Object.assign(row.style,{display:'flex',gap:'6px',alignItems:'center',marginBottom:'8px',background:'#1e293b',padding:'8px',borderRadius:'8px'});
    const span=document.createElement('span');span.textContent=u.split('/').pop()?.split('?')[0]||u;span.title=u;
    Object.assign(span.style,{flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontSize:'12px'});
    const btn=document.createElement('button');btn.textContent='Baixar';
    Object.assign(btn.style,{background:'#10b981',color:'#fff',border:'none',borderRadius:'6px',padding:'5px 9px',fontSize:'11px',fontWeight:'700',cursor:'pointer'});
    btn.onclick=()=>triggerDownload(u,i);
    row.append(span,btn);box.appendChild(row);
  });
  document.body.appendChild(box);
})();`,
  },
  {
    id: 'download-html',
    title: 'Baixar HTML Completo da Página',
    category: 'Mídia & Download',
    filename: 'baixar-html.js',
    keywords: [
      'baixa o html', 'baixar html', 'download html', 'salvar html', 'html da pagina',
      'salvar pagina', 'baixa a pagina', 'copiar html da pagina', 'exportar html', 'snapshot html',
    ],
    priority: 100,
    description:
      'Serializa o DOM atual (incluindo alterações dinâmicas feitas por JavaScript) com <!DOCTYPE html> e baixa como arquivo .html com nome baseado no domínio e título.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const dt=document.doctype?'<!DOCTYPE '+document.doctype.name+'>\\n':'<!DOCTYPE html>\\n';
  const html=dt+document.documentElement.outerHTML;
  const slug=(location.hostname+'-'+(document.title||'pagina')).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
  const file=(slug||'pagina')+'.html';
  dl(new Blob([html],{type:'text/html;charset=utf-8'}),file);
  toast('HTML salvo: '+file+' ('+(html.length/1024).toFixed(1)+' KB)');
})();`,
  },
  {
    id: 'download-m3u8',
    title: 'Detectar Streams HLS (.m3u8 / .mpd) + Comando FFmpeg',
    category: 'Mídia & Download',
    filename: 'detector-m3u8.js',
    keywords: ['m3u8', 'hls', 'mpd', 'stream', 'ffmpeg', 'live', 'streaming'],
    priority: 95,
    description:
      'Encontra URLs de stream HLS (.m3u8) e DASH (.mpd) na página e na Performance API, gerando comandos ffmpeg prontos para copiar.',
    code: `(()=>{
  ${TOAST_HELPER}
  const rx=/\\.(m3u8|mpd|ts)(\\?[^"'\\s<>)]*)?$/i;
  const found=new Set();
  try{performance.getEntriesByType('resource').forEach(r=>{if(rx.test(r.name))found.add(r.name);});}catch{}
  const src=document.documentElement.innerHTML;
  const mRx=/https?:\\/\\/[^"'\\s<>()]+?\\.(?:m3u8|mpd)(?:\\?[^"'\\s<>()]*)?/gi;
  let m;while((m=mRx.exec(src))!==null){found.add(m[0].replace(/\\\\u0026/g,'&').replace(/\\\\\\//g,'/'));}
  const list=[...found];
  if(!list.length){toast('Nenhum stream .m3u8/.mpd encontrado ainda. Recarregue com DevTools ou dê play.');return;}
  const out=list.map((u,i)=>'# Stream '+(i+1)+'\\n'+u+'\\nffmpeg -i "'+u+'" -c copy video_'+(i+1)+'.mp4').join('\\n\\n');
  navigator.clipboard?.writeText(out).catch(()=>{});
  const blob=new Blob([out],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='streams-ffmpeg.txt';a.click();
  toast(list.length+' stream(s) copiado(s) e salvo(s) em streams-ffmpeg.txt!');
})();`,
  },
  {
    id: 'download-images',
    title: 'Galeria e Download de Todas as Imagens da Página',
    category: 'Mídia & Download',
    filename: 'baixar-imagens.js',
    keywords: ['baixar imagens', 'todas as imagens', 'extrair imagens', 'salvar fotos', 'download imagens', 'galeria de imagens'],
    priority: 90,
    description:
      'Coleta <img>, srcset, data-src e CSS background-image, abre uma galeria flutuante para baixar individualmente ou exportar a lista JSON.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const set=new Set();
  const add=u=>{if(!u||/^data:image\\/gif;base64,R0lGOD/.test(u))return;try{set.add(new URL(u,location.href).href);}catch{}};
  document.querySelectorAll('img').forEach(img=>{
    add(img.currentSrc||img.src||img.getAttribute('data-src'));
    (img.getAttribute('srcset')||'').split(',').forEach(s=>add(s.trim().split(' ')[0]));
  });
  document.querySelectorAll('*').forEach(el=>{
    const bg=getComputedStyle(el).backgroundImage;
    const m=bg&&bg.match(/url\\(["']?([^"')]+)["']?\\)/i);
    if(m)add(m[1]);
  });
  const imgs=[...set];
  if(!imgs.length){toast('Nenhuma imagem encontrada.');return;}
  dl(new Blob([JSON.stringify(imgs,null,2)],{type:'application/json'}),'imagens-pagina.json');
  toast(imgs.length+' imagem(ns) encontrada(s)! Lista salva em imagens-pagina.json');
})();`,
  },
  {
    id: 'download-svgs',
    title: 'Extrair Todos os SVGs Inline em Arquivos .svg',
    category: 'Mídia & Download',
    filename: 'extrair-svgs.js',
    keywords: ['extrair svg', 'baixar svg', 'svgs da pagina', 'salvar icone', 'pegar svg'],
    priority: 90,
    description: 'Localiza todos os <svg> inline da página e abre um painel para baixar ou copiar cada código SVG puro.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const svgs=[...document.querySelectorAll('svg')];
  if(!svgs.length){toast('Nenhum SVG inline encontrado.');return;}
  const ser=new XMLSerializer();
  const items=svgs.map((s,i)=>{const c=s.cloneNode(true);if(!c.getAttribute('xmlns'))c.setAttribute('xmlns','http://www.w3.org/2000/svg');return{name:'icone-'+(i+1)+'.svg',code:ser.serializeToString(c)};});
  const panel=document.createElement('div');
  Object.assign(panel.style,{position:'fixed',inset:'24px',zIndex:2147483647,background:'#0f172a',color:'#fff',borderRadius:'16px',padding:'16px',overflow:'auto',font:'13px system-ui,sans-serif',boxShadow:'0 24px 60px rgba(0,0,0,.55)'});
  const head=document.createElement('div');
  Object.assign(head.style,{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px'});
  head.innerHTML='<strong>'+items.length+' SVG(s) encontrados</strong>';
  const close=document.createElement('button');close.textContent='Fechar';
  Object.assign(close.style,{background:'#334155',color:'#fff',border:'none',borderRadius:'8px',padding:'6px 12px',cursor:'pointer'});
  close.onclick=()=>panel.remove();head.appendChild(close);panel.appendChild(head);
  const grid=document.createElement('div');
  Object.assign(grid.style,{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))',gap:'10px'});
  items.forEach(it=>{
    const card=document.createElement('div');
    Object.assign(card.style,{background:'#1e293b',borderRadius:'10px',padding:'10px',display:'flex',flexDirection:'column',alignItems:'center',gap:'8px'});
    const prev=document.createElement('img');prev.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(it.code);
    Object.assign(prev.style,{width:'48px',height:'48px',objectFit:'contain',background:'#fff',borderRadius:'6px',padding:'4px'});
    const btn=document.createElement('button');btn.textContent='Baixar';
    Object.assign(btn.style,{width:'100%',background:'#2563eb',color:'#fff',border:'none',borderRadius:'6px',padding:'5px',fontSize:'11px',cursor:'pointer'});
    btn.onclick=()=>dl(new Blob([it.code],{type:'image/svg+xml'}),it.name);
    card.append(prev,btn);grid.appendChild(card);
  });
  panel.appendChild(grid);document.body.appendChild(panel);
})();`,
  },
  {
    id: 'download-audio',
    title: 'Baixar Áudios (MP3 / WAV / OGG / M4A) da Página',
    category: 'Mídia & Download',
    filename: 'baixar-audio.js',
    keywords: ['mp3', 'audio', 'audios', 'musica', 'som da pagina', 'baixar audio', 'wav', 'ogg', 'podcast'],
    priority: 92,
    description: 'Encontra tags <audio>, <source>, links diretos e requisições de áudio carregadas pela página.',
    code: `(()=>{
  ${TOAST_HELPER}
  const rx=/\\.(mp3|wav|ogg|m4a|flac|aac)(\\?[^"'\\s<>)]*)?$/i;
  const set=new Set();
  document.querySelectorAll('audio,audio source,source').forEach(el=>{const v=el.currentSrc||el.src||el.getAttribute?.('src');if(v)try{set.add(new URL(v,location.href).href);}catch{}});
  document.querySelectorAll('a[href]').forEach(a=>{if(rx.test(a.href))set.add(a.href);});
  try{performance.getEntriesByType('resource').forEach(r=>{if(rx.test(r.name))set.add(r.name);});}catch{}
  const list=[...set];
  if(!list.length){toast('Nenhum áudio direto encontrado nesta página.');return;}
  list.forEach((u,i)=>{const a=document.createElement('a');a.href=u;a.download='audio-'+(i+1)+'.mp3';a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();});
  toast(list.length+' áudio(s) localizado(s) e aberto(s) para salvar!');
})();`,
  },
  {
    id: 'download-docs',
    title: 'Listar e Baixar Todos os PDFs / Docs / ZIPs',
    category: 'Mídia & Download',
    filename: 'listar-documentos.js',
    keywords: ['pdf', 'pdfs', 'zip', 'docx', 'xlsx', 'baixar pdf', 'todos os arquivos', 'documentos da pagina'],
    priority: 88,
    description: 'Encontra todos os links para PDF, Word, Excel, CSV, TXT e arquivos compactados ZIP/RAR.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const rx=/\\.(pdf|doc|docx|xls|xlsx|ppt|pptx|csv|zip|rar|7z|txt)(\\?.*)?$/i;
  const links=[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>rx.test(h)))];
  if(!links.length){toast('Nenhum documento (PDF/ZIP/DOC) encontrado.');return;}
  navigator.clipboard?.writeText(links.join('\\n')).catch(()=>{});
  dl(new Blob([links.join('\\n')],{type:'text/plain;charset=utf-8'}),'documentos-encontrados.txt');
  toast(links.length+' documento(s) salvos em documentos-encontrados.txt!');
})();`,
  },
  {
    id: 'export-tables-csv',
    title: 'Exportar Todas as Tabelas HTML para CSV (Excel)',
    category: 'Extração & Dados',
    filename: 'tabelas-para-csv.js',
    keywords: ['tabela', 'tabelas', 'csv', 'excel', 'planilha', 'exportar tabela', 'baixar tabela'],
    priority: 92,
    description: 'Converte todas as tags <table> da página para arquivos .csv com BOM UTF-8 (acentos funcionam direto no Excel).',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const tables=[...document.querySelectorAll('table')];
  if(!tables.length){toast('Nenhuma tabela <table> encontrada.');return;}
  tables.forEach((t,idx)=>{
    const rows=[...t.querySelectorAll('tr')].map(tr=>
      [...tr.querySelectorAll('th,td')].map(cell=>'"'+cell.innerText.replace(/\\s+/g,' ').trim().replace(/"/g,'""')+'"').join(';')
    ).join('\\n');
    dl(new Blob(['\\uFEFF'+rows],{type:'text/csv;charset=utf-8'}),'tabela-'+(idx+1)+'.csv');
  });
  toast(tables.length+' tabela(s) exportada(s) em CSV (separador ; para Excel PT-BR)!');
})();`,
  },
  {
    id: 'extract-links',
    title: 'Extrair Todos os Links da Página (JSON / TXT)',
    category: 'Extração & Dados',
    filename: 'extrair-links.js',
    keywords: ['extrair links', 'todos os links', 'pegar links', 'listar urls', 'urls da pagina', 'links externos'],
    priority: 85,
    description: 'Separa links internos e externos, remove duplicatas e baixa relatório JSON.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const all=[...document.querySelectorAll('a[href]')].map(a=>({text:(a.innerText||a.title||'').trim().slice(0,80),href:a.href}));
  const seen=new Set();
  const uniq=all.filter(l=>{if(!/^https?:/.test(l.href)||seen.has(l.href))return false;seen.add(l.href);return true;});
  const data={url:location.href,total:uniq.length,internos:uniq.filter(l=>new URL(l.href).hostname===location.hostname),externos:uniq.filter(l=>new URL(l.href).hostname!==location.hostname)};
  dl(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'links-pagina.json');
  toast(data.total+' link(s) únicos exportados ('+data.internos.length+' internos, '+data.externos.length+' externos).');
})();`,
  },
  {
    id: 'extract-contacts',
    title: 'Extrair E-mails, Telefones e Redes Sociais',
    category: 'Extração & Dados',
    filename: 'extrair-contatos.js',
    keywords: ['extrair email', 'emails', 'telefones', 'whatsapp', 'contatos', 'redes sociais', 'pegar email'],
    priority: 88,
    description: 'Usa regex no texto e links da página para capturar e-mails, telefones/WhatsApp e perfis sociais.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const txt=document.body.innerText+'\\n'+[...document.querySelectorAll('a[href]')].map(a=>a.href).join('\\n');
  const emails=[...new Set(txt.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}/g)||[])];
  const phones=[...new Set(txt.match(/(?:\\+?55\\s?)?(?:\\(?\\d{2}\\)?\\s?)?9?\\d{4}[-.\\s]?\\d{4}/g)||[])];
  const socials=[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>/(instagram|facebook|linkedin|github|youtube|tiktok|x\\.com|twitter|wa\\.me|t\\.me)/i.test(h)))];
  const out={url:location.href,emails,phones,socials};
  navigator.clipboard?.writeText(JSON.stringify(out,null,2)).catch(()=>{});
  dl(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}),'contatos-pagina.json');
  toast(emails.length+' e-mail(s), '+phones.length+' telefone(s), '+socials.length+' rede(s) copiados!');
})();`,
  },
  {
    id: 'unlock-copy',
    title: 'Desbloquear Copiar, Colar, Selecionar e Botão Direito',
    category: 'Desbloqueio & Controle',
    filename: 'desbloquear-copia.js',
    keywords: ['desbloquear', 'copiar texto', 'botao direito', 'selecionar texto', 'ctrl+c', 'copy paste', 'bloquear copia', 'liberar copia'],
    priority: 95,
    description: 'Remove travas CSS user-select:none, limpa handlers oncopy/oncontextmenu e intercepta bloqueios em capture phase.',
    code: `(()=>{
  ${TOAST_HELPER}
  const s=document.createElement('style');
  s.textContent='*,*::before,*::after{-webkit-user-select:text!important;user-select:text!important;}';
  document.head.appendChild(s);
  ['copy','cut','paste','contextmenu','selectstart','dragstart','mousedown'].forEach(ev=>{
    document.addEventListener(ev,e=>e.stopPropagation(),true);
    window.addEventListener(ev,e=>e.stopPropagation(),true);
  });
  document.querySelectorAll('*').forEach(el=>{
    ['oncopy','oncut','onpaste','oncontextmenu','onselectstart'].forEach(h=>{if(el[h])el[h]=null;});
  });
  document.oncontextmenu=document.oncopy=document.onselectstart=null;
  toast('Seleção, Ctrl+C e botão direito desbloqueados!');
})();`,
  },
  {
    id: 'remove-overlays',
    title: 'Remover Popups, Overlays e Destravar Scroll',
    category: 'Desbloqueio & Controle',
    filename: 'remover-overlays.js',
    keywords: ['popup', 'popups', 'overlay', 'modal travado', 'cookie', 'destravar scroll', 'remover aviso', 'paywall', 'fechar modal'],
    priority: 92,
    description: 'Remove elementos fixed/sticky que cobrem a tela inteira e restaura overflow:auto no html e body.',
    code: `(()=>{
  ${TOAST_HELPER}
  let removed=0;
  document.querySelectorAll('*').forEach(el=>{
    const cs=getComputedStyle(el);
    if((cs.position==='fixed'||cs.position==='sticky')&&parseInt(cs.zIndex,10)>=50){
      const r=el.getBoundingClientRect();
      const big=r.width>innerWidth*0.5&&r.height>innerHeight*0.4;
      const cookieHint=/cookie|consent|lgpd|gdpr|modal|overlay|backdrop|popup/i.test(el.id+' '+el.className);
      if(big||cookieHint){el.remove();removed++;}
    }
  });
  [document.documentElement,document.body].forEach(n=>{
    n.style.setProperty('overflow','auto','important');
    n.style.setProperty('position','static','important');
    n.style.setProperty('filter','none','important');
  });
  toast('Overlays removidos: '+removed+' · Scroll destravado!');
})();`,
  },
  {
    id: 'video-speed-controller',
    title: 'Controlador de Velocidade de Vídeo (0.25x–16x) + PiP',
    category: 'Vídeo & Áudio',
    filename: 'velocidade-video.js',
    keywords: ['velocidade do video', 'acelerar video', 'speed', 'picture in picture', 'pip', 'slow motion', 'youtube speed', '16x'],
    priority: 95,
    description: 'Adiciona uma barra flutuante minimalista com velocidade 0.25x a 16x, Picture-in-Picture, Loop, Mudo e atalhos [ / ].',
    code: `(()=>{
  ${TOAST_HELPER}
  const id='forja-vctrl';document.getElementById(id)?.remove();
  const getV=()=>[...document.querySelectorAll('video')].sort((a,b)=>(b.clientWidth*b.clientHeight)-(a.clientWidth*a.clientHeight))[0];
  if(!getV()){toast('Nenhum <video> encontrado nesta página.');return;}
  const bar=document.createElement('div');bar.id=id;
  Object.assign(bar.style,{position:'fixed',bottom:'18px',left:'50%',transform:'translateX(-50%)',zIndex:2147483647,display:'flex',gap:'6px',alignItems:'center',background:'rgba(15,23,42,.92)',color:'#fff',padding:'8px 12px',borderRadius:'999px',font:'600 12px system-ui,sans-serif',boxShadow:'0 10px 30px rgba(0,0,0,.4)'});
  const lbl=document.createElement('span');lbl.textContent='1.0x';
  const setRate=r=>{const v=getV();if(!v)return;const c=Math.max(0.25,Math.min(16,Number(r.toFixed(2))));v.playbackRate=c;lbl.textContent=c+'x';};
  const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;Object.assign(b.style,{background:'#334155',color:'#fff',border:'none',borderRadius:'999px',padding:'4px 9px',cursor:'pointer',fontSize:'11px',fontWeight:'600'});b.onclick=fn;return b;};
  bar.append(mk('-',()=>setRate((getV()?.playbackRate||1)-0.25)),lbl,mk('+',()=>setRate((getV()?.playbackRate||1)+0.25)),mk('2x',()=>setRate(2)),mk('3x',()=>setRate(3)),mk('1x',()=>setRate(1)),mk('PiP',async()=>{const v=getV();if(v){v.disablePictureInPicture=false;try{document.pictureInPictureElement?await document.exitPictureInPicture():await v.requestPictureInPicture();}catch{toast('PiP não permitido aqui.');}}}),mk('Loop',()=>{const v=getV();if(v){v.loop=!v.loop;toast('Loop: '+(v.loop?'ON':'OFF'));}}),mk('✕',()=>bar.remove()));
  document.body.appendChild(bar);
  toast('Controlador de vídeo ativo! Atalhos rápidos na barra.');
})();`,
  },
  {
    id: 'video-screenshot',
    title: 'Capturar Frame / Print do Vídeo em PNG',
    category: 'Vídeo & Áudio',
    filename: 'frame-video-png.js',
    keywords: ['print do video', 'frame do video', 'capturar frame', 'screenshot video', 'foto do video'],
    priority: 88,
    description: 'Desenha o frame atual do maior <video> da página em um <canvas> e baixa como imagem PNG em resolução nativa.',
    code: `(()=>{
  ${TOAST_HELPER}
  const v=[...document.querySelectorAll('video')].sort((a,b)=>(b.videoWidth*b.videoHeight)-(a.videoWidth*a.videoHeight))[0];
  if(!v||!v.videoWidth){toast('Nenhum vídeo reproduzido encontrado.');return;}
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
  c.getContext('2d').drawImage(v,0,0,c.width,c.height);
  try{
    c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='frame-'+Math.floor(v.currentTime)+'s.png';a.click();toast('Frame salvo: '+c.width+'×'+c.height+'px');});
  }catch{toast('Este site bloqueou leitura de pixel (CORS) no canvas do vídeo.');}
})();`,
  },
  {
    id: 'video-mirror',
    title: 'Espelhar Vídeo (Horizontal / Vertical) + Filtros',
    category: 'Vídeo & Áudio',
    filename: 'espelhar-video.js',
    keywords: ['espelhar video', 'inverter video', 'flip video', 'mirror video'],
    priority: 84,
    description: 'Alterna espelhamento horizontal (ótimo para tutoriais de dança, violão e aulas) e brilho em todos os vídeos.',
    code: `(()=>{
  ${TOAST_HELPER}
  window.__forjaFlip=!window.__forjaFlip;
  document.querySelectorAll('video').forEach(v=>{v.style.transform=window.__forjaFlip?'scaleX(-1)':'none';});
  toast(window.__forjaFlip?'Vídeo espelhado horizontalmente!':'Vídeo voltou ao normal.');
})();`,
  },
  {
    id: 'live-edit-page',
    title: 'Editor Ao Vivo da Página (Editar Qualquer Texto)',
    category: 'Edição & Visual',
    filename: 'editar-pagina.js',
    keywords: ['editar pagina', 'editar qualquer texto', 'designmode', 'contenteditable', 'alterar site'],
    priority: 90,
    description: 'Ativa document.designMode para você clicar e editar qualquer texto de qualquer site na hora.',
    code: `(()=>{
  ${TOAST_HELPER}
  const on=document.designMode!=='on';
  document.designMode=on?'on':'off';
  document.body.contentEditable=on?'true':'false';
  toast(on?'Modo edição ATIVO! Clique em qualquer texto para editar.':'Modo edição desativado.');
})();`,
  },
  {
    id: 'force-dark-mode',
    title: 'Modo Escuro Forçado Inteligente',
    category: 'Edição & Visual',
    filename: 'modo-escuro-forcado.js',
    keywords: ['modo escuro', 'dark mode', 'inverter cores', 'escurecer site', 'forcar escuro'],
    priority: 86,
    description: 'Aplica tema escuro em qualquer site claro preservando imagens, vídeos, canvas e SVGs coloridos.',
    code: `(()=>{
  ${TOAST_HELPER}
  const id='forja-dark-style';
  const old=document.getElementById(id);
  if(old){old.remove();toast('Modo escuro forçado desativado.');return;}
  const s=document.createElement('style');s.id=id;
  s.textContent='html{filter:invert(1) hue-rotate(180deg)!important;background:#111!important;}img,video,canvas,picture,iframe,[style*="background-image"]{filter:invert(1) hue-rotate(180deg)!important;}';
  document.head.appendChild(s);
  toast('Modo escuro inteligente ativado! Execute novamente para desligar.');
})();`,
  },
  {
    id: 'auto-scroll',
    title: 'Auto-Scroll Suave (Leitura Automática)',
    category: 'Automação',
    filename: 'auto-scroll.js',
    keywords: ['auto scroll', 'rolar sozinho', 'rolagem automatica', 'scroll automatico', 'descer pagina'],
    priority: 88,
    description: 'Rola a página suavemente com barra flutuante de Play/Pause e velocidade ajustável.',
    code: `(()=>{
  ${TOAST_HELPER}
  const id='forja-scroll';document.getElementById(id)?.remove();
  if(window.__forjaScrollTimer){clearInterval(window.__forjaScrollTimer);window.__forjaScrollTimer=null;}
  let on=true,speed=2;
  const bar=document.createElement('div');bar.id=id;
  Object.assign(bar.style,{position:'fixed',bottom:'18px',right:'18px',zIndex:2147483647,display:'flex',gap:'6px',alignItems:'center',background:'#0f172a',color:'#fff',padding:'8px 12px',borderRadius:'12px',font:'600 12px system-ui,sans-serif',boxShadow:'0 10px 28px rgba(0,0,0,.4)'});
  const btn=document.createElement('button');btn.textContent='Pausar';
  Object.assign(btn.style,{background:'#2563eb',color:'#fff',border:'none',borderRadius:'7px',padding:'4px 10px',cursor:'pointer'});
  btn.onclick=()=>{on=!on;btn.textContent=on?'Pausar':'Rolar';};
  const rng=document.createElement('input');rng.type='range';rng.min='1';rng.max='15';rng.value=String(speed);rng.oninput=()=>speed=Number(rng.value);
  const x=document.createElement('button');x.textContent='✕';Object.assign(x.style,{background:'transparent',color:'#94a3b8',border:'none',cursor:'pointer'});
  x.onclick=()=>{clearInterval(window.__forjaScrollTimer);bar.remove();};
  bar.append(btn,rng,x);document.body.appendChild(bar);
  window.__forjaScrollTimer=setInterval(()=>{if(on)window.scrollBy(0,speed);},20);
  toast('Auto-scroll ativo!');
})();`,
  },
  {
    id: 'auto-clicker',
    title: 'Auto-Clicker com Escolha de Alvo e Atalho (F8)',
    category: 'Automação',
    filename: 'auto-clicker.js',
    keywords: ['auto click', 'autoclick', 'auto clicker', 'clicar sozinho', 'clique automatico', 'clicar repetido'],
    priority: 92,
    description: 'Clique no elemento alvo desejado, defina intervalo em ms e aperte F8 a qualquer momento para ligar/desligar.',
    code: `(()=>{
  ${TOAST_HELPER}
  let target=null,timer=null,clicks=0;
  const ms=parseInt(prompt('Intervalo entre cliques em ms (ex.: 500):','500')||'500',10)||500;
  toast('Clique agora no botão/elemento que deseja clicar automaticamente (ou ESC para cancelar).');
  const pick=e=>{
    e.preventDefault();e.stopPropagation();
    target=e.target;
    document.removeEventListener('click',pick,true);
    target.style.outline='3px solid #10b981';
    timer=setInterval(()=>{target.click();clicks++;},Math.max(50,ms));
    toast('Auto-clicker ATIVO ('+ms+'ms). Aperte F8 para parar!');
  };
  document.addEventListener('click',pick,true);
  const stop=e=>{
    if(e.key==='F8'||e.key==='Escape'){
      clearInterval(timer);document.removeEventListener('click',pick,true);
      if(target)target.style.outline='';
      document.removeEventListener('keydown',stop);
      toast('Auto-clicker parado ('+clicks+' cliques).');
    }
  };
  document.addEventListener('keydown',stop);
})();`,
  },
  {
    id: 'reveal-passwords',
    title: 'Revelar / Ocultar Campos de Senha',
    category: 'Dev & Auditoria',
    filename: 'revelar-senhas.js',
    keywords: ['revelar senha', 'mostrar senha', 'ver senha', 'password', 'campo de senha'],
    priority: 92,
    description: 'Alterna todos os inputs type="password" para type="text" (e vice-versa) na página atual.',
    code: `(()=>{
  ${TOAST_HELPER}
  const fields=[...document.querySelectorAll('input[type="password"],input[data-forja-pw="1"]')];
  if(!fields.length){toast('Nenhum campo de senha encontrado.');return;}
  let shown=0;
  fields.forEach(i=>{
    if(i.type==='password'){i.type='text';i.dataset.forjaPw='1';shown++;}
    else{i.type='password';delete i.dataset.forjaPw;}
  });
  toast(shown>0?shown+' senha(s) revelada(s)!':'Senhas ocultadas novamente.');
})();`,
  },
  {
    id: 'export-storage',
    title: 'Exportar Cookies, LocalStorage e SessionStorage (JSON)',
    category: 'Dev & Auditoria',
    filename: 'exportar-storage.js',
    keywords: ['cookies', 'localstorage', 'sessionstorage', 'exportar cookies', 'armazenamento', 'storage json'],
    priority: 90,
    description: 'Salva todos os cookies acessíveis via JS, localStorage e sessionStorage do domínio em JSON.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const dump=s=>{const o={};for(let i=0;i<s.length;i++){const k=s.key(i);o[k]=s.getItem(k);}return o;};
  const cookies=Object.fromEntries((document.cookie||'').split(';').filter(Boolean).map(p=>{const [k,...v]=p.trim().split('=');return[k,v.join('=')];}));
  const data={url:location.href,timestamp:new Date().toISOString(),cookies,localStorage:dump(localStorage),sessionStorage:dump(sessionStorage)};
  dl(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),location.hostname+'-storage.json');
  toast('Storage exportado ('+Object.keys(data.localStorage).length+' local, '+Object.keys(cookies).length+' cookies).');
})();`,
  },
  {
    id: 'css-inspector',
    title: 'Inspetor de Cores, Fontes e Medidas (CSS Hover)',
    category: 'Dev & Auditoria',
    filename: 'inspetor-css.js',
    keywords: ['inspetor css', 'conta gotas', 'pegar cor', 'inspecionar fonte', 'medir elemento', 'color picker'],
    priority: 92,
    description: 'Passe o mouse em qualquer elemento para ver tag, dimensões, fonte, cor e padding. Clique para copiar o seletor CSS.',
    code: `(()=>{
  ${TOAST_HELPER}
  const id='forja-insp-hud';document.getElementById(id)?.remove();
  const hud=document.createElement('div');hud.id=id;
  Object.assign(hud.style,{position:'fixed',top:'12px',left:'12px',zIndex:2147483647,background:'rgba(15,23,42,.95)',color:'#f8fafc',padding:'10px 12px',borderRadius:'10px',font:'12px/1.5 ui-monospace,monospace',pointerEvents:'none',boxShadow:'0 10px 28px rgba(0,0,0,.45)',maxWidth:'320px'});
  const box=document.createElement('div');
  Object.assign(box.style,{position:'fixed',zIndex:2147483646,border:'2px solid #38bdf8',background:'rgba(56,189,248,.14)',pointerEvents:'none'});
  document.body.append(box,hud);
  let last=null;
  const move=e=>{
    const el=document.elementFromPoint(e.clientX,e.clientY);if(!el||el===hud||el===box)return;last=el;
    const r=el.getBoundingClientRect(),cs=getComputedStyle(el);
    Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    hud.textContent=el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+' · '+Math.round(r.width)+'×'+Math.round(r.height)+'px\\nCor: '+cs.color+' | Fundo: '+cs.backgroundColor+'\\nFonte: '+cs.fontSize+' '+cs.fontFamily.split(',')[0]+'\\nClique: copiar seletor · ESC: sair';
  };
  const click=e=>{
    if(!last)return;e.preventDefault();e.stopPropagation();
    const sel=last.id?'#'+last.id:last.tagName.toLowerCase()+(typeof last.className==='string'&&last.className.trim()?'.'+last.className.trim().split(/\\s+/).slice(0,2).join('.'):'');
    navigator.clipboard?.writeText(sel).catch(()=>{});
    toast('Seletor copiado: '+sel);cleanup();
  };
  const key=e=>{if(e.key==='Escape')cleanup();};
  const cleanup=()=>{document.removeEventListener('mousemove',move);document.removeEventListener('click',click,true);document.removeEventListener('keydown',key);hud.remove();box.remove();};
  document.addEventListener('mousemove',move);document.addEventListener('click',click,true);document.addEventListener('keydown',key);
  toast('Inspetor CSS ativo! Passe o mouse e clique para copiar.');
})();`,
  },
  {
    id: 'clean-url-utm',
    title: 'Limpar Rastreamento da URL (UTM / fbclid / gclid)',
    category: 'Privacidade & Utilitários',
    filename: 'limpar-url.js',
    keywords: ['utm', 'fbclid', 'gclid', 'limpar url', 'rastreamento', 'url limpa', 'tracking'],
    priority: 88,
    description: 'Remove parâmetros de rastreamento da barra de endereço sem recarregar a página e copia o link limpo.',
    code: `(()=>{
  ${TOAST_HELPER}
  const u=new URL(location.href);
  const bad=/^(utm_.*|fbclid|gclid|yclid|mc_eid|igshid|ref|spm|_ga)$/i;
  let n=0;
  [...u.searchParams.keys()].forEach(k=>{if(bad.test(k)){u.searchParams.delete(k);n++;}});
  history.replaceState(null,'',u.toString());
  navigator.clipboard?.writeText(u.toString()).catch(()=>{});
  toast(n+' parâmetro(s) removido(s)! URL limpa copiada.');
})();`,
  },
  {
    id: 'bionic-reading',
    title: 'Leitura Biônica (Negrito no Início das Palavras)',
    category: 'Leitura & Acessibilidade',
    filename: 'leitura-bionica.js',
    keywords: ['bionica', 'bionic reading', 'leitura rapida', 'foco leitura', 'dislexia'],
    priority: 90,
    description: 'Destaca a primeira metade de cada palavra nos parágrafos para acelerar a leitura e melhorar o foco.',
    code: `(()=>{
  ${TOAST_HELPER}
  if(window.__forjaBionic){toast('Recarregue a página para desfazer a leitura biônica.');return;}
  window.__forjaBionic=true;
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while(w.nextNode()){
    const p=w.currentNode.parentElement;
    if(p&&!/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|CODE|PRE)$/.test(p.tagName)&&w.currentNode.nodeValue.trim().length>3)nodes.push(w.currentNode);
  }
  nodes.forEach(n=>{
    const frag=document.createDocumentFragment();
    n.nodeValue.split(/(\\s+)/).forEach(tok=>{
      if(/^\\s+$/.test(tok)||tok.length<3){frag.appendChild(document.createTextNode(tok));return;}
      const cut=Math.ceil(tok.length*0.45);
      const b=document.createElement('strong');b.textContent=tok.slice(0,cut);
      frag.appendChild(b);frag.appendChild(document.createTextNode(tok.slice(cut)));
    });
    n.parentNode.replaceChild(frag,n);
  });
  toast('Leitura biônica aplicada em '+nodes.length+' bloco(s) de texto!');
})();`,
  },
  {
    id: 'tts-reader',
    title: 'Ler Página em Voz Alta (TTS Português)',
    category: 'Leitura & Acessibilidade',
    filename: 'ler-em-voz-alta.js',
    keywords: ['voz alta', 'tts', 'ler pagina', 'narrar', 'falar texto', 'audio leitor'],
    priority: 88,
    description: 'Usa a Web Speech API do navegador para ler o texto selecionado ou o conteúdo principal em português.',
    code: `(()=>{
  ${TOAST_HELPER}
  if(!('speechSynthesis' in window)){toast('Navegador sem suporte a síntese de voz.');return;}
  if(speechSynthesis.speaking){speechSynthesis.cancel();toast('Leitura parada.');return;}
  const sel=String(getSelection()).trim();
  const text=(sel||(document.querySelector('article,main')?.innerText||document.body.innerText)).replace(/\\s+/g,' ').slice(0,4000);
  const u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';u.rate=1.05;
  speechSynthesis.speak(u);
  toast('Lendo em voz alta... Execute de novo para parar.');
})();`,
  },
  {
    id: 'reader-mode',
    title: 'Modo Leitura Limpa (Sem Distrações)',
    category: 'Leitura & Acessibilidade',
    filename: 'modo-leitura.js',
    keywords: ['modo leitura', 'reader mode', 'sem distracoes', 'ler artigo', 'texto limpo'],
    priority: 86,
    description: 'Isola o conteúdo principal do artigo em uma folha confortável para leitura com botão de fechar e tema sépia/escuro.',
    code: `(()=>{
  ${TOAST_HELPER}
  const main=document.querySelector('article,main,[role="main"]')||document.body;
  const ov=document.createElement('div');
  Object.assign(ov.style,{position:'fixed',inset:0,zIndex:2147483647,overflow:'auto',background:'#faf7f2',color:'#1c1917',padding:'40px 20px',font:'19px/1.75 Georgia,serif'});
  const wrap=document.createElement('div');Object.assign(wrap.style,{maxWidth:'700px',margin:'0 auto'});
  const bar=document.createElement('div');Object.assign(bar.style,{display:'flex',justifyContent:'space-between',marginBottom:'24px',fontFamily:'system-ui,sans-serif',fontSize:'13px'});
  const title=document.createElement('h1');title.textContent=document.title;Object.assign(title.style,{fontSize:'30px',lineHeight:'1.2',marginBottom:'20px'});
  const dark=document.createElement('button');dark.textContent='Escuro/Claro';dark.onclick=()=>{const d=ov.style.background==='rgb(24, 24, 27)';ov.style.background=d?'#faf7f2':'#18181b';ov.style.color=d?'#1c1917':'#f4f4f5';};
  const close=document.createElement('button');close.textContent='Fechar';close.onclick=()=>ov.remove();
  [dark,close].forEach(b=>Object.assign(b.style,{border:'1px solid #cbd5e1',background:'transparent',color:'inherit',padding:'6px 12px',borderRadius:'8px',cursor:'pointer',marginLeft:'8px'}));
  const grp=document.createElement('div');grp.append(dark,close);
  bar.append(document.createTextNode(location.hostname),grp);
  const body=document.createElement('div');
  [...main.querySelectorAll('h1,h2,h3,p,blockquote,li')].slice(0,220).forEach(el=>{const c=document.createElement(el.tagName);c.textContent=el.innerText;body.appendChild(c);});
  wrap.append(bar,title,body);ov.appendChild(wrap);document.body.appendChild(ov);
  toast('Modo leitura ativado!');
})();`,
  },
  {
    id: 'page-to-markdown',
    title: 'Converter Artigo da Página para Markdown (.md)',
    category: 'Extração & Dados',
    filename: 'pagina-para-markdown.js',
    keywords: ['markdown', '.md', 'converter para markdown', 'exportar markdown', 'obsidian', 'notion'],
    priority: 90,
    description: 'Transforma títulos, parágrafos, listas, links e citações do conteúdo principal em um arquivo Markdown limpo.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const root=document.querySelector('article,main')||document.body;
  const lines=['# '+document.title,'','> Fonte: '+location.href,''];
  root.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,pre').forEach(el=>{
    const t=el.innerText.trim();if(!t)return;
    const tag=el.tagName;
    if(tag==='H1')lines.push('# '+t,'');
    else if(tag==='H2')lines.push('## '+t,'');
    else if(tag==='H3')lines.push('### '+t,'');
    else if(tag==='H4')lines.push('#### '+t,'');
    else if(tag==='BLOCKQUOTE')lines.push('> '+t,'');
    else if(tag==='PRE')lines.push('\`\`\`\\n'+t+'\\n\`\`\`','');
    else if(tag==='LI')lines.push('- '+t);
    else lines.push(t,'');
  });
  const md=lines.join('\\n');
  navigator.clipboard?.writeText(md).catch(()=>{});
  dl(new Blob([md],{type:'text/markdown;charset=utf-8'}),'pagina.md');
  toast('Markdown copiado e baixado ('+md.length+' chars)!');
})();`,
  },
  {
    id: 'seo-audit',
    title: 'Auditoria SEO, Meta Tags & Imagens sem Alt',
    category: 'Dev & Auditoria',
    filename: 'auditoria-seo.js',
    keywords: ['seo', 'meta tags', 'og:', 'json-ld', 'alt', 'acessibilidade', 'auditoria'],
    priority: 86,
    description: 'Exibe painel completo com title, description, canonical, OpenGraph, H1..H3, imagens sem alt e links quebrados básicos.',
    code: `(()=>{
  const meta=n=>document.querySelector('meta[name="'+n+'"],meta[property="'+n+'"]')?.content||'(ausente)';
  const noAlt=[...document.querySelectorAll('img')].filter(i=>!i.getAttribute('alt'));
  const report={
    url:location.href,
    title:document.title+' ('+document.title.length+' chars)',
    description:meta('description'),
    canonical:document.querySelector('link[rel="canonical"]')?.href||'(ausente)',
    ogTitle:meta('og:title'),
    ogImage:meta('og:image'),
    h1Count:document.querySelectorAll('h1').length,
    totalImages:document.querySelectorAll('img').length,
    imagesWithoutAlt:noAlt.length,
    jsonLdBlocks:document.querySelectorAll('script[type="application/ld+json"]').length
  };
  noAlt.forEach(i=>i.style.outline='3px dashed #ef4444');
  console.table(report);
  alert('Auditoria SEO:\\n\\n'+Object.entries(report).map(([k,v])=>k+': '+v).join('\\n')+'\\n\\nImagens sem ALT foram destacadas em vermelho!');
})();`,
  },
  {
    id: 'tech-detector',
    title: 'Detector de Tecnologias & Frameworks da Página',
    category: 'Dev & Auditoria',
    filename: 'detector-tecnologias.js',
    keywords: ['tecnologias', 'stack', 'framework', 'react', 'vue', 'nextjs', 'wordpress', 'qual tecnologia'],
    priority: 88,
    description: 'Detecta React, Next.js, Vue, Nuxt, Angular, Svelte, Tailwind, Bootstrap, jQuery, Three.js, WordPress, Shopify e mais.',
    code: `(()=>{
  ${TOAST_HELPER}
  const found=[];
  const h=document.documentElement.innerHTML;
  if(window.__NEXT_DATA__||document.getElementById('__next'))found.push('Next.js');
  if(window.__NUXT__||document.getElementById('__nuxt'))found.push('Nuxt');
  if(document.querySelector('[data-reactroot]')||Object.keys(document.body).some(k=>k.startsWith('__react')))found.push('React');
  if(window.__VUE__||document.querySelector('[data-v-app]'))found.push('Vue.js');
  if(window.ng||document.querySelector('[ng-version]'))found.push('Angular');
  if(window.jQuery||window.$?.fn?.jquery)found.push('jQuery');
  if(window.THREE)found.push('Three.js');
  if(/wp-content|wp-includes/i.test(h))found.push('WordPress');
  if(/cdn\\.shopify\\.com/i.test(h))found.push('Shopify');
  if(/bootstrap/i.test(h))found.push('Bootstrap');
  if(/tailwind|--tw-/i.test(h))found.push('Tailwind CSS');
  if(navigator.serviceWorker?.controller)found.push('PWA / Service Worker');
  const gen=document.querySelector('meta[name="generator"]')?.content;if(gen)found.push('Generator: '+gen);
  toast('Stack detectada: '+(found.length?found.join(', '):'HTML/JS customizado'));
  console.log('Forja Tech Detector:',found);
})();`,
  },
  {
    id: 'fetch-sniffer',
    title: 'Sniffer de APIs Fetch/XHR em Tempo Real',
    category: 'Dev & Auditoria',
    filename: 'sniffer-api.js',
    keywords: ['sniffer', 'fetch', 'xhr', 'interceptar api', 'monitorar requisicoes', 'rede', 'endpoints'],
    priority: 92,
    description: 'Intercepta chamadas fetch() feitas pela página e mostra em um painel flutuante com método, URL, status e botão para copiar.',
    code: `(()=>{
  ${TOAST_HELPER}
  if(window.__forjaSniffOn){toast('Sniffer já está ativo!');return;}
  window.__forjaSniffOn=true;
  const panel=document.createElement('div');
  Object.assign(panel.style,{position:'fixed',bottom:'14px',left:'14px',zIndex:2147483647,width:'420px',maxHeight:'260px',overflow:'auto',background:'#09090b',color:'#e4e4e7',border:'1px solid #3f3f46',borderRadius:'12px',padding:'10px',font:'11px/1.5 ui-monospace,monospace',boxShadow:'0 16px 40px rgba(0,0,0,.55)'});
  panel.innerHTML='<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-weight:700;color:#38bdf8"><span>API Sniffer (fetch)</span><button id="fs-close" style="background:none;border:none;color:#a1a1aa;cursor:pointer">✕</button></div><div id="fs-log">Aguardando requisições...</div>';
  document.body.appendChild(panel);
  const logEl=panel.querySelector('#fs-log');
  const orig=window.fetch;
  panel.querySelector('#fs-close').onclick=()=>{window.fetch=orig;window.__forjaSniffOn=false;panel.remove();};
  window.fetch=async function(...args){
    const url=typeof args[0]==='string'?args[0]:args[0]?.url||'';
    const method=(args[1]?.method||args[0]?.method||'GET').toUpperCase();
    const res=await orig.apply(this,args);
    const row=document.createElement('div');
    Object.assign(row.style,{padding:'3px 0',borderBottom:'1px solid #27272a',cursor:'pointer'});
    row.textContent='['+res.status+'] '+method+' '+url;
    row.title='Clique para copiar URL';
    row.onclick=()=>{navigator.clipboard?.writeText(url);toast('URL copiada!');};
    if(logEl.textContent==='Aguardando requisições...')logEl.textContent='';
    logEl.prepend(row);
    return res;
  };
  toast('API Sniffer ativo! Clique em uma URL para copiar.');
})();`,
  },
  {
    id: 'word-counter',
    title: 'Contador de Palavras, Caracteres & Tempo de Leitura',
    category: 'Produtividade',
    filename: 'contador-palavras.js',
    keywords: ['contar palavras', 'contador de palavras', 'tempo de leitura', 'quantas palavras', 'caracteres'],
    priority: 82,
    description: 'Conta palavras, caracteres, parágrafos e tempo estimado de leitura (do texto selecionado ou da página inteira).',
    code: `(()=>{
  const sel=String(getSelection()).trim();
  const txt=sel||document.body.innerText||'';
  const words=txt.trim().split(/\\s+/).filter(Boolean);
  const mins=Math.max(1,Math.ceil(words.length/220));
  alert((sel?'Texto selecionado:\\n\\n':'Página inteira:\\n\\n')+'Palavras: '+words.length.toLocaleString('pt-BR')+'\\nCaracteres: '+txt.length.toLocaleString('pt-BR')+'\\nTempo estimado de leitura: ~'+mins+' min');
})();`,
  },
  {
    id: 'find-replace-page',
    title: 'Localizar e Substituir Texto na Página Inteira',
    category: 'Edição & Visual',
    filename: 'substituir-texto-pagina.js',
    keywords: ['substituir na pagina', 'trocar texto da pagina', 'find replace', 'localizar e substituir'],
    priority: 84,
    description: 'Substitui qualquer palavra ou frase por outra em toda a página sem quebrar scripts nem estilos.',
    code: `(()=>{
  ${TOAST_HELPER}
  const from=prompt('Qual texto você quer substituir?');if(!from)return;
  const to=prompt('Trocar "'+from+'" por:');if(to===null)return;
  const rx=new RegExp(from.replace(/[.*+?^\${}()|[\\]\\\\]/g,'\\\\$&'),'gi');
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let count=0;
  while(w.nextNode()){
    const p=w.currentNode.parentElement;
    if(p&&/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName))continue;
    if(rx.test(w.currentNode.nodeValue)){
      w.currentNode.nodeValue=w.currentNode.nodeValue.replace(rx,()=>{count++;return to;});
    }
  }
  toast(count+' ocorrência(s) trocada(s) de "'+from+'" para "'+to+'"!');
})();`,
  },
  {
    id: 'sticky-note',
    title: 'Bloco de Notas Flutuante Persistente por Site',
    category: 'Produtividade',
    filename: 'notas-flutuantes.js',
    keywords: ['bloco de notas', 'post-it', 'anotacao', 'nota flutuante', 'sticky note'],
    priority: 84,
    description: 'Abre um post-it arrastável no site que salva automaticamente suas notas no localStorage daquele domínio.',
    code: `(()=>{
  const id='forja-note';document.getElementById(id)?.remove();
  const key='forja_note_'+location.hostname;
  const box=document.createElement('div');box.id=id;
  Object.assign(box.style,{position:'fixed',top:'80px',right:'20px',zIndex:2147483647,width:'260px',background:'#fef08a',color:'#1c1917',borderRadius:'12px',padding:'10px',boxShadow:'0 16px 40px rgba(0,0,0,.3)',font:'13px system-ui,sans-serif'});
  box.innerHTML='<div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:6px"><span>Nota · '+location.hostname+'</span><button id="fn-x" style="border:none;background:none;cursor:pointer;font-weight:700">✕</button></div>';
  const ta=document.createElement('textarea');ta.value=localStorage.getItem(key)||'';
  ta.placeholder='Suas notas ficam salvas neste site...';
  Object.assign(ta.style,{width:'100%',height:'140px',border:'none',outline:'none',background:'transparent',resize:'vertical',font:'inherit',color:'inherit'});
  ta.oninput=()=>localStorage.setItem(key,ta.value);
  box.appendChild(ta);box.querySelector('#fn-x').onclick=()=>box.remove();
  document.body.appendChild(box);
})();`,
  },
  {
    id: 'live-css-editor',
    title: 'Injetor de CSS Ao Vivo (Salvo por Site)',
    category: 'Edição & Visual',
    filename: 'css-ao-vivo.js',
    keywords: ['injetar css', 'css ao vivo', 'custom css', 'estilo personalizado', 'stylus'],
    priority: 86,
    description: 'Abre um mini editor CSS flutuante que aplica as regras em tempo real e salva no localStorage do site.',
    code: `(()=>{
  const key='forja_css_'+location.hostname;
  let styleEl=document.getElementById('forja-live-css');
  if(!styleEl){styleEl=document.createElement('style');styleEl.id='forja-live-css';document.head.appendChild(styleEl);}
  document.getElementById('forja-css-box')?.remove();
  const box=document.createElement('div');box.id='forja-css-box';
  Object.assign(box.style,{position:'fixed',bottom:'16px',right:'16px',zIndex:2147483647,width:'320px',background:'#0f172a',color:'#e2e8f0',borderRadius:'12px',padding:'10px',boxShadow:'0 16px 40px rgba(0,0,0,.5)',font:'12px system-ui,sans-serif'});
  box.innerHTML='<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-weight:700"><span>CSS Ao Vivo</span><button id="fc-x" style="background:none;border:none;color:#94a3b8;cursor:pointer">✕</button></div>';
  const ta=document.createElement('textarea');ta.value=localStorage.getItem(key)||'/* Escreva CSS aqui */\\nbody { }';
  Object.assign(ta.style,{width:'100%',height:'140px',background:'#1e293b',color:'#f8fafc',border:'1px solid #334155',borderRadius:'8px',padding:'8px',font:'12px ui-monospace,monospace',boxSizing:'border-box'});
  const apply=()=>{styleEl.textContent=ta.value;localStorage.setItem(key,ta.value);};
  ta.oninput=apply;apply();
  box.appendChild(ta);box.querySelector('#fc-x').onclick=()=>box.remove();document.body.appendChild(box);
})();`,
  },
  {
    id: 'canvas-screenshot',
    title: 'Exportar Maior Canvas (Jogos / WebGL) como PNG',
    category: 'Mídia & Download',
    filename: 'exportar-canvas-png.js',
    keywords: ['canvas png', 'screenshot canvas', 'print canvas', 'baixar canvas', 'webgl png'],
    priority: 86,
    description: 'Localiza o maior <canvas> da página (2D ou WebGL) e salva uma imagem PNG dele.',
    code: `(()=>{
  ${TOAST_HELPER}
  const c=[...document.querySelectorAll('canvas')].sort((a,b)=>(b.width*b.height)-(a.width*a.height))[0];
  if(!c){toast('Nenhum <canvas> encontrado nesta página.');return;}
  try{
    c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='canvas-'+Date.now()+'.png';a.click();toast('Canvas exportado em PNG!');});
  }catch{toast('CORS impediu exportação do canvas.');}
})();`,
  },
  {
    id: 'mute-all-media',
    title: 'Mutar / Desmutar Todos os Vídeos e Áudios',
    category: 'Vídeo & Áudio',
    filename: 'mutar-tudo.js',
    keywords: ['mutar', 'silenciar', 'desmutar', 'mute all', 'tirar som da pagina'],
    priority: 82,
    description: 'Silencia ou reativa o áudio de todas as tags <video> e <audio> presentes na página.',
    code: `(()=>{
  ${TOAST_HELPER}
  const media=[...document.querySelectorAll('video,audio')];
  if(!media.length){toast('Nenhum vídeo ou áudio encontrado.');return;}
  const mute=!media.every(m=>m.muted);
  media.forEach(m=>{m.muted=mute;});
  toast(media.length+' mídia(s) '+(mute?'mutada(s)!':'desmutada(s)!'));
})();`,
  },
  {
    id: 'pause-animations',
    title: 'Pausar Todas as Animações CSS da Página',
    category: 'Leitura & Acessibilidade',
    filename: 'pausar-animacoes.js',
    keywords: ['pausar animacoes', 'parar animacoes', 'reduce motion', 'tirar animacao'],
    priority: 82,
    description: 'Congela transições e animações CSS imediatamente para reduzir distrações ou testar layout.',
    code: `(()=>{
  ${TOAST_HELPER}
  const id='forja-no-anim';
  const old=document.getElementById(id);
  if(old){old.remove();toast('Animações restauradas.');return;}
  const s=document.createElement('style');s.id=id;
  s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;}';
  document.head.appendChild(s);
  toast('Todas as animações CSS foram pausadas!');
})();`,
  },
  {
    id: 'highlight-hidden-inputs',
    title: 'Auditoria: Revelar Inputs Ocultos e Formulários',
    category: 'Dev & Auditoria',
    filename: 'inputs-ocultos.js',
    keywords: ['input oculto', 'hidden input', 'auditar formulario', 'type hidden', 'ver campos ocultos'],
    priority: 86,
    description: 'Torna visíveis todos os campos input[type=hidden] com nome e valor atual para debugging de formulários.',
    code: `(()=>{
  ${TOAST_HELPER}
  const hidden=[...document.querySelectorAll('input[type="hidden"]')];
  if(!hidden.length){toast('Nenhum input hidden encontrado.');return;}
  hidden.forEach(i=>{
    const tag=document.createElement('span');
    tag.textContent='[hidden] '+i.name+' = '+i.value;
    Object.assign(tag.style,{display:'inline-block',margin:'2px',padding:'2px 6px',background:'#fef3c7',color:'#92400e',border:'1px solid #f59e0b',borderRadius:'4px',font:'11px monospace'});
    i.parentNode?.insertBefore(tag,i.nextSibling);
  });
  toast(hidden.length+' campo(s) oculto(s) revelado(s) na tela!');
})();`,
  },
  {
    id: 'copy-plain-text',
    title: 'Copiar Todo o Texto Visível Sem HTML',
    category: 'Produtividade',
    filename: 'copiar-texto-limpo.js',
    keywords: ['texto limpo', 'sem html', 'copiar texto da pagina', 'plain text'],
    priority: 80,
    description: 'Extrai o texto limpo sem tags HTML nem excesso de linhas em branco e copia + baixa em .txt.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const txt=(document.querySelector('article,main')?.innerText||document.body.innerText||'').replace(/\\n{3,}/g,'\\n\\n').trim();
  navigator.clipboard?.writeText(txt).catch(()=>{});
  dl(new Blob([txt],{type:'text/plain;charset=utf-8'}),'texto-limpo.txt');
  toast('Texto limpo copiado e salvo ('+txt.length+' chars)!');
})();`,
  },
  {
    id: 'json-pretty-viewer',
    title: 'Formatador de JSON na Página Atual',
    category: 'Dev & Auditoria',
    filename: 'formatar-json.js',
    keywords: ['formatar json', 'pretty json', 'visualizador json', 'json formatter'],
    priority: 86,
    description: 'Se a aba exibe JSON cru, formata com indentação colorida e botão de copiar/baixar.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const raw=(document.querySelector('pre')?.innerText||document.body.innerText||'').trim();
  try{
    const parsed=JSON.parse(raw);
    const pretty=JSON.stringify(parsed,null,2);
    const ov=document.createElement('div');
    Object.assign(ov.style,{position:'fixed',inset:'16px',zIndex:2147483647,background:'#0f172a',color:'#a7f3d0',padding:'16px',borderRadius:'14px',overflow:'auto',font:'13px/1.5 ui-monospace,monospace',boxShadow:'0 24px 60px rgba(0,0,0,.6)'});
    const bar=document.createElement('div');Object.assign(bar.style,{display:'flex',gap:'8px',marginBottom:'10px'});
    const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;Object.assign(b.style,{background:'#1e293b',color:'#fff',border:'1px solid #334155',borderRadius:'7px',padding:'5px 10px',cursor:'pointer'});b.onclick=fn;return b;};
    bar.append(mk('Copiar',()=>{navigator.clipboard?.writeText(pretty);toast('JSON copiado!');}),mk('Baixar .json',()=>dl(new Blob([pretty],{type:'application/json'}),'dados.json')),mk('Fechar',()=>ov.remove()));
    const pre=document.createElement('pre');pre.style.margin='0';pre.textContent=pretty;
    ov.append(bar,pre);document.body.appendChild(ov);
  }catch{toast('Esta página não contém JSON válido.');}
})();`,
  },
  {
    id: 'floating-pomodoro',
    title: 'Timer Pomodoro Flutuante em Qualquer Site',
    category: 'Produtividade',
    filename: 'pomodoro-flutuante.js',
    keywords: ['pomodoro', 'timer flutuante', 'cronometro na pagina', 'foco 25 min'],
    priority: 82,
    description: 'Adiciona um timer Pomodoro 25:00 flutuante discreto em qualquer página com alerta sonoro ao terminar.',
    code: `(()=>{
  const id='forja-pomo';document.getElementById(id)?.remove();
  let secs=25*60,run=true,t=null;
  const el=document.createElement('div');el.id=id;
  Object.assign(el.style,{position:'fixed',top:'16px',right:'16px',zIndex:2147483647,background:'#18181b',color:'#fff',padding:'8px 14px',borderRadius:'999px',font:'700 13px ui-monospace,monospace',display:'flex',gap:'8px',alignItems:'center',boxShadow:'0 10px 28px rgba(0,0,0,.4)'});
  const span=document.createElement('span');
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  span.textContent=fmt(secs);
  const pause=document.createElement('button');pause.textContent='⏸';
  const close=document.createElement('button');close.textContent='✕';
  [pause,close].forEach(b=>Object.assign(b.style,{background:'none',border:'none',color:'#a1a1aa',cursor:'pointer'}));
  pause.onclick=()=>{run=!run;pause.textContent=run?'⏸':'▶';};
  close.onclick=()=>{clearInterval(t);el.remove();};
  t=setInterval(()=>{
    if(!run)return;secs--;span.textContent=fmt(Math.max(0,secs));
    if(secs<=0){clearInterval(t);try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();setTimeout(()=>o.stop(),450);}catch{}alert('Tempo Pomodoro concluído!');}
  },1000);
  el.append(span,pause,close);document.body.appendChild(el);
})();`,
  },
  {
    id: 'page-monitor-refresh',
    title: 'Monitorar Mudança de Texto na Página (Auto-Refresh)',
    category: 'Automação',
    filename: 'monitor-pagina.js',
    keywords: ['auto refresh', 'monitorar pagina', 'avisar quando mudar', 'vigiar texto', 'atualizar sozinho'],
    priority: 84,
    description: 'Verifica em intervalos se um texto/preço/palavra apareceu ou sumiu na página e toca um alerta sonoro.',
    code: `(()=>{
  ${TOAST_HELPER}
  const word=prompt('Qual palavra/texto devo vigiar na página? (ex.: Disponível)');if(!word)return;
  const secs=Math.max(3,parseInt(prompt('Verificar a cada quantos segundos?','10')||'10',10)||10);
  const check=()=>{
    if(document.body.innerText.toLowerCase().includes(word.toLowerCase())){
      try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=784;o.start();setTimeout(()=>o.stop(),500);}catch{}
      alert('ENCONTRADO na página: "'+word+'"!');
      return true;
    }
    toast('Ainda não encontrou "'+word+'" — próximo check em '+secs+'s.');
    return false;
  };
  if(check())return;
  const iv=setInterval(()=>{if(check())clearInterval(iv);},secs*1000);
})();`,
  },
  {
    id: 'clear-site-storage',
    title: 'Limpar Cookies, LocalStorage e SessionStorage do Site',
    category: 'Privacidade & Utilitários',
    filename: 'limpar-storage.js',
    keywords: ['limpar cookies', 'apagar localstorage', 'resetar site', 'limpar sessao'],
    priority: 82,
    description: 'Apaga dados locais (localStorage, sessionStorage e cookies acessíveis via JS) após confirmação.',
    code: `(()=>{
  ${TOAST_HELPER}
  if(!confirm('Limpar cookies, localStorage e sessionStorage de '+location.hostname+'?'))return;
  localStorage.clear();sessionStorage.clear();
  document.cookie.split(';').forEach(c=>{const n=c.split('=')[0].trim();if(n)document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';});
  toast('Dados locais limpos! Recarregue (F5) se desejar.');
})();`,
  },
  {
    id: 'list-page-resources',
    title: 'Listar CSS, JS, Fontes e APIs Carregadas (Performance)',
    category: 'Dev & Auditoria',
    filename: 'listar-recursos.js',
    keywords: ['recursos carregados', 'listar css', 'listar js', 'fontes da pagina', 'performance api'],
    priority: 84,
    description: 'Exporta em JSON todos os arquivos CSS, JS, imagens, fontes e fetch/XHR carregados na aba atual.',
    code: `(()=>{
  ${TOAST_HELPER}
  ${DL_HELPER}
  const res=performance.getEntriesByType('resource').map(r=>({type:r.initiatorType,name:r.name,ms:Math.round(r.duration),bytes:r.transferSize||0}));
  dl(new Blob([JSON.stringify(res,null,2)],{type:'application/json'}),location.hostname+'-recursos.json');
  toast(res.length+' recurso(s) exportado(s)!');
})();`,
  },
  {
    id: 'high-contrast',
    title: 'Alto Contraste & Fonte Amigável para Leitura',
    category: 'Leitura & Acessibilidade',
    filename: 'alto-contraste.js',
    keywords: ['alto contraste', 'acessibilidade', 'aumentar letra site', 'leitura facil'],
    priority: 80,
    description: 'Ativa contraste elevado, espaçamento maior entre letras/linhas e foco nítido em links e botões.',
    code: `(()=>{
  ${TOAST_HELPER}
  const id='forja-hc';const old=document.getElementById(id);
  if(old){old.remove();toast('Alto contraste desativado.');return;}
  const s=document.createElement('style');s.id=id;
  s.textContent='html,body,body *{background:#000!important;color:#fff!important;border-color:#ff0!important;line-height:1.75!important;letter-spacing:.03em!important;}a,a *{color:#ff0!important;text-decoration:underline!important;}button{border:2px solid #0ff!important;}';
  document.head.appendChild(s);
  toast('Alto contraste ativado!');
})();`,
  },
];

export function matchScriptOrBookmarklet(prompt) {
  const norm = normalizeText(prompt);
  const explicitScriptAsk = /\b(javascript|js|script|bookmarklet|favorito\s+magico|console|snippet|userscript|tampermonkey|greasemonkey|extensao|ao\s+executar\s+na\s+pagina|na\s+pagina\s+ele|no\s+navegador|injetar\s+na\s+pagina|automacao)\b/.test(
    norm
  );
  const actionOnPage = /\b(baixar|baixa|download|salvar|extrair|listar|exportar|desbloquear|liberar|remover|limpar|revelar|mostrar|espelhar|acelerar|pausar|mutar|monitorar|vigiar|injetar|converter|auditar|detectar|inspecionar|interceptar)\b/.test(
    norm
  );

  // Não sequestra pedidos de criação de jogo/site completo
  const looksLikeFullApp = /\b(jogo\s+do|jogo\s+da|jogo\s+de|site\s+para|site\s+de|landing\s+page|portfolio|hello\s+world|calculadora\s+completa)\b/.test(
    norm
  );
  if (looksLikeFullApp && !explicitScriptAsk) return null;

  let best = null;
  let bestScore = 0;

  for (const tpl of SCRIPT_TEMPLATES) {
    let score = 0;
    for (const kw of tpl.keywords) {
      const kNorm = normalizeText(kw);
      if (norm.includes(kNorm)) {
        score += kNorm.includes(' ') ? 38 : 22;
      }
    }
    if (score > 0) {
      score += (tpl.priority || 50) * 0.1;
      if (score > bestScore) {
        bestScore = score;
        best = tpl;
      }
    }
  }

  if (best && (explicitScriptAsk || (actionOnPage && bestScore >= 30) || bestScore >= 46)) {
    return {
      ...best,
      bookmarklet: toBookmarklet(best.code),
      isCustom: false,
      matchScore: Math.round(bestScore),
    };
  }

  // Fallback inteligente para QUALQUER pedido de script/bookmarklet raro ("1% do mundo")
  if (explicitScriptAsk && norm.length >= 10) {
    const cleanTitle = prompt.trim().slice(0, 72);
    const wantsDownload = /\b(baixa|baixar|download|salva|salvar|exporta|exportar)\b/.test(norm);
    const wantsCopy = /\b(copia|copiar|clipboard|area\s+de\s+transferencia)\b/.test(norm);
    const wantsClick = /\b(clica|clicar|click|aperta|apertar|botao)\b/.test(norm);
    const wantsRemove = /\b(remove|remover|apaga|apagar|esconde|esconder|tira|tirar|oculta|ocultar)\b/.test(norm);
    const wantsDarkOrStyle = /\b(cor|fundo|fonte|estilo|css|escuro|claro|aumenta|diminui)\b/.test(norm);
    const extMatch = norm.match(/\.(mp4|mp3|pdf|zip|png|jpg|jpeg|webp|svg|json|csv|txt|html|xml|wav|webm|m3u8)\b/);

    const parts = [
      `(() => {`,
      `  // Script gerado localmente pelo Forja para: ${cleanTitle.replace(/\*\//g, '')}`,
      `  ${TOAST_HELPER}`,
      wantsDownload ? `  ${DL_HELPER}` : '',
    ];

    if (extMatch) {
      const ext = extMatch[1];
      parts.push(
        `  const rx = /\\.${ext}(\\?[^"'\\s<>)]*)?$/i;`,
        `  const urls = new Set();`,
        `  document.querySelectorAll('a[href],img[src],video[src],audio[src],source[src]').forEach(el => {`,
        `    const v = el.currentSrc || el.href || el.src || el.getAttribute?.('src');`,
        `    if (v && rx.test(v)) urls.add(new URL(v, location.href).href);`,
        `  });`,
        `  try { performance.getEntriesByType('resource').forEach(r => { if (rx.test(r.name)) urls.add(r.name); }); } catch {}`,
        `  const list = [...urls];`,
        `  if (!list.length) { toast('Nenhum arquivo .${ext} encontrado nesta página.'); return; }`,
        `  list.forEach((u, i) => { const a = document.createElement('a'); a.href = u; a.download = 'arquivo-' + (i + 1) + '.${ext}'; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); });`,
        `  toast(list.length + ' arquivo(s) .${ext} localizado(s)!');`
      );
    } else if (wantsRemove) {
      parts.push(
        `  const sel = prompt('Qual seletor CSS deseja remover/ocultar? (ex.: .banner, header, .popup)', '.popup,.banner,[role="dialog"]');`,
        `  if (!sel) return;`,
        `  const els = document.querySelectorAll(sel);`,
        `  els.forEach(el => el.remove());`,
        `  toast(els.length + ' elemento(s) removido(s) com "' + sel + '"!');`
      );
    } else if (wantsClick) {
      parts.push(
        `  const sel = prompt('Qual seletor CSS ou texto de botão deseja clicar?', 'button');`,
        `  if (!sel) return;`,
        `  const byText = [...document.querySelectorAll('button,a,[role="button"]')].find(el => el.innerText.toLowerCase().includes(sel.toLowerCase()));`,
        `  const target = document.querySelector(sel) || byText;`,
        `  if (!target) { toast('Elemento não encontrado: ' + sel); return; }`,
        `  target.click();`,
        `  toast('Clique executado em: ' + (target.innerText || sel).slice(0, 40));`
      );
    } else if (wantsDarkOrStyle) {
      parts.push(
        `  const style = document.createElement('style');`,
        `  style.textContent = \`body { filter: contrast(1.04); line-height: 1.6 !important; }\`;`,
        `  document.head.appendChild(style);`,
        `  toast('Estilo personalizado aplicado nesta página!');`
      );
    } else if (wantsDownload) {
      parts.push(
        `  const data = { titulo: document.title, url: location.href, data: new Date().toISOString(), texto: document.body.innerText.slice(0, 20000) };`,
        `  dl(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'extracao-pagina.json');`,
        `  toast('Conteúdo exportado em extracao-pagina.json!');`
      );
    } else if (wantsCopy) {
      parts.push(
        `  const out = String(getSelection()).trim() || document.body.innerText.trim();`,
        `  navigator.clipboard?.writeText(out).then(() => toast('Copiado! (' + out.length + ' chars)')).catch(() => toast('Permita acesso à área de transferência.'));`
      );
    } else {
      parts.push(
        `  const info = { titulo: document.title, url: location.href, links: document.querySelectorAll('a[href]').length, imagens: document.querySelectorAll('img').length, videos: document.querySelectorAll('video').length };`,
        `  console.table(info);`,
        `  toast('Script executado em ' + location.hostname + ' — veja detalhes no Console (F12).');`
      );
    }

    parts.push(`})();`);
    const code = parts.filter(Boolean).join('\n');
    return {
      id: 'custom-script',
      title: `Script Personalizado: ${cleanTitle}`,
      category: 'Script Sob Medida',
      filename: 'script-personalizado.js',
      keywords: [],
      priority: 40,
      description:
        'Gerado dinamicamente para o seu pedido específico. Você pode rodar no Console (F12), salvar como arquivo .js ou copiar como Bookmarklet.',
      code,
      bookmarklet: toBookmarklet(code),
      isCustom: true,
      matchScore: 60,
    };
  }

  return null;
}
