// Biblioteca de Leis do Brasil e do Mundo em Português Simples (Kali Chat 100M)
// Explicações práticas e educativas para consulta offline (não substitui advogado!).

export const LAWS_ARTICLES = [
  // ===================== CONSTITUIÇÃO & FUNDAMENTOS =====================
  {
    id: 'lei-constituicao-1988',
    category: 'Leis do Brasil',
    title: 'Constituição Federal do Brasil (1988) e Artigo 5º',
    keywords: ['constituicao', 'constituicao federal', 'constituicao de 1988', 'cf 88', 'artigo 5', 'art 5', 'direitos fundamentais', 'lei maior', 'leis do brasil'],
    summary:
      'A **Constituição Federal de 1988** é a **lei máxima do Brasil** — nenhuma outra lei pode contrariar o que ela diz!\n\n- **Artigo 5º (direitos e garantias individuais):** todos são iguais perante a lei; liberdade de expressão (proibido o anonimato), religião e ir e vir; inviolabilidade da casa (só entra com autorização, flagrante, desastre ou ordem judicial de dia); sigilo de correspondência/dados; direito à propriedade; ninguém é obrigado a fazer nada senão por lei; presunção de inocência; direito ao silêncio.\n- **Artigo 6º (direitos sociais):** educação, saúde, alimentação, trabalho, moradia, transporte, lazer, segurança, previdência e proteção à maternidade e infância.\n- **Os 3 Poderes independentes:** **Legislativo** (faz leis: Congresso), **Executivo** (administra: Presidente/Governador/Prefeito) e **Judiciário** (julga: juízes/STF).\n\n*Aviso: conteúdo educativo — em casos reais, consulte advogado ou Defensoria Pública (gratuita).*',
    followUps: ['Código Penal explicado simples', 'CLT e direitos do trabalhador', 'Código de Defesa do Consumidor'],
  },
  {
    id: 'lei-codigo-civil',
    category: 'Leis do Brasil',
    title: 'Código Civil Brasileiro (Contratos, Família, Herança e Danos)',
    keywords: ['codigo civil', 'lei civil', 'danos morais', 'heranca', 'inventario', 'casamento civil', 'uniao estavel', 'maioridade civil', 'contratos', 'usucapiao'],
    summary:
      'O **Código Civil (Lei 10.406/2002)** regula a vida cotidiana entre pessoas e empresas:\n\n- **Maioridade civil:** começa aos **18 anos** (dos 16 aos 18 é relativamente incapaz — precisa de assistência dos pais em vários atos).\n- **Danos morais e materiais:** quem causa prejuízo a alguém por erro, negligência ou ato ilícito tem o dever de reparar.\n- **Casamento e união estável:** convivência pública, contínua e duradoura com objetivo de família gera direitos patrimoniais semelhantes ao casamento.\n- **Herança (sucessão):** bens vão para herdeiros necessários (filhos/descendentes, pais/ascendentes e cônjuge/companheiro); por testamento só é possível dispor livremente de **50%** se houver herdeiros necessários.\n- **Usucapião:** quem mora/cuida de um imóvel por muitos anos de forma mansa e sem oposição pode pedir a propriedade na Justiça conforme requisitos da lei.',
    followUps: ['Lei do Inquilinato', 'Pensão alimentícia', 'Constituição Federal de 1988'],
  },
  {
    id: 'lei-codigo-penal',
    category: 'Leis do Brasil',
    title: 'Código Penal Brasileiro (Furto vs Roubo, Honra e Legítima Defesa)',
    keywords: ['codigo penal', 'direito penal', 'furto', 'roubo', 'estelionato', 'calunia', 'difamacao', 'injuria', 'legitima defesa', 'maioridade penal', 'crime'],
    summary:
      'O **Código Penal (Decreto-Lei 2.848/1940)** define o que é crime e suas penas no Brasil:\n\n- **Maioridade penal:** **18 anos** (menores de 18 respondem pelo **ECA**, com medidas socioeducativas).\n- **Furto vs Roubo:** **furto** = pegar algo escondido, sem violência/ameaça. **Roubo** = tomar algo usando violência ou grave ameaça (pena muito maior!).\n- **Estelionato:** enganar alguém com fraude para obter vantagem (ex.: golpe do falso PIX ou site falso).\n- **Crimes contra a honra:** **Calúnia** (acusar falsamente de crime) · **Difamação** (espalhar fato que mancha a reputação) · **Injúria** (xingamento que ofende a dignidade).\n- **Legítima defesa:** usar **meios necessários e moderados** para parar uma agressão injusta atual ou prestes a acontecer (não é crime se não houver excesso!).\n- **Não existe prisão perpétua nem pena de morte** (salvo guerra declarada) no Brasil!',
    followUps: ['Prisão em flagrante e direitos', 'Lei Maria da Penha', 'Lei do Racismo e Injúria Racial'],
  },
  {
    id: 'lei-processo-direitos-preso',
    category: 'Leis do Brasil',
    title: 'Prisão em Flagrante, Habeas Corpus e Direitos Fundamentais no Processo',
    keywords: ['habeas corpus', 'mandado de seguranca', 'prisao em flagrante', 'direito ao silencio', 'presuncao de inocencia', 'processo penal', 'audiencia de custodia', 'defensoria publica'],
    summary:
      '**Garantias que protegem qualquer cidadão no Brasil:**\n- **Presunção de inocência:** ninguém é considerado culpado até o fim do processo sem recurso possível (*trânsito em julgado*).\n- **Direito ao silêncio:** você não é obrigado a produzir provas contra si mesmo.\n- **Prisão em flagrante:** só quando alguém está cometendo o crime, acabou de cometer ou é perseguido logo depois. Deve ser levado à **audiência de custódia** (juiz verifica se houve abuso) e tem direito a avisar família e advogado/Defensoria.\n- **Habeas corpus:** ação rápida para proteger o **direito de ir e vir** diante de prisão ou ameaça ilegal.\n- **Mandado de segurança:** ação contra ato ilegal/abusivo de autoridade pública.\n- **Defensoria Pública:** advogado **gratuito** do Estado para quem não pode pagar!',
    followUps: ['Constituição Federal de 1988', 'Código Penal', 'ECA — Estatuto da Criança e do Adolescente'],
  },
  {
    id: 'lei-clt-trabalho',
    category: 'Leis do Brasil',
    title: 'CLT e Direitos do Trabalhador Brasileiro',
    keywords: ['clt', 'direitos do trabalhador', 'lei trabalhista', 'ferias', 'decimo terceiro', '13 salario', 'fgts', 'aviso previo', 'hora extra', 'justa causa', 'seguro desemprego', 'licenca maternidade'],
    summary:
      'A **CLT (Consolidação das Leis do Trabalho)** reúne as regras do emprego com carteira assinada:\n\n- **Jornada:** até **8 h/dia e 44 h/semana** (hora extra paga no mínimo **+50%** em dias úteis e **+100%** em domingos/feriados).\n- **Férias:** **30 dias** a cada 12 meses + **1/3 a mais** no valor do salário!\n- **13º salário:** um salário extra por ano proporcional aos meses trabalhados.\n- **FGTS:** empresa deposita **8%** do salário todo mês (sem descontar de você!).\n- **Demissão sem justa causa:** saldo de salário + férias vencidas/proporcionais + 1/3 + 13º proporcional + aviso prévio + saque do FGTS + **multa de 40% do FGTS** + seguro-desemprego (se cumprir o tempo mínimo).\n- **Demissão por justa causa:** falta grave — recebe só saldo de salário e férias vencidas (+1/3).\n- **Licença-maternidade:** 120 dias (180 dias em empresas Cidadãs) · **Paternidade:** 5 dias (20 em empresas Cidadãs).',
    followUps: ['Lei do Estágio e Jovem Aprendiz', 'Salário bruto vs líquido e INSS', 'Impostos do Brasil'],
  },
  {
    id: 'lei-ctb-transito',
    category: 'Leis do Brasil',
    title: 'Código de Trânsito Brasileiro (CTB): Pontos, Multas e Lei Seca',
    keywords: ['ctb', 'codigo de transito', 'leis de transito', 'pontos na cnh', 'lei seca', 'multa de transito', 'suspensao da cnh', 'infracao grave'],
    summary:
      'O **CTB (Lei 9.503/1997)** organiza as regras de ruas e estradas no Brasil:\n\n- **Pontos na CNH (validade 12 meses):**\n  - Leve: **3 pontos** · Média: **4 pontos** · Grave: **5 pontos** · Gravíssima: **7 pontos**.\n- **Limite para suspensão da carteira:** **20 pontos** (com 2+ gravíssimas), **30 pontos** (com 1 gravíssima) ou **40 pontos** (sem gravíssima; motoristas profissionais EAR têm limite de 40 pontos).\n- **Lei Seca (Álcool):** tolerância **zero**! Dirigir após beber gera multa gravíssima multiplicada ×10, suspensão por 12 meses e pode ser **crime** se o índice for alto.\n- **Regras obrigatórias:** cinto de segurança para todos, cadeirinha para crianças, farol/capacete em motos, **não usar celular** dirigindo e **preferência total ao pedestre** na faixa!',
    followUps: ['Manutenção básica de carro e moto', 'Constituição Federal de 1988', 'Código Penal'],
  },
  {
    id: 'lei-eca-idoso',
    category: 'Leis do Brasil',
    title: 'ECA (Criança e Adolescente) e Estatuto da Pessoa Idosa',
    keywords: ['eca', 'estatuto da crianca', 'estatuto do adolescente', 'estatuto do idoso', 'trabalho infantil', 'jovem aprendiz', 'conselho tutelar', 'prioridade idoso'],
    summary:
      '**ECA — Lei 8.069/1990 (Criança: até 12 incompletos · Adolescente: 12 a 18 anos):**\n- Garante direito absoluto à vida, saúde, educação, lazer e família.\n- **Trabalho:** proibido para menores de **14 anos**! De **14 a 16** só como **Jovem Aprendiz**; de **16 a 18** permitido exceto noturno, perigoso ou insalubre.\n- **Conselho Tutelar** atua para proteger quando direitos são violados (Disque **100** denuncia violações).\n\n**Estatuto da Pessoa Idosa — Lei 10.741/2003 (60+ anos):**\n- Atendimento prioritário (e prioridade especial a partir de **80 anos**).\n- Transporte público urbano gratuito a partir de **65 anos** (ou 60 conforme lei local).\n- **50% de desconto (meia-entrada)** em eventos culturais, esportivos e de lazer.\n- Violência, abandono ou apropriação do dinheiro do idoso são **crimes**!',
    followUps: ['CLT e direitos do trabalhador', 'Lei Maria da Penha', 'Direitos do consumidor (CDC)'],
  },
  {
    id: 'lei-maria-da-penha',
    category: 'Leis do Brasil',
    title: 'Lei Maria da Penha (Violência Doméstica) e Canal 180',
    keywords: ['lei maria da penha', 'maria da penha', 'violencia domestica', 'medida protetiva', 'ligue 180', 'feminicidio'],
    summary:
      'A **Lei Maria da Penha (Lei 11.340/2006)** protege mulheres contra violência doméstica e familiar (parceiro atual, ex, pai, irmão ou qualquer pessoa da convivência):\n\n- **5 tipos de violência reconhecidos:** **física**, **psicológica** (ameaças, humilhação, controle), **sexual**, **patrimonial** (quebrar celular, reter dinheiro/documentos) e **moral** (calúnia, difamação, injúria).\n- **Medidas protetivas urgentes:** afastamento do agressor do lar, proibição de aproximação ou contato, suspensão de porte de arma.\n- **Descumprir medida protetiva é CRIME** (pode gerar prisão em flagrante!).\n- **Canais gratuitos 24h:** **180** (Central da Mulher) · **190** (emergência imediata / Polícia).',
    followUps: ['Código Penal brasileiro', 'Constituição Federal de 1988', 'ECA e Estatuto do Idoso'],
  },
  {
    id: 'lei-lgpd-marco-civil',
    category: 'Leis do Brasil',
    title: 'LGPD, Marco Civil da Internet e Crimes Cibernéticos',
    keywords: ['lgpd', 'lei geral de protecao de dados', 'marco civil da internet', 'carolina dieckmann', 'crime cibernetico', 'vazamento de dados', 'privacidade online'],
    summary:
      '**LGPD (Lei 13.709/2018 — Proteção de Dados):**\n- Empresas e sites precisam de **base legal/consentimento** para coletar seu CPF, e-mail, localização ou biometria.\n- **Seus direitos:** saber quais dados têm sobre você, pedir **correção**, **exclusão** ou revogar permissão a qualquer momento.\n\n**Marco Civil da Internet (Lei 12.965/2014):**\n- Garante **neutralidade da rede** (operadora não pode bloquear/diminuir velocidade de um site por preferência comercial), privacidade e liberdade de expressão.\n\n**Lei Carolina Dieckmann (Lei 12.737/2012):**\n- Invadir celular, computador ou conta de outra pessoa sem permissão (para roubar fotos, senhas ou mensagens) é **crime**, com pena agravada se houver prejuízo ou vazamento!',
    followUps: ['Segurança digital e golpes', 'Lei de Direitos Autorais', 'Constituição Federal de 1988'],
  },
  {
    id: 'lei-racismo-ambientais-inquilinato',
    category: 'Leis do Brasil',
    title: 'Lei do Racismo, Crimes Ambientais e Lei do Inquilinato',
    keywords: ['lei do racismo', 'injuria racial', 'crimes ambientais', 'maus tratos animais', 'lei do inquilinato', 'aluguel', 'despejo', 'direitos autorais', 'pensao alimenticia', 'lei de drogas', 'meia entrada'],
    summary:
      '**Outras leis essenciais do Brasil:**\n- **Racismo e Injúria Racial (Lei 7.716/89 + Lei 14.532/23):** crimes **inafiançáveis e imprescritíveis** (nunca "prescrevem"!).\n- **Crimes Ambientais (Lei 9.605/98):** desmatar ilegalmente, poluir rios ou praticar **maus-tratos a animais** (pena de reclusão de 2 a 5 anos para cães e gatos!) são crimes.\n- **Lei do Inquilinato (Lei 8.245/91):** regula aluguel; o proprietário não pode entrar na casa sem avisar nem cortar água/luz para forçar saída — despejo só por ordem judicial!\n- **Pensão Alimentícia:** direito dos filhos (e em casos específicos ex-cônjuge/pais); não pagar pode gerar prisão civil, penhora e restrição de crédito.\n- **Direitos Autorais (Lei 9.610/98):** protege livros, músicas, fotos e vídeos — em regra até **70 anos após a morte** do autor.\n- **Meia-entrada (Lei 12.933/13):** **50%** para estudantes (carteirinha oficial), idosos, PcD e jovens de baixa renda (ID Jovem).',
    followUps: ['Constituição Federal de 1988', 'Código Civil', 'Código de Defesa do Consumidor'],
  },
  {
    id: 'lei-impostos-brasil',
    category: 'Leis do Brasil',
    title: 'Principais Impostos e Tributos do Brasil (Explicado Simples)',
    keywords: ['impostos do brasil', 'irpf', 'imposto de renda', 'iptu', 'ipva', 'icms', 'iss', 'iof', 'inss', 'reforma tributaria', 'ibs', 'cbs'],
    summary:
      '**Para onde vai cada sigla:**\n- **IRPF / IRPJ (Federal):** imposto sobre a renda (salário, lucro, aluguel, investimentos).\n- **INSS (Previdência):** contribuição para aposentadoria, auxílio-doença e salário-maternidade.\n- **ICMS (Estadual):** imposto sobre mercadorias e transporte interestadual/energia.\n- **ISS (Municipal):** imposto sobre serviços (oficina, escola, médico, TI).\n- **IPTU (Municipal):** imposto anual sobre imóveis na cidade.\n- **IPVA (Estadual):** imposto anual sobre carros e motos.\n- **IOF (Federal):** imposto sobre operações financeiras (empréstimos, cartão internacional, câmbio).\n- **Reforma Tributária:** unifica vários tributos de consumo (PIS, Cofins, ICMS, ISS, IPI) gradualmente em um **IVA dual (CBS federal + IBS estadual/municipal)** para simplificar!',
    followUps: ['CLT e direitos do trabalhador', 'Como guardar dinheiro', 'Salário bruto vs líquido'],
  },

  // ===================== LEIS INTERNACIONAIS & SISTEMAS JURÍDICOS =====================
  {
    id: 'lei-sistemas-mundo',
    category: 'Leis do Mundo',
    title: 'Sistemas de Leis no Mundo (Civil Law vs Common Law vs Sharia)',
    keywords: ['leis do mundo', 'civil law', 'common law', 'sharia', 'sistema juridico', 'direito comparado', 'direitos humanos', 'onu', 'tratados internacionais', 'convencao de genebra', 'extradicao'],
    summary:
      '**Como os países organizam suas leis:**\n- **Civil Law (Direito Civil/Romano-Germânico):** baseado em **códigos escritos** (Constituição, Código Civil, Penal). Usado no **Brasil, Portugal, França, Espanha, Alemanha, Itália, Japão, América Latina**.\n- **Common Law:** muito baseado em **decisões anteriores de juízes (precedentes)** + Constituição/leis. Usado em **EUA, Reino Unido, Canadá, Austrália, Índia**.\n- **Direito Religioso (ex.: Sharia):** em alguns países do Oriente Médio, leis derivam parcialmente ou totalmente de textos religiosos.\n- **Direito Consuetudinário:** baseado em costumes tradicionais locais (comum junto a outros sistemas em partes da África e Ásia).\n\n**Leis que valem entre países:**\n- **Declaração Universal dos Direitos Humanos (ONU, 1948):** dignidade, liberdade, educação e proibição de tortura/escravidão.\n- **Convenções de Genebra:** regras da guerra (proteger civis, médicos e prisioneiros).\n- **Extradição:** entregar um acusado/condenado para outro país julgar segundo tratados (o Brasil **nunca extradita brasileiro nato**!).',
    followUps: ['Leis dos Estados Unidos', 'Leis de Portugal e União Europeia', 'Constituição Federal de 1988'],
  },
  {
    id: 'lei-paises-eua',
    category: 'Leis do Mundo',
    title: 'Leis dos Estados Unidos (Constituição, Bill of Rights e Estados)',
    keywords: ['leis dos estados unidos', 'leis dos eua', 'constituicao americana', 'primeira emenda', 'segunda emenda', 'bill of rights', 'direito americano'],
    summary:
      'Os **EUA** usam **Common Law** e têm um sistema **federalista muito descentralizado** — cada um dos 50 estados tem suas próprias leis (idade para beber, imposto de venda, porte de arma, trânsito, pena de morte variam de estado para estado!).\n\n**Constituição (1787 — uma das mais antigas em vigor) + Bill of Rights (10 primeiras emendas):**\n- **1ª Emenda:** forte liberdade de expressão, imprensa, religião e reunião.\n- **2ª Emenda:** direito dos cidadãos de possuir e portar armas (com regulações por estado).\n- **4ª Emenda:** proteção contra buscas e apreensões sem mandado.\n- **5ª Emenda:** direito de não se incriminar (*"plead the fifth"*).\n- **Maioridade:** em geral **18 anos** para votar, mas **21 anos** para comprar álcool em todo o país!',
    followUps: ['Leis do Reino Unido e Canadá', 'Sistemas de leis no mundo', 'Leis do Brasil'],
  },
  {
    id: 'lei-paises-europa',
    category: 'Leis do Mundo',
    title: 'Leis na Europa: Portugal, Reino Unido, França, Alemanha e UE',
    keywords: ['leis de portugal', 'leis da europa', 'uniao europeia', 'gdpr', 'leis do reino unido', 'magna carta', 'leis da franca', 'leis da alemanha', 'leis da espanha', 'leis da italia'],
    summary:
      '**União Europeia (UE):** 27 países seguem regras comuns em comércio, consumidor e privacidade — destaque para o **GDPR** (lei europeia de proteção de dados que inspirou a LGPD brasileira!) e o **Espaço Schengen** (livre circulação sem fronteira interna).\n\n- **Portugal:** sistema *Civil Law* muito parecido com o do Brasil; forte proteção trabalhista e consumidor. Acordos com o Brasil facilitam residência (CPLP) e equivalência de direitos.\n- **Reino Unido:** *Common Law* **sem Constituição única escrita** — baseia-se em leis históricas (como a **Magna Carta de 1215**), costumes e decisões judiciais.\n- **França:** berço do **Código Napoleônico** (base do Civil Law moderno!) e da Declaração dos Direitos do Homem (1789).\n- **Alemanha:** *Lei Fundamental (Grundgesetz)* de 1949 coloca a **dignidade humana** no Art. 1º como inviolável.\n- **Espanha e Itália:** democracias parlamentaristas com códigos escritos fortes em família, patrimônio e proteção social.',
    followUps: ['LGPD e proteção de dados', 'Leis dos Estados Unidos', 'Leis da Ásia (Japão, China e Índia)'],
  },
  {
    id: 'lei-paises-americas',
    category: 'Leis do Mundo',
    title: 'Leis nas Américas: Argentina, Uruguai, Chile, Canadá e México',
    keywords: ['leis da argentina', 'leis do uruguai', 'leis do chile', 'leis do canada', 'leis do mexico', 'leis do paraguai', 'mercosul'],
    summary:
      '- **Argentina, Chile, Uruguai, Paraguai e México:** todos seguem **Civil Law** (códigos escritos parecidos com o Brasil!). **Mercosul** facilita circulação de pessoas, RG para viajar e acordos comerciais entre Brasil, Argentina, Uruguai e Paraguai.\n- **Uruguai:** famoso por leis pioneiras de direitos civis e saúde pública.\n- **Canadá:** mistura **Common Law** (na maior parte das províncias) com **Civil Law** em Quebec (influência francesa!), com forte proteção à diversidade e sistema de saúde público universal.\n- **México:** república federal com Constituição de 1917 — uma das primeiras do mundo a colocar **direitos trabalhistas e sociais** no texto constitucional!',
    followUps: ['Leis dos Estados Unidos', 'Sistemas de leis no mundo', 'Direitos humanos e ONU'],
  },
  {
    id: 'lei-paises-asia-oceania-africa',
    category: 'Leis do Mundo',
    title: 'Leis na Ásia, Oceania e África (Japão, China, Índia, Austrália e África do Sul)',
    keywords: ['leis do japao', 'leis da china', 'leis da india', 'leis da australia', 'leis da russia', 'leis da africa do sul', 'leis dos emirados arabes', 'leis de singapura', 'leis de dubai'],
    summary:
      '- **Japão:** *Civil Law* (influência alemã/francesa) com Constituição de 1947 conhecida como "pacifista" (Art. 9º renuncia à guerra como direito soberano). Leis rígidas de trânsito, segurança pública e resíduos!\n- **China:** sistema socialista com código civil unificado (2021) e forte controle estatal sobre internet, dados e economia.\n- **Índia:** maior democracia do mundo em população; usa **Common Law** e tem uma das **Constituições mais longas do planeta**.\n- **Austrália:** *Common Law*, **voto obrigatório** (como no Brasil!) e regras sanitárias/alfandegárias rígidas para proteger a fauna local.\n- **África do Sul:** Constituição de 1996 (pós-Apartheid) reconhecida como uma das mais avançadas em **direitos humanos e igualdade**.\n- **Emirados Árabes (Dubai):** mistura leis civis modernas (para negócios/turismo) com leis islâmicas (*Sharia*) em temas de família e conduta — regras bem mais rígidas em público!\n- **Rússia:** sistema *Civil Law* federalista com forte centralização no Executivo.',
    followUps: ['Sistemas de leis no mundo', 'Leis dos Estados Unidos', 'Constituição Federal de 1988'],
  },
];
