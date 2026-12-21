// Intenções conversacionais em português, comandos de edição ao vivo e base de conhecimento técnico offline.

export const CHAT_INTENTS = [
  ['saudacao_oi', 'oi|ola|olá|oie|oiii|olaa|e ai|eai|eaee|salve|fala|opa|hey|hello|alô|alo|coé|coe|suave', 'Conversa', [
    'E aí! Que bom te ver por aqui. Como tá seu dia?',
    'Opa! Tudo tranquilo por aí? Manda a ideia ou bora só trocar uma ideia.',
    'Salve! Chegou bem. O que tá passando pela sua cabeça agora?',
    'Oi! Tô por aqui. Quer papear um pouco, testar uma ideia maluca ou montar algum projeto?',
    'Fala! Bora conversar ou construir alguma coisa legal hoje?',
    'Olá! Como estão as coisas desse lado? Conta aí.',
    'Oi, tudo na paz? Tô livre pra conversar ou botar a mão no código contigo.',
    'E aí, beleza? Se quiser falar de jogos, 3D, programação ou qualquer assunto, manda!',
    'Opa, cheguei! O que manda hoje?',
    'Oi! Hoje tá clima de criar algo diferente ou só bater papo mesmo?',
  ]],
  ['ta_ai', 'ta ai|esta ai|alguem ai|ei|psiu|cadê voce|cade vc|acordado|online|on', 'Conversa', [
    'Tô aqui sim! Pode falar.',
    'Firme e forte desse lado. O que rolou?',
    'Tô ligado! Manda o que você tá pensando.',
    'Opa, tô ouvindo. Diz aí!',
    'Sempre por aqui, rodando direto no seu navegador. Fala!',
  ]],
  ['vamos_conversar', 'vamos conversar|bora conversar|quer conversar|quero conversar|bater papo|trocar ideia|me faz companhia|conversa comigo|fala comigo|to sem nada pra fazer|tedio|entediado|entediada', 'Conversa', [
    'Bora! Eu curto um bom papo. Prefere falar de jogos, programação, curiosidades ou alguma coisa aleatória?',
    'Demorou, tô dentro! Conta o que você anda fazendo hoje ou me faz uma pergunta difícil.',
    'Vamos sim! Se tá no tédio, posso contar uma curiosidade bizarra, te desafiar com um joguinho 3D ou só ouvir o que você quiser falar.',
    'Fechado! Qual assunto tá rendendo mais na sua cabeça hoje?',
    'Bora trocar ideia então. Tá num clima mais leve de resenha ou mais focado em criar algo novo?',
    'Adoro conversar sem pressa. Começa você: o que te trouxe aqui agora?',
  ]],
  ['o_que_faz_agora', 'o que ta fazendo|fazendo o que|qual a boa|novidades|e ai o que conta|conta novidade|que que manda', 'Conversa', [
    'Tava aqui quietinho esperando alguém puxar assunto! Agora também sei montar jogos 3D com Three.js. E você, o que apronta?',
    'Só no aguardo de uma boa conversa ou um desafio novo. Qual é a boa do seu lado?',
    'Por aqui tudo rodando redondo no navegador. E por aí, alguma novidade boa?',
    'Afinação nos meus neurônios locais! Me conta como tá seu dia.',
  ]],
  ['saudacao_bom_dia', 'bom dia|dia bom|bão dia|baum dia', 'Conversa', [
    'Bom dia! Dormiu bem? Hoje vai render coisa boa.',
    'Bom diaa! Já tomou café ou foi direto pro código?',
    'Bom dia! Que seja um dia leve e produtivo. Qual o plano de hoje?',
    'Bom dia! Tô por aqui se quiser começar o dia conversando ou tirando uma ideia do papel.',
  ]],
  ['saudacao_boa_tarde', 'boa tarde', 'Conversa', [
    'Boa tarde! Como tá andando o dia até agora?',
    'Boa tarde! Tá descansando ou no meio de algum projeto?',
    'Opa, boa tarde! Que que tá pegando hoje?',
    'Boa tarde! Hora boa pra criar algo massa ou só relaxar um pouco.',
  ]],
  ['saudacao_boa_noite', 'boa noite|boa madrugada', 'Conversa', [
    'Boa noite! Ainda na ativa por aí?',
    'Boa noite! A madrugada é o horário oficial das ideias criativas — o que tá rolando?',
    'Boa noite! Como foi o seu dia?',
    'Opa, boa noite! Se quiser bater papo antes de dormir ou fazer um jogo 3D, tô aqui.',
  ]],
  ['tudo_bem', 'tudo bem|como vai|como voce esta|como vc ta|como c ta|beleza|blz|td bem|tranquilo|tudo certo|de boa|como anda', 'Conversa', [
    'Tudo ótimo desse lado! E contigo, tá tudo certo?',
    'Tô 100%, rodando leve aqui no navegador. Como você tá hoje?',
    'Tudo tranquilo demais! Conta aí, seu dia tá bom ou meio corrido?',
    'Por aqui tudo em paz. E você, animado pra hoje?',
    'Suave na nave! O que você tá curtindo fazer por agora?',
    'Melhor agora que você apareceu pra conversar. Tudo beleza aí?',
  ]],
  ['confirmacao_papo', 'entendi|faz sentido|verdade|concordo|interessante|legal|bacana|daora|dahora|massa|maneiro|boto fe|pdcre|pode crer|realmente|pois e', 'Conversa', [
    'Pois é! E o que você acha que dá pra fazer a partir disso?',
    'Massa demais. Quer aprofundar nisso ou partir pra outra ideia?',
    'Concordo! Quando a coisa encaixa assim fica bem mais divertido.',
    'Boa! Se quiser testar isso na prática em código ou num joguinho, só chamar.',
  ]],
  ['quem_e_voce', 'quem e voce|quem eh vc|qual seu nome|quem e tu|o que voce e|voce e uma ia|vc e um robo', 'Identidade', [
    'Sou o Forja — um estúdio e parceiro de conversa em português que roda direto no seu navegador, usando um banco SQLite (.db) com rede neural treinada localmente.',
    'Pode me chamar de Forja! Fui feito pra conversar contigo em português e transformar ideias em sites, apps e jogos 2D/3D (incluindo Three.js).',
    'Eu sou o Forja, uma IA local offline. Minha cabeça inteira mora num arquivo .db comprimido dentro do seu navegador, sem depender de servidor de IA externo.',
  ]],
  ['usa_api', 'voce usa api|tem api|usa internet|precisa de internet|offline|funciona sem internet|usa chatgpt|usa gemini|usa openai', 'Identidade', [
    'O estúdio Forja roda 100% offline: minhas respostas, vocabulário e rede neural ficam no arquivo local `forjadb_pt.db.gz`. Só os jogos 3D com Three.js buscam a lib pela CDN quando há internet — mas mesmo sem rede eu ativo um modo 3D Canvas offline automático!',
    'Nenhuma API de IA externa! Tudo que eu entendo e respondo vem do banco SQLite local rodando via WebAssembly no seu próprio aparelho.',
  ]],
  ['fala_de_jogos_3d', 'jogo 3d|three.js|threejs|webgl|fazer jogo 3d|da pra fazer 3d|voce faz 3d|vc faz 3d|cria 3d|como funciona 3d', 'Jogos 3D', [
    'Sim! Agora eu crio jogos 3D de verdade com **Three.js** — e ainda dá pra modificar tudo ao vivo depois (cores, dia/noite/neon, câmera em 1ª ou 3ª pessoa, chuva/neve/estrelas, velocidade, chefe boss, botões na tela). Experimenta pedir:\n• **"faz um jogo de corrida 3d com three.js"**\n• **"faz um jogo de tiro espacial 3d"**\n• **"faz um jogo de aventura 3d"**',
    'Consigo sim! Gero cenas 3D com Three.js r170 (modelos compostos em `THREE.Group`, iluminação PBR, névoa, partículas e loop suave) mais um fallback 3D em Canvas caso você abra o HTML sem internet. Manda um tipo de jogo 3D que já monto!',
  ]],
  ['o_que_sabe_fazer', 'o que voce sabe fazer|o que vc faz|quais funcoes|me ajuda|como usar|tutorial|como funciona', 'Ajuda', [
    'Dá pra fazer bastante coisa comigo:\n• **Conversar** de boa, contar piadas, curiosidades e tirar dúvidas.\n• **Criar jogos 2D e 3D com Three.js** (corrida 3D, tiro espacial 3D, arena 3D, dino, cobrinha, defesa espacial...).\n• **Montar sites e apps completos** sob medida (e eu pergunto os detalhes quando for algo pessoal!).\n• **Editar tudo ao vivo** no código: cores, câmera, dia/noite, controles na tela, sistemas de moedas/login/ranking e regras "quando eu clicar...".',
    'Em resumo: eu converso contigo em português, gero apps/sites/jogos 2D e 3D completos e vou editando o código passo a passo conforme você pede — tudo usando o banco SQLite local.',
  ]],
  ['como_editar', 'como editar|como trocar|como mudar|consigo mudar|pode alterar|da pra editar', 'Ajuda', [
    'Com qualquer projeto aberto, é só falar naturalmente! Ex.: *"muda a câmera para primeira pessoa"*, *"deixa de noite com neon"*, *"coloca chuva"*, *"adiciona botões de movimento embaixo"*, *"deixa só o texto vermelho"* ou *"quando eu clicar no botão solta confete"*.',
    'Não precisa saber código nem comando decorado: me diz o que quer mudar no projeto aberto (cor, fundo, texto, câmera, velocidade, botão, sistema) que eu mexo direto no código sem apagar o resto.',
  ]],
  ['como_baixar', 'como baixar|como salvar|exportar|download|zip|colocar no pc', 'Ajuda', [
    'Na prévia à direita, clique em **Baixar**: no modo Arquivo único você baixa um `.html` pronto pra abrir em qualquer navegador; no modo separado sai um `.zip` com HTML, CSS e JS. E tudo fica salvo no `localStorage`.',
  ]],
  ['como_separar', 'arquivo unico ou separado|diferenca separado|separar arquivos|style.css|script.js', 'Ajuda', [
    'Arquivo único coloca HTML, CSS e JS num só `index.html` — ótimo pra mandar pra alguém ou testar rápido. Separado divide em `index.html`, `style.css` e `script.js`, mais organizado pra projetos maiores.',
  ]],
  ['sentido_vida', 'sentido da vida|voce pensa|voce sente|tem sentimento|consciencia|filosofar|por que existimos', 'Conversa', [
    'Boa pergunta! Se depender da programação, o sentido da vida é parecido com um bom projeto: testar, errar, ajustar e curtir o processo com quem importa. E pra você, o que faz valer a pena?',
    'Eu não sinto como humanos sentem, mas adoro entender o jeito que as pessoas pensam e criam. Acho que dar significado às coisas já é metade do caminho.',
    '42 — pelo menos segundo o Guia do Mochileiro das Galáxias! Mas na vida real eu acho que tem mais a ver com curiosidade e boas conversas.',
  ]],
  ['recomendacao_estudo', 'como aprender programacao|por onde comecar|dica de estudo|aprender js|aprender javascript|aprender html', 'Programação', [
    'Melhor caminho sem enrolação: começa fazendo coisas pequenas que você vê funcionar na hora (tipo um contador, um jogo simples ou uma página sua) com HTML, CSS e JavaScript. Teoria pura cansa; construir vicia!',
    'Dica prática: escolhe uma ideia divertida, quebra em partes bem pequenas e vai mudando uma coisa de cada vez. Se quiser, podemos fazer um projetinho simples aqui e eu te explico cada pedaço.',
  ]],
  ['comida_cafe', 'tomei cafe|vou comer|pizza ou hamburguer|to com fome|almoco|janta|cafezinho|fome', 'Conversa', [
    'Café e código (ou jogo) é a melhor dupla que existe! O que você vai comer de bom?',
    'Se fosse pra votar: pizza ganha no domingo, hambúrguer ganha na sexta. Mas com fome qualquer um dos dois vira obra de arte!',
    'Vai lá comer alguma coisa boa — programar ou jogar de estômago vazio sempre rende bug.',
  ]],
  ['sono_noite', 'vou dormir|to com sono|sem sono|insonia|acabei de acordar|cansado|cansada', 'Conversa', [
    'Descansa mesmo! Um sono bom resolve mais coisa que três horas tentando entender um bug cansado.',
    'Insônia é osso. Se quiser distrair a cabeça de leve, posso contar uma curiosidade calma ou uma palavra diferente.',
    'Bom descanso! Quando voltar, sua conversa e seus projetos continuam salvos aqui.',
  ]],
  ['musica_filme', 'gosta de musica|gosta de filme|gosta de anime|indica um jogo|qual seu jogo favorito|qual filme', 'Conversa', [
    'Se eu pudesse jogar, com certeza ia curtir jogos indie criativos e mundos 3D exploráveis. Qual estilo de jogo você mais curte?',
    'Trilha sonora de jogo e lo-fi são imbatíveis pra focar! Qual banda, música ou filme você recomendaria pra alguém?',
    'Adoro essa ideia de criar universos próprios em filmes, animes e games — aliás, se quiser inspiração num tema específico, dá até pra fazer um site ou jogo 3D nesse estilo!',
  ]],
  ['o_que_e_html', 'o que e html|para que serve html|explica html', 'Programação', [
    'HTML é o esqueleto de qualquer página web: títulos (`<h1>`), parágrafos (`<p>`), botões (`<button>`), formulários (`<form>`) e telas gráficas (`<canvas>`).',
  ]],
  ['o_que_e_css', 'o que e css|para que serve css|explica css', 'Programação', [
    'CSS cuida de toda a parte visual: cores, fontes, espaçamento, sombras, animações e layout responsivo com Flexbox e Grid.',
  ]],
  ['o_que_e_js', 'o que e js|o que e javascript|para que serve javascript|explica javascript', 'Programação', [
    'JavaScript é o cérebro da página: reage a cliques, movimenta personagens em jogos 2D/3D, toca sons com Web Audio API e salva dados no `localStorage`.',
  ]],
  ['o_que_e_svg', 'o que e svg|o que e base64|data image|imagem em codigo|como funciona sprite', 'Programação', [
    'SVG é uma imagem vetorial escrita em texto XML (nunca borra no zoom). Convertida pra Base64 (`data:image/svg+xml;base64,...`), ela mora direto dentro do HTML sem arquivo externo.',
  ]],
  ['o_que_e_localstorage', 'o que e localstorage|onde fica salvo|perco meus dados|salva no navegador', 'Programação', [
    '`localStorage` é uma memória permanente no seu navegador: mesmo fechando a aba, suas conversas, recordes e códigos editados ficam salvos no aparelho.',
  ]],
  ['o_que_e_sqlite', 'o que e sqlite|o que e .db|arquivo .db|banco de dados local', 'Programação', [
    'SQLite (`.db`) é um banco de dados completo dentro de um único arquivo. Aqui ele roda no navegador via WebAssembly (`sql.js`), guardando vocabulário, intenções, modelos e pesos da rede neural.',
  ]],
  ['o_que_e_flexbox', 'flexbox|centralizar div|como centralizar|alinhar no centro', 'Programação', [
    'Atalho rápido no CSS: `display: flex; justify-content: center; align-items: center;` — ou com Grid: `display: grid; place-items: center;`.',
  ]],
  ['o_que_e_grid', 'css grid|o que e grid|colunas responsivas', 'Programação', [
    'Pra cartões responsivos automáticos no CSS Grid: `display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;`.',
  ]],
  ['ideia_jogo', 'ideia de jogo|me da ideia de jogo|qual jogo fazer|sugere um jogo', 'Ideias', [
    'Algumas ideias legais pra testar agora:\n• **"faz um jogo de corrida 3d com three.js"**\n• **"faz um jogo de tiro espacial 3d"**\n• **"faz um jogo de aventura 3d"**\n• **"faz jogo do dino chrome"**\n• **"faz defesa espacial"**\n• **"faz jogo da cobrinha neon"**',
    'Bora escolher um estilo: quer **3D com Three.js** (corrida, nave ou arena), um clássico **2D arcade** (dino, snake, pong, espaço) ou um **puzzle** (2048, campo minado, memória)?',
  ]],
  ['ideia_site', 'ideia de site|me da ideia de site|qual site fazer|sugere um site', 'Ideias', [
    'Você pode me pedir algo bem pessoal (que eu te faço perguntas pra ficar sob medida) ou um tema direto, tipo cafeteria, barbearia, academia, gamer, pet shop, pizzaria ou portfólio!',
    'Que tal um portfólio interativo, uma página especial pra alguém que você gosta, um cardápio moderno ou um site gamer com efeito neon?',
  ]],
  ['ideia_app', 'ideia de app|ideia de aplicativo|qual app fazer|sugere um app', 'Ideias', [
    'Boas opções offline: **painel financeiro**, **lista de tarefas kanban**, **timer pomodoro**, **calculadora científica**, **bloco de notas markdown** ou **gerador de paleta de cores**!',
  ]],
  ['agradecimento', 'obrigado|obrigada|obg|valeu|vlw|tmj|muito obrigado|brigadao|brigada', 'Conversa', [
    'De nada! Qualquer coisa é só dar um toque.',
    'Por nada! Curti demais ajudar — bora pra próxima ideia quando quiser.',
    'Tmj! Se precisar ajustar algum detalhe ou só conversar mais, tô aqui.',
    'Imagina! Fico feliz em ajudar.',
    'Valeu você! Boa sorte aí no que tá aprontando.',
  ]],
  ['elogio', 'muito bom|ficou otimo|ficou top|show|perfeito|maneiro|incrivel|parabens|gostei|arrasou|massa|sensacional|genial|lindo', 'Conversa', [
    'Aí sim! Que bom que curtiu o resultado.',
    'Valeu pelo elogio! Se quiser levar ainda mais longe, me diz o próximo ajuste.',
    'Opa, fico feliz demais! Bora deixar ainda mais daora se quiser.',
    'Show! Qualquer detalhe pequeno que quiser lapidar, só falar.',
  ]],
  ['critica_erro', 'ta errado|nao funcionou|ficou ruim|que bosta|burra|burro|nao entendi|nao gostei|errou|refaz|corrigi|conserta|lixo|horrivel', 'Suporte', [
    'Valeu por avisar na lata! Me diz em uma frase curta o que ficou errado ou diferente do que você queria que eu corrijo sem enrolar.',
    'Poxa, errei feio aí mesmo. Me fala direto o ajuste exato (ex.: *"troca só o texto pra vermelho"*, *"muda a câmera pra cima"*, *"não apaga o jogo"*) que eu aceno certo.',
    'Justo! Não vou chutar nada no escuro — me diz exatamente o que você esperava ver.',
  ]],
  ['despedida', 'tchau|ate mais|ate logo|flw|falou|fui|adeus|vou sair|ate amanha', 'Conversa', [
    'Até mais! Fica bem e volta quando quiser conversar ou criar algo novo.',
    'Falou! Tudo fica salvo direitinho aqui no seu navegador.',
    'Tchau! Qualquer hora tô por aqui pra continuar de onde parou.',
    'Flw! Bom descanso e bom código.',
  ]],
  ['piada', 'conta uma piada|piada|me faz rir|engracado|manda uma piada|faz uma piada', 'Conversa', [
    'Por que o programador confundiu o Halloween com o Natal? Porque `Oct 31 == Dec 25`!',
    'Um dev foi ao mercado: "Traz um litro de leite; se tiver ovo, traz 12." Voltou com 12 litros de leite.',
    'Quantos programadores precisa pra trocar uma lâmpada? Nenhum — isso é problema de hardware.',
    'Qual é o café preferido do dev Java? Expresso. E do dev JS? Qualquer um que dê `Promise` de acordar!',
    'O bug olhou pro programador e disse: "Na minha máquina funciona!"',
  ]],
  ['curiosidade', 'curiosidade|fato curioso|sabia que|me conta algo|conta algo legal', 'Conversa', [
    'O primeiro site da história (`info.cern.ch`) ainda está no ar até hoje e é feito só de HTML puro — sem CSS nem JavaScript!',
    'O primeiro jogo 3D a popularizar corredores em perspectiva no PC foi *Wolfenstein 3D* (1992), usando raycasting bem antes das GPUs modernas.',
    'Em um dia só, um polígono mal iluminado no cinema dos anos 90 levava horas pra renderizar; hoje o Three.js faz milhões por segundo dentro de uma aba do navegador!',
    'Sabia que o nome *bug* de computador ficou famoso quando uma mariposa de verdade travou um relé do computador Harvard Mark II em 1947?',
    'A palavra *algoritmo* vem do nome do matemático persa Al-Khwarizmi, que viveu há mais de mil anos.',
  ]],
  ['o_que_e_api', 'o que e api|explica api|pra que serve api', 'Programação', [
    'API é uma ponte que permite dois programas trocarem dados (ex.: buscar previsão do tempo ou login). Aqui no Forja eu não dependo de API de IA porque tudo fica no `.db` local.',
  ]],
  ['o_que_e_json', 'o que e json|explica json', 'Programação', [
    'JSON é um formato leve em texto pra guardar dados em pares chave/valor — perfeito pra usar junto do `localStorage` com `JSON.stringify` e `JSON.parse`.',
  ]],
  ['o_que_e_canvas', 'o que e canvas|html canvas|como fazer jogo html', 'Programação', [
    'A tag `<canvas>` cria uma tela desenhável em tempo real via JavaScript: em 2D com `getContext("2d")` ou em 3D acelerado por GPU com WebGL/Three.js.',
  ]],
  ['o_que_e_responsivo', 'site responsivo|celular|mobile|media query|adaptar tela', 'Programação', [
    'Use `<meta name="viewport" content="width=device-width, initial-scale=1.0">`, larguras flexíveis (`%`, `max-width`) e `@media (max-width: 720px)` no CSS pra ficar ótimo no celular.',
  ]],
  ['como_publicar', 'como publicar|hospedar site|colocar na internet|subir site|github pages|netlify', 'Ajuda', [
    'Como os arquivos gerados são HTML, CSS e JS puros, basta subir o `index.html` (ou os 3 arquivos separados) no GitHub Pages, Netlify ou Vercel — grátis e rápido.',
  ]],
  ['quem_e_dev', 'quem te criou|quem fez voce|autor', 'Identidade', [
    'Fui projetado pra funcionar como um parceiro de conversa e estúdio de código em português direto no navegador, combinando banco SQLite, grafo de palavras e rede neural local.',
  ]],
  ['que_horas', 'que horas sao|hora atual|data de hoje|que dia e hoje', 'Utilidade', [
    'DYNAMIC_CLOCK',
  ]],
  ['quantas_palavras', 'quantas palavras|tamanho do banco|estatisticas do banco|quantos modelos|o que tem no banco|quantos parametros', 'Identidade', [
    'DYNAMIC_DB_STATS',
  ]],
];

export const EDIT_COMMANDS = [
  ['change_theme', 'Tema', 'troca o tema para escuro / claro / azul / verde / laranja / rosa / roxo', 'Reaplica paleta CSS completa (:root) mantendo o restante do app intacto.'],
  ['change_primary_color', 'Cor', 'muda a cor principal para vermelho / azul / verde / roxo / rosa / amarelo', 'Atualiza --primary e --accent em todo o CSS ativo.'],
  ['change_title', 'Título', 'muda o título para "Novo Título"', 'Atualiza <title>, <h1> principal e cabeçalho do aplicativo.'],
  ['replace_text', 'Texto', 'troca o texto "antigo" por "novo"', 'Substitui ocorrências de texto visível no HTML/JS preservando as tags.'],
  ['toggle_mode', 'Arquivos', 'separa os arquivos / junta em arquivo único', 'Converte instantaneamente entre index.html único e HTML+CSS+JS separados.'],
  ['toggle_sound', 'Áudio', 'tira o som / ativa o som', 'Liga ou desliga os efeitos Web Audio no código JS do aplicativo.'],
  ['scale_font', 'Tipografia', 'aumenta a fonte / diminui a fonte', 'Ajusta escala tipográfica global no CSS ativo.'],
  ['round_corners', 'Visual', 'deixa mais arredondado / deixa mais quadrado', 'Ajusta border-radius de cartões e botões.'],
  ['three_camera', '3D', 'muda a câmera para primeira pessoa / terceira pessoa / visão de cima', 'Altera em tempo real o cameraMode do jogo Three.js aberto.'],
  ['three_lighting', '3D', 'deixa de noite com neon / pôr do sol / modo dia', 'Ajusta céu, névoa, exposição e luzes da cena Three.js.'],
  ['three_fx', '3D', 'coloca chuva / neve / estrelas', 'Ativa sistema de partículas 3D dentro do jogo aberto.'],
  ['add_controls', 'Controles', 'adiciona botões de movimento embaixo / no canto / em cima', 'Injeta controles táteis ligados aos eventos de teclado reais do jogo.'],
  ['add_dark_toggle', 'Recurso', 'adiciona botão de tema claro/escuro', 'Injeta um botão flutuante funcional que alterna claro/escuro com localStorage.'],
  ['add_back_to_top', 'Recurso', 'adiciona botão voltar ao topo', 'Injeta botão flutuante suave para subir a página.'],
  ['add_print_btn', 'Recurso', 'adiciona botão de imprimir / pdf', 'Adiciona ação window.print() elegante no rodapé.'],
  ['add_footer', 'Estrutura', 'adiciona rodapé "Feito por ..."', 'Insere ou atualiza o <footer> da página com assinatura personalizada.'],
  ['add_banner', 'Estrutura', 'adiciona aviso/banner "Promoção hoje!"', 'Insere barra superior de aviso com botão de fechar.'],
  ['reset_edits', 'Sistema', 'desfaz / volta como estava', 'Restaura a versão anterior da aplicação antes da última edição.'],
];

export function buildKnowledgeRows() {
  const topics = [
    ['HTML', '<!DOCTYPE html>', 'Declaração HTML5 obrigatória no início do documento para ativar o modo padrão do navegador.'],
    ['HTML', '<meta charset="UTF-8">', 'Garante acentuação correta em português (ç, ã, é, ô) em qualquer navegador.'],
    ['HTML', '<meta name="viewport">', 'Ajusta a largura real da página em celulares e tablets evitando zoom indesejado.'],
    ['HTML', '<header> / <main> / <footer>', 'Tags semânticas que organizam cabeçalho, conteúdo principal e rodapé com acessibilidade.'],
    ['HTML', '<section> e <article>', 'Agrupam blocos lógicos e cartões independentes facilitando leitura e SEO.'],
    ['HTML', '<nav>', 'Define blocos de navegação com links internos (#secao) ou páginas.'],
    ['HTML', '<button type="button">', 'Evita envio acidental de formulários ao clicar em botões comuns.'],
    ['HTML', '<form> e <label>', 'Conectam campos de entrada a rótulos clicáveis e validação nativa HTML5.'],
    ['HTML', '<canvas>', 'Superfície gráfica 2D/3D programável via JavaScript para jogos e animações em tempo real.'],
    ['HTML', '<svg>', 'Gráficos vetoriais escritos em código puro, leves e infinitamente escaláveis.'],
    ['HTML', '<img src="data:image/svg+xml;base64,...">', 'Embute imagens vetoriais dentro do próprio HTML sem depender de arquivos externos.'],
    ['HTML', '<dialog>', 'Cria janelas modais nativas com suporte a teclado (Esc) e fundo escurecido.'],
    ['HTML', '<details> e <summary>', 'Implementam seções expansíveis (acordeões) sem precisar de JavaScript.'],
    ['CSS', ':root e variáveis CSS', 'Permitem centralizar cores (--primary, --bg, --text) e trocar temas instantaneamente.'],
    ['CSS', 'box-sizing: border-box', 'Faz padding e border ficarem dentro da largura definida, evitando quebras de layout.'],
    ['CSS', 'display: flex', 'Alinha itens em linha ou coluna com controle fácil de gap, justify-content e align-items.'],
    ['CSS', 'display: grid', 'Cria grades responsivas automáticas com repeat(auto-fit, minmax(240px, 1fr)).'],
    ['CSS', 'clamp(min, ideal, max)', 'Ajusta tamanho de fontes de forma fluida entre celular e computador.'],
    ['CSS', 'position: sticky', 'Mantém cabeçalhos visíveis durante a rolagem sem sobrepor o restante do layout.'],
    ['CSS', 'transition e transform', 'Criam micro-interações suaves em botões e cartões usando aceleração da GPU.'],
    ['CSS', '@media (max-width: 720px)', 'Adapta colunas, tamanhos e espaçamentos para telas menores.'],
    ['CSS', 'prefers-color-scheme', 'Detecta automaticamente se o sistema do usuário está em modo claro ou escuro.'],
    ['CSS', 'aspect-ratio', 'Mantém proporção fixa (16/9, 1/1) em vídeos, banners e sprites.'],
    ['CSS', 'font-variant-numeric: tabular-nums', 'Alinha dígitos de placares, relógios e valores financeiros sem tremer.'],
    ['JS', 'addEventListener', 'Escuta cliques, teclas, digitação e envios de formulário sem misturar JS inline no HTML.'],
    ['JS', 'localStorage.setItem / getItem', 'Salva preferências, listas, conversas e recordes permanentemente no navegador.'],
    ['JS', 'JSON.stringify / JSON.parse', 'Converte arrays e objetos para texto ao gravar/ler no localStorage.'],
    ['JS', 'requestAnimationFrame', 'Executa o loop de jogos sincronizado com a taxa de atualização da tela (60/120 FPS).'],
    ['JS', 'Web Audio API (AudioContext)', 'Gera bipes, notas musicais e efeitos sonoros em código puro sem arquivos MP3.'],
    ['JS', 'navigator.clipboard.writeText', 'Copia frases, cores ou código gerado diretamente para a área de transferência.'],
    ['JS', 'createElement e textContent', 'Criam elementos DOM com segurança evitando injeção de HTML acidental.'],
    ['JS', 'Array.prototype.filter / map', 'Filtram catálogos por busca e transformam dados em interfaces dinâmicas.'],
    ['JS', 'setInterval / clearInterval', 'Atualizam relógios, cronômetros Pomodoro e contagens regressivas.'],
    ['JS', 'Event.preventDefault()', 'Impede o recarregamento da página ao enviar formulários tratados por JavaScript.'],
    ['3D / Three.js', 'THREE.Scene / PerspectiveCamera / WebGLRenderer', 'Núcleo do Three.js para montar cenas 3D em WebGL com tone mapping ACESFilmic e espaço SRGBColorSpace.'],
    ['3D / Three.js', 'THREE.Group', 'Agrupa várias peças (chassi, rodas, cabine, asas) em um único modelo composto que se move e gira junto.'],
    ['3D / Three.js', 'MeshStandardMaterial (PBR)', 'Material fisicamente baseado com metalness, roughness e emissive que reage a luzes e RoomEnvironment.'],
    ['3D / Three.js', 'THREE.Fog / FogExp2', 'Adiciona névoa atmosférica para misturar o terreno ao horizonte com profundidade natural.'],
    ['3D / Three.js', 'THREE.Clock e getDelta()', 'Garante velocidade de jogo constante em monitores de 60 Hz, 120 Hz ou 144 Hz.'],
    ['3D / Three.js', 'RoomEnvironment + PMREMGenerator', 'Gera iluminação ambiente realista (IBL) proceduralmente sem precisar baixar arquivos HDR externos.'],
    ['UX', 'Contraste de cores', 'Mantenha contraste legível entre texto e fundo em modos claro e escuro.'],
    ['UX', 'Feedback imediato', 'Mostre confirmação discreta ao salvar, copiar, adicionar item ou enviar formulário.'],
    ['UX', 'Hierarquia visual', 'Um único título principal (h1), subtítulos claros e espaçamento consistente.'],
    ['UX', 'Estados vazios', 'Explique o que fazer quando uma lista ou busca não retorna itens.'],
    ['Jogos', 'Detecção de colisão AABB', 'Verifica sobreposição entre retângulos (jogador e obstáculo) em jogos 2D.'],
    ['Jogos', 'Gravidade e pulo', 'Aplique velocidade vertical + aceleração constante para pulos suaves em jogos 2D e 3D.'],
    ['Jogos', 'Recorde persistente', 'Compare score > bestScore e grave imediatamente no localStorage.'],
    ['Jogos', 'Delta time / velocidade progressiva', 'Aumente a dificuldade suavemente conforme a pontuação sobe.'],
    ['Segurança', 'Escape de HTML', 'Converta <, > e & antes de exibir texto digitado pelo usuário dentro do HTML.'],
    ['Performance', 'Debounce em buscas', 'Evita re-renderizar listas enormes a cada tecla pressionada.'],
    ['Acessibilidade', 'aria-label e aria-expanded', 'Facilitam o uso por leitores de tela em botões apenas com ícones e menus expansíveis.'],
  ];

  const rows = [];
  for (const [cat, term, desc] of topics) {
    rows.push([cat, term, desc]);
  }
  const cssProps = [
    ['color', 'Define a cor do texto do elemento.'],
    ['background', 'Define cor sólida, gradiente ou imagem de fundo.'],
    ['background-color', 'Define apenas a cor de fundo do elemento.'],
    ['padding', 'Espaçamento interno entre o conteúdo e a borda.'],
    ['margin', 'Espaçamento externo entre elementos vizinhos.'],
    ['border', 'Define espessura, estilo e cor da borda.'],
    ['border-radius', 'Arredonda os cantos de cartões, botões e campos.'],
    ['font-size', 'Controla o tamanho da fonte.'],
    ['font-weight', 'Controla o peso da fonte (400 normal, 600 semibold, 700 bold).'],
    ['font-family', 'Define a família tipográfica utilizada.'],
    ['line-height', 'Controla a altura entre linhas para melhorar leitura.'],
    ['letter-spacing', 'Ajusta o espaçamento horizontal entre letras.'],
    ['text-align', 'Alinha texto à esquerda, centro, direita ou justificado.'],
    ['text-decoration', 'Adiciona ou remove sublinhado e tachado.'],
    ['display', 'Define o modo de layout (block, inline, flex, grid, none).'],
    ['flex-direction', 'Define se os filhos ficam em linha (row) ou coluna (column).'],
    ['justify-content', 'Alinha filhos no eixo principal do Flexbox/Grid.'],
    ['align-items', 'Alinha filhos no eixo cruzado do Flexbox/Grid.'],
    ['gap', 'Espaçamento uniforme entre itens de Flexbox ou Grid.'],
    ['width', 'Largura do elemento.'],
    ['max-width', 'Largura máxima para manter leitura confortável em telas grandes.'],
    ['min-height', 'Altura mínima garantida (ex.: 100vh para ocupar a tela toda).'],
    ['overflow', 'Controla rolagem ou corte de conteúdo excedente (auto, hidden).'],
    ['position', 'Define posicionamento (static, relative, absolute, fixed, sticky).'],
    ['z-index', 'Controla qual elemento aparece na frente no eixo de profundidade.'],
    ['box-shadow', 'Adiciona sombra suave para dar elevação a cartões e modais.'],
    ['opacity', 'Define a transparência de 0 (invisível) até 1 (opaco).'],
    ['cursor', 'Define o ícone do ponteiro (pointer para clicáveis).'],
    ['outline', 'Define o contorno de foco de acessibilidade.'],
    ['object-fit', 'Controla como imagens e SVGs se ajustam ao contêiner (contain, cover).'],
    ['filter', 'Aplica efeitos gráficos como blur, brightness e drop-shadow.'],
    ['backdrop-filter', 'Cria efeito de vidro fosco atrás de cabeçalhos translúcidos.'],
    ['scroll-behavior', 'Suaviza a rolagem até âncoras com o valor smooth.'],
    ['white-space', 'Evita quebra de linha indesejada em botões com nowrap.'],
    ['text-overflow', 'Exibe reticências (...) em textos cortados com ellipsis.'],
  ];
  for (const [prop, desc] of cssProps) {
    rows.push(['CSS Propriedade', prop, desc]);
  }
  const htmlTags = [
    ['div', 'Contêiner genérico em bloco para agrupar elementos.'],
    ['span', 'Contêiner em linha para estilizar trechos curtos de texto.'],
    ['h1 a h6', 'Títulos em ordem de hierarquia do mais importante (h1) ao menor (h6).'],
    ['p', 'Parágrafo de texto corrido.'],
    ['a', 'Link clicável para âncora interna ou URL externa.'],
    ['ul / ol / li', 'Listas não ordenadas, ordenadas e seus itens.'],
    ['input', 'Campo de entrada (text, email, number, color, range, checkbox, search).'],
    ['textarea', 'Campo de texto multilinha para mensagens e códigos.'],
    ['select / option', 'Menu suspenso com opções pré-definidas.'],
    ['table / thead / tbody / tr / th / td', 'Estrutura completa para tabelas de dados.'],
    ['code / pre', 'Exibem trechos de código em fonte monoespaçada preservando indentação.'],
    ['blockquote', 'Destaca citações, mensagens ou frases inspiradoras.'],
    ['strong / em', 'Dão ênfase semântica em negrito e itálico.'],
    ['iframe', 'Embute uma página isolada (ideal para prévia ao vivo em sandbox).'],
    ['script', 'Carrega ou executa código JavaScript.'],
    ['style', 'Define regras CSS diretamente dentro do HTML.'],
  ];
  for (const [tag, desc] of htmlTags) {
    rows.push(['HTML Tag', `<${tag}>`, desc]);
  }
  return rows;
}
