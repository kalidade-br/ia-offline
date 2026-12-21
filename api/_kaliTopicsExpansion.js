// Mega Expansão de Conhecimento Prático em Português Simples (Kali Chat 100M)
// Saúde, primeiros socorros, finanças, economia, tecnologia, casa, estudos, redação,
// português, natureza, animais, corpo humano, carros, música, direitos, psicologia e dia a dia!

export const EVERYDAY_TOPICS_ARTICLES = [
  // ===================== SAÚDE, BEM-ESTAR & PRIMEIROS SOCORROS =====================
  {
    id: 'saude-sono',
    category: 'Saúde & Bem-Estar',
    title: 'Como Dormir Melhor e Higiene do Sono',
    keywords: ['sono', 'como dormir melhor', 'insonia', 'dormir bem', 'qualidade do sono', 'acordar cansado'],
    summary:
      '**Dormir 7 a 9 horas por noite** recarrega memória, imunidade, hormônios e músculos!\n\n- **Horário fixo:** tente dormir e acordar no mesmo horário (inclusive fim de semana).\n- **Sol de manhã:** 10 minutos de luz natural cedo ajustam o relógio biológico.\n- **Corte telas 45 min antes:** luz forte e redes sociais aceleram o cérebro.\n- **Cafeína:** evite café, energético e refrigerante de cola pelo menos **6–8 h antes** de deitar.\n- **Quarto fresco e escuro:** ambiente silencioso e fresco ajuda a pegar no sono mais rápido.\n\n*Se a insônia durar semanas, vale conversar com um médico!*',
    followUps: ['Como controlar ansiedade', 'Técnica de respiração para acalmar', 'Descanso e recuperação muscular'],
  },
  {
    id: 'saude-ansiedade-estresse',
    category: 'Saúde & Bem-Estar',
    title: 'Como Lidar com Ansiedade e Estresse (Respiração 4-7-8 e Box)',
    keywords: ['ansiedade', 'estresse', 'crise de ansiedade', 'como ficar calmo', 'respiracao', 'meditacao', 'panico', 'nervoso'],
    summary:
      '**Para acalmar o corpo na hora (funciona em 2 minutos!):**\n- **Respiração quadrada (Box):** puxe o ar pelo nariz por **4 seg** → segure **4 seg** → solte devagar pela boca por **4 seg** → segure vazio **4 seg**. Repita 5 vezes!\n- **Técnica 5-4-3-2-1:** olhe ao redor e note **5 coisas que vê, 4 que toca, 3 que ouve, 2 que cheira e 1 que saboreia** — puxa a mente de volta para o presente!\n\n**Para o dia a dia:** caminhada leve, sono regular, reduzir excesso de café/notícias ruins, anotar preocupações no papel e conversar com alguém de confiança.\n\n*Se estiver muito difícil, procurar psicólogo ou o SUS (CAPS / CVV ligue **188**, gratuito 24h) salva vidas!*',
    followUps: ['Como dormir melhor', 'Como parar de procrastinar', 'Inteligência emocional'],
  },
  {
    id: 'saude-gripe-febre-cabeca',
    category: 'Saúde & Bem-Estar',
    title: 'Gripe, Resfriado, Febre e Dor de Cabeça (Entenda Simples)',
    keywords: ['gripe', 'resfriado', 'febre', 'dor de cabeca', 'enxaqueca', 'imunidade', 'postura', 'dor nas costas'],
    summary:
      '**Gripe vs Resfriado:**\n- **Resfriado:** começa devagar, mais leve (coriza, espirro, garganta irritada).\n- **Gripe:** chega de repente, mais forte (febre alta, dor no corpo inteiro, cansaço intenso).\n- **Cuidado básico:** repouso, bastante água/sopa/soro caseiro, lavar o nariz com soro fisiológico. *Antibiótico NÃO funciona contra vírus* — só médico receita quando há bactéria!\n\n**Dor de cabeça comum:** muitas vezes é **falta de água**, fome, tela demais, sono ruim ou tensão no pescoço/postura. Beba água, descanse os olhos da tela e alongue o pescoço!\n\n**Procure médico urgente se:** febre passar de 39,5 °C, faltar ar, dor de cabeça súbita fortíssima ou rigidez no pescoço.',
    followUps: ['Primeiros socorros básicos', 'Como dormir melhor', 'Quanta água beber por dia'],
  },
  {
    id: 'saude-primeiros-socorros',
    category: 'Saúde & Bem-Estar',
    title: 'Primeiros Socorros Básicos (Queimadura, Corte, Engasgo e Desmaio)',
    keywords: ['primeiros socorros', 'queimadura', 'corte', 'sangramento', 'engasgo', 'desmaio', 'emergencia', 'samu'],
    summary:
      '**Telefones de emergência no Brasil:** SAMU **192** · Bombeiros **193** · Polícia **190** · Defesa Civil **199**.\n\n- **Queimadura leve:** lave com **água corrente fria (não gelada!) por 10–15 min**. *NUNCA passe pasta de dente, manteiga, café ou gelo!*\n- **Corte/sangramento:** aperte firme com pano limpo ou gaze por 5–10 min sem ficar tirando para olhar. Se não parar ou for fundo, pronto-socorro.\n- **Engasgo (adulto consciente):** se tosse forte, deixe tossir. Se **não consegue falar nem respirar**, faça a **Manobra de Heimlich** (abraçar por trás, punho acima do umbigo, apertar para dentro e para cima!).\n- **Desmaio:** deite a pessoa e **eleve as pernas** um pouco; solte roupas apertadas. *Nunca dê água ou café para quem ainda está tonto/desacordado!*',
    followUps: ['Gripe, resfriado e febre', 'Como lidar com ansiedade', 'Como funciona o corpo humano'],
  },
  {
    id: 'saude-diabetes-pressao-colesterol',
    category: 'Saúde & Bem-Estar',
    title: 'Pressão Alta, Diabetes e Colesterol Explicados Simples',
    keywords: ['pressao alta', 'hipertensao', 'diabetes', 'glicose', 'colesterol', 'saude bucal', 'escovar os dentes'],
    summary:
      '**Entenda sem termos difíceis:**\n- **Pressão alta (hipertensão):** é o sangue empurrando forte demais as paredes das veias. Geralmente não dá sintomas ("silenciosa")! Reduzir sal, caminhar, controlar peso e acompanhar no posto de saúde protege coração e cérebro.\n- **Diabetes:** açúcar demais no sangue porque a **insulina** (a "chave" que põe o açúcar dentro das células) não funciona bem ou falta.\n- **Colesterol:** gordura no sangue. O **LDL** em excesso entope artérias; o **HDL** ajuda a limpar. Exercício + fibras (aveia, frutas, feijão) + menos fritura ajudam muito!\n- **Saúde bucal:** escove 2–3x ao dia, use **fio dental todo dia** (escova sozinha não limpa entre os dentes!) e vá ao dentista 1–2x por ano.',
    followUps: ['Nutrição simples', 'Treino para iniciantes', 'Como dormir melhor'],
  },

  // ===================== FINANÇAS PESSOAIS & ECONOMIA =====================
  {
    id: 'financas-organizar-dinheiro',
    category: 'Finanças & Economia',
    title: 'Como Guardar Dinheiro e Regra 50-30-20',
    keywords: ['guardar dinheiro', 'economizar dinheiro', 'organizar financas', 'financas pessoais', 'regra 50 30 20', 'orcamento', 'juntar dinheiro', 'sem dinheiro'],
    summary:
      '**Método 50-30-20 (funciona com qualquer renda!):**\n- **50% Essenciais:** aluguel, água, luz, comida, transporte, remédio.\n- **30% Lazer e vontades:** passeio, delivery, streaming, roupa.\n- **20% Futuro:** quitar dívidas caras, montar reserva e investir.\n\n*(Se hoje 20% for pesado, comece com **5% ou R$ 20 por semana** — o hábito importa mais que o valor!)*\n\n**Dicas práticas:** anote TODO gasto por 30 dias (os "gastinhos" invisíveis somam centenas!); espere **48 horas** antes de comprar algo não essencial; **pague-se primeiro** assim que o dinheiro cair.',
    followUps: ['Reserva de emergência', 'Cartão de crédito e juros', 'Como sair das dívidas'],
  },
  {
    id: 'financas-reserva-investimentos',
    category: 'Finanças & Economia',
    title: 'Reserva de Emergência, CDB, CDI, Selic e Tesouro Direto',
    keywords: ['reserva de emergencia', 'investir', 'investimentos', 'tesouro direto', 'selic', 'cdi', 'cdb', 'poupanca', 'juros compostos', 'renda fixa'],
    summary:
      '**Passo 1 — Reserva de Emergência:** antes de pensar em ações ou cripto, junte **3 a 6 meses do seu gasto mensal** em um lugar seguro e que dê para sacar rápido (liquidez diária):\n- **Tesouro Selic** (governo federal, baixíssimo risco)\n- **CDB 100% do CDI** de banco sólido com liquidez diária (protegido pelo FGC até R$ 250 mil)\n\n**Traduzindo a sopa de letrinhas:**\n- **Selic:** a taxa básica de juros do Brasil (quanto maior, mais a renda fixa rende e mais caro fica financiar!).\n- **CDI:** taxa que anda coladinha na Selic — usada como régua para CDBs.\n- **Poupança:** rende menos que Tesouro Selic/CDB 100% CDI e só rende no "aniversário" de 30 dias!\n- **Juros compostos:** "juros sobre juros" — trabalha **a seu favor** investindo e **contra você** no cartão atrasado!',
    followUps: ['Regra 50-30-20', 'Cartão de crédito e dívidas', 'O que é inflação?'],
  },
  {
    id: 'financas-cartao-dividas-inflacao',
    category: 'Finanças & Economia',
    title: 'Cartão de Crédito, Sair das Dívidas, PIX, Salário e Inflação',
    keywords: ['cartao de credito', 'sair das dividas', 'divida', 'rotativo', 'inflacao', 'pix', 'salario liquido', 'inss', 'irrf', 'clt', 'empreendedorismo'],
    summary:
      '**Cartão de crédito (regra de ouro):** pague **SEMPRE o valor total** da fatura. O "rotativo" (pagar só o mínimo) é um dos juros mais caros do mundo!\n\n**Como sair das dívidas:**\n1. Liste todas as dívidas (valor, parcela e **juro**).\n2. Corte gastos supérfluos temporariamente e negocie desconto à vista ou troca de dívida cara por mais barata.\n3. Ataque primeiro a de **maior juro** (ou a menor de todas se quiser motivação rápida!).\n\n**Economia simples:**\n- **Inflação:** é o dinheiro perdendo poder de compra (mesmo R$ 100 compra menos comida com o tempo).\n- **Salário bruto vs líquido:** bruto é o do contrato; líquido é o que cai na conta depois de descontar INSS, Imposto de Renda e benefícios.\n- **PIX:** transferência instantânea 24h entre bancos no Brasil (grátis para pessoa física). *Cuidado com golpes de "PIX errado" — sempre use a opção oficial de devolução no app!*',
    followUps: ['Como guardar dinheiro', 'Como se proteger de golpes na internet', 'Direitos do consumidor'],
  },

  // ===================== TECNOLOGIA, INTERNET, PC, CELULAR & SEGURANÇA =====================
  {
    id: 'tech-seguranca-golpes',
    category: 'Tecnologia & Internet',
    title: 'Segurança Digital: Golpes, Phishing, Senhas e Backup',
    keywords: ['golpe', 'phishing', 'senha segura', 'seguranca digital', 'virus', 'hackeado', 'backup', 'autenticacao dois fatores', 'clonado'],
    summary:
      '**Como NÃO cair em golpes online:**\n- **Desconfie de urgência e dinheiro fácil:** "sua conta vai ser bloqueada agora", "ganhe R$ 500 por dia", "clique aqui para resgatar prêmio" = golpe em 99% dos casos!\n- **Confira o endereço (URL):** golpistas usam nomes parecidos (`bannco-br.site`).\n- **Ative a verificação em 2 etapas (2FA)** no WhatsApp, e-mail e bancos.\n- **Regra das senhas:** nunca use a mesma senha em tudo! Uma frase longa (*"CafeQuente@2026Chuva"*) é muito mais forte que *"123456"*.\n- **Backup 3-2-1:** fotos e arquivos importantes merecem cópia na nuvem (Google Drive/iCloud) ou HD externo — se o celular quebrar ou for roubado, você não perde nada!',
    followUps: ['Como deixar celular e PC mais rápidos', 'Como funciona a internet e Wi-Fi', 'Hardware: RAM, SSD, CPU e GPU'],
  },
  {
    id: 'tech-hardware-ram-ssd-cpu',
    category: 'Tecnologia & Internet',
    title: 'PC e Celular Explicados Simples (RAM, SSD, CPU, GPU e Deixar Rápido)',
    keywords: ['ram', 'ssd', 'hd', 'cpu', 'processador', 'gpu', 'placa de video', 'pc lento', 'celular lento', 'android vs ios', 'memoria ram', 'armazenamento'],
    summary:
      '**Analogia da mesa de escritório (nunca mais esquece!):**\n- **CPU (Processador):** o **cérebro** que resolve as tarefas.\n- **RAM (Memória):** a **mesa de trabalho** — quanto maior, mais apps abertos ao mesmo tempo sem travar!\n- **SSD / Armazenamento:** o **armário** onde ficam fotos, jogos e arquivos (SSD é até 10× mais rápido que HD antigo!).\n- **GPU (Placa de vídeo):** o **artista** que desenha jogos em 3D e vídeos.\n\n**Como deixar celular/PC mais rápido:**\n- Apague vídeos/arquivos pesados do WhatsApp e esvazie a lixeira.\n- Desinstale apps que você não abre há meses e desative programas que abrem sozinhos ao ligar o PC.\n- Reinicie o aparelho 1x por semana e mantenha pelo menos **15–20% de espaço livre**!',
    followUps: ['Como funciona a internet e Wi-Fi', 'Segurança digital e golpes', 'O que é Inteligência Artificial?'],
  },
  {
    id: 'tech-internet-wifi-ia-bitcoin',
    category: 'Tecnologia & Internet',
    title: 'Internet, Wi-Fi, Inteligência Artificial e Bitcoin (Explicado Simples)',
    keywords: ['como funciona a internet', 'wifi', 'roteador', 'dns', 'inteligencia artificial', 'o que e ia', 'bitcoin', 'criptomoeda', 'blockchain', 'algoritmo'],
    summary:
      '**Internet e Wi-Fi:** quase toda a internet viaja por **cabos submarinos de fibra óptica** no fundo do oceano! O Wi-Fi só leva esse sinal do roteador até seu celular pelo ar (sem fio). **5 GHz** é mais rápido perto do roteador; **2,4 GHz** alcança mais longe atravessando paredes.\n\n**Inteligência Artificial (IA):** programas treinados em enormes quantidades de dados para reconhecer padrões (texto, imagem, som) e prever a melhor resposta. **Ela não pensa nem sente como humano** — pode errar com total confiança!\n\n**Bitcoin e Blockchain:** dinheiro digital sem banco central. A *blockchain* é um "caderno público" copiado em milhares de computadores onde ninguém consegue adulterar uma transação sozinho. *Valor varia MUITO — nunca ponha dinheiro que você precisa para viver!*',
    followUps: ['Hardware: RAM, SSD, CPU e GPU', 'Segurança digital e golpes', 'Como estudar melhor'],
  },

  // ===================== CASA, LIMPEZA, MANUTENÇÃO & PLANTAS =====================
  {
    id: 'casa-manchas-limpeza',
    category: 'Casa & Dia a Dia',
    title: 'Como Tirar Manchas Difíceis e Dicas de Limpeza da Casa',
    keywords: ['tirar mancha', 'mancha de cafe', 'mancha de oleo', 'mancha de sangue', 'mancha de caneta', 'lavar roupa', 'limpar casa', 'mofo', 'gordura'],
    summary:
      '**Guia rápido de manchas:**\n- **Sangue:** sempre **ÁGUA FRIA** na hora (água quente cozinha e fixa a mancha!) + sabão neutro ou água oxigenada 10 vol em tecido branco.\n- **Óleo / gordura:** aplique **detergente de louça** direto na mancha seca, esfregue suave e lave depois.\n- **Café / suco / vinho:** seque sem esfregar, jogue água fria pelo avesso + sabão neutro ou bicarbonato.\n- **Desodorante amarelo na camisa:** pasta de bicarbonato + água oxigenada/vinagre branco, espere 20 min e lave.\n- **Caneta esferográfica:** algodão com álcool 70% batendo de leve (teste antes em lugar escondido!).\n\n**REGRA DE SEGURANÇA:** **NUNCA misture água sanitária (cloro) com amônia, vinagre ou álcool** — libera gases TÓXICOS perigosos!',
    followUps: ['Economia de energia e água', 'Como cuidar de plantas em casa', 'Organizar rotina e tempo'],
  },
  {
    id: 'casa-energia-agua-plantas',
    category: 'Casa & Dia a Dia',
    title: 'Economia de Energia/Água, Cuidar de Plantas e Segurança Elétrica',
    keywords: ['economizar energia', 'conta de luz', 'economizar agua', 'cuidar de plantas', 'plantas em casa', 'disjuntor', 'chuveiro', 'tomada'],
    summary:
      '**O que mais gasta luz em casa:** chuveiro elétrico, ar-condicionado, ferro de passar e geladeira velha! Banho 3 min mais curto + modo verão + borracha da geladeira vedando bem + lâmpada LED fazem a conta cair bastante.\n\n**Cuidar de plantas (regra que salva 90% delas):**\n- **Mais plantas morrem por EXCESSO de água do que por falta!** Enfie o dedo 2 cm na terra: se estiver úmida, **não regue**.\n- Vaso sempre com **furo embaixo** para a água escorrer.\n- Luz indireta serve para a maioria das plantas de dentro de casa (jiboia, espada-de-são-jorge, zamioculca).\n\n**Elétrica básica (segurança!):** antes de mexer em tomada ou resistência do chuveiro, **DESLIGUE o disjuntor no quadro**! Se o chuveiro queimar ou houver cheiro de fio derretido, chame eletricista.',
    followUps: ['Como tirar manchas difíceis', 'Como organizar rotina e tempo', 'Manutenção de carro e moto'],
  },

  // ===================== ESTUDOS, ENEM, REDAÇÃO, PORTUGUÊS & CARREIRA =====================
  {
    id: 'estudo-tecnicas',
    category: 'Estudos & Carreira',
    title: 'Como Estudar Melhor: Pomodoro, Revisão Espaçada e Memória',
    keywords: ['como estudar melhor', 'pomodoro', 'revisao espacada', 'mapa mental', 'memoria', 'foco', 'concentracao', 'estudar para prova', 'enem'],
    summary:
      '**Pare de só reler e grifar — isso engana o cérebro!** Use o que realmente fixa:\n- **Técnica Pomodoro:** estude focado por **25 min** (celular em outro cômodo!) → descanse **5 min**. A cada 4 blocos, faça pausa de 15–20 min.\n- **Lembrança ativa (*Active Recall*):** feche o caderno e tente **explicar o assunto em voz alta ou escrever de cabeça**. Errar faz o cérebro aprender 3× mais rápido!\n- **Revisão espaçada:** revise **1 dia depois → 7 dias depois → 30 dias depois**.\n- **Sono é metade do estudo:** o cérebro transfere o que você estudou para a memória longa enquanto você dorme!',
    followUps: ['Como fazer redação do ENEM', 'Português: porquês, crase e vírgula', 'Como parar de procrastinar'],
  },
  {
    id: 'estudo-redacao-enem',
    category: 'Estudos & Carreira',
    title: 'Como Fazer uma Ótima Redação (Estrutura Dissertativa-Argumentativa)',
    keywords: ['redacao', 'redacao do enem', 'como fazer redacao', 'dissertacao', 'proposta de intervencao', 'repertorio'],
    summary:
      '**Estrutura infalível em 4 parágrafos (~28–30 linhas):**\n1. **Introdução (5–6 linhas):** apresente o tema (com um contexto, dado, livro ou filme) + sua **tese** (opinião clara com 2 motivos/problemas).\n2. **Desenvolvimento 1 (7–8 linhas):** explique o **Problema 1** (causa → exemplo/prova → consequência).\n3. **Desenvolvimento 2 (7–8 linhas):** explique o **Problema 2** (causa → exemplo/prova → consequência).\n4. **Conclusão / Proposta de Intervenção (6–7 linhas):** responda os **5 elementos**: **Quem** vai fazer (agente) + **O quê** (ação) + **Como** (meio/modo) + **Para quê** (finalidade) + **Detalhamento**!\n\n**Dica de ouro:** use conectivos no início dos parágrafos (*Além disso, Nesse sentido, Portanto, Dessa forma*) e evite gírias ou escrever "eu acho".',
    followUps: ['Português: porquês, crase e vírgula', 'Como estudar melhor', 'Dicas de currículo e entrevista'],
  },
  {
    id: 'estudo-portugues-dicas',
    category: 'Estudos & Carreira',
    title: 'Português Fácil: Os 4 Porquês, Crase, Vírgula e Mas/Mais',
    keywords: ['porques', 'porque por que', 'crase', 'quando usar crase', 'virgula', 'mas e mais', 'mal e mau', 'a gente', 'onde e aonde', 'gramatica'],
    summary:
      '**Os 4 porquês em 10 segundos:**\n- **Por que** (separado sem acento): perguntas ou "pelo qual". (*Por que você veio?*)\n- **Porque** (junto sem acento): respostas/explicação. (*Vim porque quis.*)\n- **Por quê** (separado com acento): fim de frase! (*Você não veio, por quê?*)\n- **Porquê** (junto com acento): substantivo = "o motivo". (*Não sei o porquê.*)\n\n**Macetes salvadores:**\n- **Crase (`à`):** troque a palavra feminina por uma masculina; se virar **"ao"**, tem crase! (*Vou à praia → Vou ao parque = ✅*).\n- **Mas vs Mais:** **mas** = porém · **mais** = soma/quantidade (+).\n- **Mal vs Mau:** **mal** ↔ bem · **mau** ↔ bom!\n- **Onde vs Aonde:** **onde** = parado · **aonde** = movimento (*aonde você vai?*).',
    followUps: ['Como fazer redação do ENEM', 'Como estudar melhor', 'Diferença entre pose e posse'],
  },
  {
    id: 'carreira-curriculo-entrevista',
    category: 'Estudos & Carreira',
    title: 'Currículo, Primeiro Emprego e Dicas de Entrevista',
    keywords: ['curriculo', 'entrevista de emprego', 'primeiro emprego', 'dicas de entrevista', 'como fazer curriculo', 'linkedin', 'ingles sozinho'],
    summary:
      '**Currículo que chama atenção (1 página!):**\n- Nome, telefone/WhatsApp, e-mail profissional e cidade (não precisa CPF nem endereço completo!).\n- Objetivo curto (a vaga que você quer).\n- Experiências (ou projetos/voluntariado/cursos se for primeiro emprego) com **resultados reais**.\n- Revisão sem erros de português! Envie sempre em **PDF**.\n\n**Na entrevista:** pesquise antes o que a empresa faz; use o método **STAR** ao contar histórias (**S**ituação → **T**arefa → **A**ção que você fez → **R**esultado); fale com calma e leve 2 perguntas legais para fazer no final (*"Como é o dia a dia dessa equipe?"*).\n\n**Aprender inglês sozinho:** 20 min/dia de contato real (música com letra, vídeos curtos com legenda em inglês, frases úteis em vez de decorar listas soltas de palavras)!',
    followUps: ['Como estudar melhor', 'Como lidar com timidez', 'Como organizar rotina'],
  },

  // ===================== NATUREZA, ANIMAIS, CORPO HUMANO & CIÊNCIA SIMPLES =====================
  {
    id: 'pet-cachorro-gato',
    category: 'Animais & Natureza',
    title: 'Como Cuidar Bem de Cachorro e Gato',
    keywords: ['cuidar de cachorro', 'cuidar de gato', 'racao', 'o que cachorro nao pode comer', 'gato', 'cachorro', 'vacina', 'pet'],
    summary:
      '**Cuidados essenciais (cão e gato):** água fresca trocada todo dia, ração própria para a idade, vacinas/vermífugo em dia e carinho/brincadeiras.\n\n**Alimentos PROIBIDOS / tóxicos para pets:**\n- **Chocolate** (tóxico para o coração!), **uva e uva-passa** (lesam rins), **cebola e alho**, **xilitol** (adoçante), **osso cozido** (quebra em lascas perigosas!), café e álcool.\n\n**Dica para gatos:** gatos bebem pouca água — espalhe potinhos longe da comida/areia (fonte ajuda muito!) e ofereça sachê úmido às vezes para proteger os rins. Limpe a caixa de areia todo dia!\n\n**Dica para cachorros:** passeio diário é saúde mental, não só xixi — farejar gasta energia e reduz ansiedade!',
    followUps: ['Primeiros socorros básicos', 'Como cuidar de plantas em casa', 'Por que o céu é azul?'],
  },
  {
    id: 'ciencia-corpo-humano',
    category: 'Ciência Simples',
    title: 'Corpo Humano Explicado Simples (Coração, Cérebro, Pulmões e Digestão)',
    keywords: ['corpo humano', 'coracao', 'cerebro', 'pulmoes', 'digestao', 'sangue', 'sistema imunologico', 'ossos', 'musculos'],
    summary:
      '**Seu corpo é uma máquina absurda:**\n- **Coração:** bomba incansável do tamanho de um punho fechado — bate ~**100 mil vezes por dia** levando oxigênio e nutrientes pelo sangue!\n- **Cérebro:** só ~2% do seu peso, mas gasta **20% de toda a energia** do corpo! Controla memória, emoções, movimentos e sonhos.\n- **Pulmões:** trocam o gás carbônico pelo oxigênio que cada célula precisa para viver.\n- **Digestão:** começa **na boca** (mastigar bem facilita tudo!), passa pelo estômago (ácido dissolve a comida) e no intestino os nutrientes vão para o sangue.\n- **Ossos e músculos:** temos **206 ossos** na fase adulta e mais de **600 músculos**!',
    followUps: ['Como dormir melhor', 'Nutrição simples', 'Como funciona a fotossíntese?'],
  },
  {
    id: 'ciencia-cotidiano',
    category: 'Ciência Simples',
    title: 'Ciência do Dia a Dia (Céu Azul, Arco-Íris, Raio, Gelo e Micro-ondas)',
    keywords: ['por que o ceu e azul', 'arco iris', 'arco-iris', 'raio', 'trovao', 'terremoto', 'vulcao', 'por que gelo flutua', 'micro ondas', 'mares', 'fotossintese'],
    summary:
      '**Explicações rápidas sem enrolação:**\n- **Por que o céu é azul?** A luz do Sol tem todas as cores. O ar espalha muito mais o **azul** (onda curta) do que o vermelho — por isso de dia vemos tudo azulado!\n- **Arco-íris:** gotinhas de chuva funcionam como mini prismas separando a luz branca do Sol em 7 cores.\n- **Raio vs Trovão:** acontecem juntos! Vemos o raio primeiro porque a luz é ~1 milhão de vezes mais rápida que o som. *Conte os segundos até o trovão e divida por 3 = distância em km!*\n- **Por que o gelo flutua?** Quando a água congela, as moléculas se afastam formando cristais com espaços vazios — fica menos densa que a água líquida!\n- **Micro-ondas:** ondas eletromagnéticas fazem as **moléculas de água** da comida vibrarem rápido, gerando calor!\n- **Marés:** a gravidade da **Lua** puxa a água dos oceanos!',
    followUps: ['Corpo humano explicado simples', 'Como funciona a internet', 'Sistema solar resumido'],
  },

  // ===================== CARROS, MOTOS & TRÂNSITO =====================
  {
    id: 'auto-manutencao',
    category: 'Carros & Motos',
    title: 'Manutenção Básica de Carro e Moto (Óleo, Pneu, Freio e Economia)',
    keywords: ['manutencao de carro', 'oleo do carro', 'calibrar pneu', 'alcool ou gasolina', 'etanol ou gasolina', 'economizar combustivel', 'bateria', 'freio', 'moto'],
    summary:
      '**Checklist básico para não ficar na mão:**\n- **Óleo do motor:** confira o nível com o motor frio e troque no prazo/km do manual (evita fundir o motor!).\n- **Pneus:** calibre **a cada 15 dias** (com pneu frio!) + faça rodízio a cada 10 mil km.\n- **Água/aditivo do radiador:** *NUNCA abra com motor quente!* Olhe sempre o nível no reservatório.\n- **Etanol ou Gasolina (regra prática):** divida o preço do etanol pelo da gasolina. Se der **até 0,70**, etanol costuma compensar (mas depende do consumo do seu carro!).\n- **Economizar combustível:** acelere suave, mantenha velocidade constante, evite carregar peso inútil no porta-malas e use pneus calibrados.',
    followUps: ['Direitos do consumidor', 'Como guardar dinheiro', 'Documentos importantes no Brasil'],
  },

  // ===================== MÚSICA, VIAGEM, DOCUMENTOS & DIREITOS =====================
  {
    id: 'cultura-musica-violao',
    category: 'Música & Arte',
    title: 'Música Básica e Violão para Iniciantes (Notas, Acordes e Ritmo)',
    keywords: ['musica', 'teoria musical', 'notas musicais', 'acordes', 'aprender violao', 'violao', 'guitarra', 'ritmo', 'compasso'],
    summary:
      '**As 7 notas musicais:** **Dó (C) · Ré (D) · Mi (E) · Fá (F) · Sol (G) · Lá (A) · Si (B)**.\n\n**O que é um acorde?** São **3 ou mais notas tocadas juntas**! Maiores (*C, G, D*) soam mais alegres/abertos; menores (*Am, Em, Dm*) soam mais melancólicos!\n\n**Começando no violão (sem desistir na 1ª semana):**\n- Comece aprendendo só **4 acordes fáceis**: **G, D, Em e C** — com eles você já toca dezenas de músicas pop, sertanejo e rock!\n- Pratique **15 min por dia** trocando devagar entre dois acordes (no ritmo do metrônomo!).\n- A dor na ponta dos dedos é normal só nas primeiras 2 semanas até criar calejado.',
    followUps: ['Como estudar melhor', 'Como lidar com procrastinação', 'Planejar viagem barata'],
  },
  {
    id: 'direitos-consumidor-documentos',
    category: 'Direitos & Cidadania',
    title: 'Direitos do Consumidor (CDC) e Documentos Importantes no Brasil',
    keywords: ['direitos do consumidor', 'cdc', 'troca de produto', 'garantia', 'arrependimento 7 dias', 'compra online', 'cpf', 'passaporte', 'cnh', 'carteira de trabalho', 'gov br'],
    summary:
      '**Direitos do consumidor que todo brasileiro deve saber (CDC):**\n- **Compras pela internet/fora da loja:** você tem **7 dias** para se arrepender e devolver com **reembolso total** (inclusive frete!), mesmo sem defeito!\n- **Garantia legal:** **30 dias** para produtos não duráveis (comida) e **90 dias** para duráveis (celular, TV, móvel) — mesmo sem pagar garantia estendida.\n- **Produto com defeito:** a loja/fabricante tem até **30 dias** para consertar. Passou disso, você escolhe: **novo produto, dinheiro de volta ou abatimento**!\n- **Venda casada é PROIBIDA** (ex.: obrigar a comprar seguro para levar empréstimo/cartão).\n\n**Documentos e serviços:** a maioria hoje está no app **gov.br** (Carteira de Trabalho Digital, CNH Digital, CPF e novo RG/CIN). Para viajar para países do Mercosul (Argentina, Uruguai, Chile, Paraguai), RG recente ou passaporte bastam!',
    followUps: ['Como planejar viagem barata', 'Como sair das dívidas', 'Segurança digital e golpes'],
  },
  {
    id: 'viagem-barata',
    category: 'Viagem & Lazer',
    title: 'Como Planejar uma Viagem Barata sem Perrengue',
    keywords: ['viagem barata', 'planejar viagem', 'passagem barata', 'mala de viagem', 'dicas de viagem', 'viajar'],
    summary:
      '**Checklist para viajar gastando pouco:**\n1. **Flexibilidade salva dinheiro:** voos na terça/quarta e fora de feriados/férias escolares custam muito menos.\n2. **Reserve antes:** passagens costumam ficar boas entre 30–60 dias antes (nacional) e 2–4 meses (internacional).\n3. **Hospedagem com cozinha/café da manhã** corta boa parte dos gastos com comida.\n4. **Mala inteligente:** enrole as roupas (amassa menos e cabe mais!), leve só o essencial + kit básico (remédio habitual, carregador, documento, cópia digital no e-mail).\n5. **Roteiro leve:** 2 ou 3 passeios principais por dia — sobra tempo para curtir de verdade!',
    followUps: ['Direitos do consumidor', 'Como guardar dinheiro', 'Segurança digital e golpes'],
  },

  // ===================== PSICOLOGIA, HÁBITOS & RELACIONAMENTOS =====================
  {
    id: 'mente-procrastinacao-habitos',
    category: 'Desenvolvimento Pessoal',
    title: 'Como Parar de Procrastinar e Criar Hábitos (Disciplina vs Motivação)',
    keywords: ['procrastinar', 'procrastinacao', 'preguica', 'habitos', 'disciplina', 'motivacao', 'foco', 'produtividade', 'organizar rotina', 'mudar de vida'],
    summary:
      '**Motivação vem e vai — o que sustenta resultado é hábito e ambiente!**\n- **Regra dos 2 minutos:** para começar qualquer tarefa chata, comprometa-se a fazer só **2 minutos**. Começar é 80% da batalha!\n- **Quebre em passos minúsculos:** em vez de *"arrumar a casa"*, escreva *"guardar só a roupa da cama"*.\n- **Facilite o bem, dificulte o ruim:** deixe a garrafa d\'água e o livro na mesa; tire redes sociais da tela inicial do celular!\n- **Nunca falhe 2 dias seguidos:** errou hoje? Tudo bem — volte amanhã sem culpa.',
    followUps: ['Como estudar melhor', 'Como dormir melhor', 'Como lidar com ansiedade'],
  },
  {
    id: 'mente-comunicacao-amigos',
    category: 'Desenvolvimento Pessoal',
    title: 'Inteligência Emocional, Timidez, Amizade e Comunicação',
    keywords: ['inteligencia emocional', 'timidez', 'como fazer amigos', 'comunicacao', 'conflito', 'briga', 'critica', 'pedir desculpas', 'relacionamento', 'autoestima'],
    summary:
      '**Relações saudáveis na prática:**\n- **Escuta de verdade:** quando alguém desabafa, ouça primeiro em vez de já interromper dando conselho. Às vezes a pessoa só quer se sentir ouvida!\n- **Comunicação sem briga (CNV):** fale de como você *se sentiu*, não atacando o outro. (*"Eu fico triste quando…" em vez de "Você sempre…"*)\n- **Vencer a timidez:** comece pequeno — cumprimente, faça uma pergunta aberta sobre o que a outra pessoa gosta (todo mundo ama falar do que curte!).\n- **Desculpa de verdade:** reconheça o erro + diga que entende o impacto + mostre o que vai mudar. Sem *"desculpa, mas…"*!',
    followUps: ['Como lidar com ansiedade', 'Como parar de procrastinar', 'Dicas de entrevista de emprego'],
  },
];
