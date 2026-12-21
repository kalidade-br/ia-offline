// Enciclopédia Offline PT-BR, Biografias, Ciências, Flores, Países, Mitologia e Histórias (Kali Chat 100M)
// Matcher estrito: nunca substitui uma entidade (ex.: "Albert Einstein") por outro tema genérico (ex.: "História do Brasil").

import { normalizePtChat } from './_ptMorphologyEngine.js';
import { KALI_WIKI_SEED } from './_kaliWikiSeed.js';
import { KALI_EN_WIKI_SEED } from './_kaliEnWikiSeed.js';
import { RECIPES_AND_SPORTS_ARTICLES } from './_kaliRecipesSports.js';
import { EVERYDAY_TOPICS_ARTICLES } from './_kaliTopicsExpansion.js';
import { LAWS_ARTICLES } from './_kaliLawsData.js';
import { LEGAL_NUMBERED_AS_ARTICLES } from './_kaliLegalArticles.js';

export const KALI_WIKI_SEED_COUNT = KALI_WIKI_SEED.length;
export const KALI_EN_WIKI_SEED_COUNT = KALI_EN_WIKI_SEED.length;

export const KALI_ARTICLES = [
  // ===================== BIOGRAFIAS & PESSOAS HISTÓRICAS =====================
  {
    id: 'albert-einstein',
    category: 'Ciência & Biografia',
    title: 'Albert Einstein',
    keywords: ['albert einstein', 'einstein', 'teoria da relatividade', 'e=mc2', 'emc2'],
    summary:
      '**Albert Einstein (1879–1955)** foi um físico teórico nascido na Alemanha, considerado um dos maiores cientistas da história. Em **1905** (seu "ano milagroso"), publicou quatro artigos revolucionários, incluindo a **Relatividade Especial** e a famosa equação **E = mc²**, que mostrou que energia e massa são equivalentes.\n\n- Em **1915**, apresentou a **Relatividade Geral**, explicando a gravidade como a curvatura do espaço-tempo provocada por massas gigantes (como o Sol).\n- Em **1921**, ganhou o **Prêmio Nobel de Física** pela explicação do **efeito fotoelétrico** (base dos painéis solares e sensores digitais).\n- Fugiu do regime nazista nos anos 1930, viveu nos Estados Unidos e defendeu o pacifismo e os direitos civis.\n- Curiosidade: ele não foi reprovado em matemática na escola — isso é mito! Na verdade, dominava cálculo ainda adolescente.',
    followUps: ['Explica E=mc² de forma simples', 'O que é buraco negro?', 'História de Isaac Newton', 'História de Nikola Tesla'],
  },
  {
    id: 'isaac-newton',
    category: 'Ciência & Biografia',
    title: 'Isaac Newton',
    keywords: ['isaac newton', 'newton', 'leis de newton', 'lei da gravidade'],
    summary:
      '**Isaac Newton (1643–1727)** foi um físico, matemático e astrônomo inglês que revolucionou a ciência com a obra *Principia Mathematica* (1687).\n\n- **1ª Lei (Inércia)**: um corpo parado tende a ficar parado (e em movimento tende a seguir em linha reta) até que uma força aja sobre ele.\n- **2ª Lei**: **F = m × a** (força = massa × aceleração).\n- **3ª Lei (Ação e Reação)**: toda ação gera uma reação de igual intensidade e sentido oposto.\n- Também explicou a **gravitação universal**, decompôs a luz branca no espectro das cores com um prisma e co-criou o **Cálculo**. A história da maçã caindo realmente o inspirou a pensar por que a Lua não cai na Terra!',
    followUps: ['História de Albert Einstein', 'Como funciona a gravidade?', 'Me dá um exemplo das 3 leis de Newton'],
  },
  {
    id: 'nikola-tesla',
    category: 'Ciência & Biografia',
    title: 'Nikola Tesla',
    keywords: ['nikola tesla', 'tesla', 'corrente alternada'],
    summary:
      '**Nikola Tesla (1856–1943)** foi um inventor, engenheiro elétrico e físico sérvio-americano famoso por tornar viável a **corrente alternada (CA)** — o padrão de energia elétrica usado nas tomadas do mundo inteiro até hoje.\n\n- Inventou a **bobina de Tesla**, contribuiu decisivamente para o **rádio**, motores de indução e sonhava com **energia sem fio** gratuita para todos.\n- Travou a célebre "Guerra das Correntes" com Thomas Edison (que defendia corrente contínua).\n- Falava oito idiomas e tinha memória visual extraordinária: projetava máquinas inteiras dentro da mente antes de construí-las.',
    followUps: ['Como funciona a eletricidade?', 'História de Albert Einstein', 'História de Marie Curie'],
  },
  {
    id: 'marie-curie',
    category: 'Ciência & Biografia',
    title: 'Marie Curie',
    keywords: ['marie curie', 'curie', 'radioatividade', 'polonio'],
    summary:
      '**Marie Curie (1867–1934)** foi uma física e química polonesa-francesa pioneira nos estudos sobre **radioatividade** (termo criado por ela).\n\n- Foi a **primeira mulher** a ganhar um Prêmio Nobel e a **única pessoa da história** a vencer dois Nobéis em ciências diferentes: **Física (1903)** e **Química (1911)**.\n- Descobriu os elementos químicos **polônio** (em homenagem à Polônia) e **rádio**.\n- Durante a Primeira Guerra Mundial, criou unidades móveis de raio-X chamadas *"Petites Curies"* que salvaram milhares de soldados.',
    followUps: ['O que é tabela periódica?', 'História de Albert Einstein', 'História de Ada Lovelace'],
  },
  {
    id: 'leonardo-da-vinci',
    category: 'Arte & Biografia',
    title: 'Leonardo da Vinci',
    keywords: ['leonardo da vinci', 'da vinci', 'mona lisa', 'monalisa'],
    summary:
      '**Leonardo da Vinci (1452–1519)** foi o maior gênio do **Renascimento**: pintor, escultor, inventor, anatomista, engenheiro e cientista italiano.\n\n- Pintou obras lendárias como a **Mona Lisa** e **A Última Ceia**.\n- Em seus cadernos de anotações (muitos escritos espelhados, da direita para a esquerda), desenhou protótipos de helicóptero, paraquedas, tanque de guerra e estudos detalhados do corpo humano.\n- Unia arte e ciência como uma coisa só: estudava luz, músculos e água para pintar com realismo inédito.',
    followUps: ['O que foi o Renascimento?', 'História de Van Gogh', 'História de Galileu Galilei'],
  },
  {
    id: 'charles-darwin',
    category: 'Ciência & Biografia',
    title: 'Charles Darwin',
    keywords: ['charles darwin', 'darwin', 'selecao natural', 'evolucao das especies'],
    summary:
      '**Charles Darwin (1809–1882)** foi um naturalista inglês que formulou a teoria da **evolução por seleção natural**, publicada em *A Origem das Espécies* (1859).\n\n- Em sua longa viagem no navio *HMS Beagle* (incluindo passagem pelo Brasil e pelas **Ilhas Galápagos**), observou que animais da mesma espécie tinham bicos e adaptações diferentes em cada ilha.\n- A seleção natural explica que indivíduos com características mais favoráveis ao ambiente sobrevivem e passam essas características aos descendentes.',
    followUps: ['O que é DNA?', 'História dos dinossauros', 'O que é uma célula?'],
  },
  {
    id: 'galileu-galilei',
    category: 'Ciência & Biografia',
    title: 'Galileu Galilei',
    keywords: ['galileu galilei', 'galileu', 'heliocentrismo'],
    summary:
      '**Galileu Galilei (1564–1642)** foi um astrônomo, físico e matemático italiano considerado o pai da **ciência moderna** e do método experimental.\n\n- Aperfeiçoou a luneta e descobriu as **quatro maiores luas de Júpiter**, crateras na Lua e as fases de Vênus.\n- Defendeu que a Terra gira em torno do Sol (**heliocentrismo**), o que o colocou em conflito com a Inquisição.',
    followUps: ['Fala sobre o Sistema Solar', 'História de Isaac Newton', 'História de Albert Einstein'],
  },
  {
    id: 'alan-turing',
    category: 'Ciência & Biografia',
    title: 'Alan Turing',
    keywords: ['alan turing', 'turing', 'maquina de turing', 'enigma'],
    summary:
      '**Alan Turing (1912–1954)** foi um matemático e cientista da computação britânico considerado o pai da computação moderna e da inteligência artificial.\n\n- Na Segunda Guerra Mundial, ajudou a decifrar a máquina alemã **Enigma**, encurtando a guerra em anos e salvando milhões de vidas.\n- Criou o conceito teórico da **Máquina de Turing** e o **Teste de Turing**, que pergunta se uma máquina consegue conversar como um humano.',
    followUps: ['Segunda Guerra Mundial', 'História de Ada Lovelace', 'Como funciona o cérebro?'],
  },
  {
    id: 'ada-lovelace',
    category: 'Ciência & Biografia',
    title: 'Ada Lovelace',
    keywords: ['ada lovelace', 'lovelace'],
    summary:
      '**Ada Lovelace (1815–1852)** foi uma matemática inglesa reconhecida como a **primeira pessoa programadora da história**.\n\n- Em 1843, escreveu o primeiro algoritmo destinado a ser executado pela *Máquina Analítica* de Charles Babbage.\n- Ela enxergou além dos números: previu que computadores um dia criariam **música, arte e textos**!',
    followUps: ['História de Alan Turing', 'História de Marie Curie'],
  },
  {
    id: 'stephen-hawking',
    category: 'Ciência & Biografia',
    title: 'Stephen Hawking',
    keywords: ['stephen hawking', 'hawking', 'radiacao hawking'],
    summary:
      '**Stephen Hawking (1942–2018)** foi um físico teórico britânico que dedicou a vida a estudar **buracos negros** e a origem do universo.\n\n- Propôs a **Radiação Hawking**, mostrando que buracos negros emitem radiação e evaporam lentamente ao longo de bilhões de anos.\n- Mesmo convivendo com esclerose lateral amiotrófica (ELA) desde jovem, escreveu o best-seller *Uma Breve História do Tempo* e inspirou milhões de pessoas.',
    followUps: ['O que é um buraco negro?', 'O que foi o Big Bang?', 'História de Albert Einstein'],
  },
  {
    id: 'santos-dumont',
    category: 'Brasil & Biografia',
    title: 'Santos Dumont',
    keywords: ['santos dumont', 'alberto santos dumont', '14 bis', '14-bis', 'pai da aviacao'],
    summary:
      '**Alberto Santos Dumont (1873–1932)** foi um inventor brasileiro pioneiro da aviação.\n\n- Em **23 de outubro de 1906**, em Paris, voou com o **14-Bis** diante de público e jurados oficiais, decolando por meios próprios (sem catapulta!).\n- Também criou o modelo **Demoiselle**, um dos primeiros aviões leves do mundo, e sempre recusou patentear suas invenções para que toda a humanidade pudesse usá-las.',
    followUps: ['História do Brasil', 'História de Ayrton Senna', 'História de Machado de Assis'],
  },
  {
    id: 'machado-de-assis',
    category: 'Literatura & Brasil',
    title: 'Machado de Assis',
    keywords: ['machado de assis', 'dom casmurro', 'bras cubas', 'capitu'],
    summary:
      '**Machado de Assis (1839–1908)** é considerado por muitos o maior escritor da literatura brasileira e fundador da **Academia Brasileira de Letras**.\n\n- Escreveu clássicos como *Memórias Póstumas de Brás Cubas* e *Dom Casmurro* (famoso pelo mistério eterno: **Capitu traiu ou não traiu Bentinho?**).\n- Ficou marcado pela ironia refinada, olhar psicológico profundo e domínio absoluto da língua portuguesa.',
    followUps: ['História de Clarice Lispector', 'História do Brasil'],
  },
  {
    id: 'clarice-lispector',
    category: 'Literatura & Brasil',
    title: 'Clarice Lispector',
    keywords: ['clarice lispector', 'clarice', 'hora da estrela'],
    summary:
      '**Clarice Lispector (1920–1977)** nasceu na Ucrânia e viveu no Brasil desde bebê, tornando-se uma das escritoras mais marcantes da literatura moderna em português.\n\n- Escreveu *A Hora da Estrela*, *Perto do Coração Selvagem* e *A Paixão segundo G.H.*\n- Sua escrita explora sentimentos íntimos, silêncios, identidade e descobertas do cotidiano com profundidade poética.',
    followUps: ['História de Machado de Assis', 'Me conta uma história poética'],
  },
  {
    id: 'ayrton-senna',
    category: 'Esporte & Brasil',
    title: 'Ayrton Senna',
    keywords: ['ayrton senna', 'senna'],
    summary:
      '**Ayrton Senna (1960–1994)** foi um lendário piloto brasileiro de Fórmula 1, **tricampeão mundial** (1988, 1990 e 1991).\n\n- Ficou famoso pela habilidade sobrenatural na chuva, voltas classificatórias históricas (65 poles) e dedicação ao país.\n- Seu legado continua vivo através do **Instituto Ayrton Senna**, que apoia a educação de milhões de estudantes no Brasil.',
    followUps: ['História de Pelé', 'História do Brasil'],
  },
  {
    id: 'pele',
    category: 'Esporte & Brasil',
    title: 'Pelé',
    keywords: ['pele', 'edson arantes', 'rei do futebol'],
    summary:
      '**Pelé (1940–2022)**, Edson Arantes do Nascimento, é considerado o **Rei do Futebol** e um dos maiores atletas da história.\n\n- Único jogador a vencer **três Copas do Mundo** (1958, 1962 e 1970).\n- Marcou mais de mil gols na carreira, defendeu o **Santos** e a **Seleção Brasileira**, e levou o nome do Brasil para o mundo inteiro.',
    followUps: ['História de Ayrton Senna', 'História do Brasil'],
  },
  {
    id: 'van-gogh',
    category: 'Arte & Biografia',
    title: 'Vincent van Gogh',
    keywords: ['van gogh', 'vincent van gogh', 'noite estrelada', 'girassois'],
    summary:
      '**Vincent van Gogh (1853–1890)** foi um pintor pós-impressionista holandês famoso por suas pinceladas vibrantes e cores intensas.\n\n- Pintou obras inesquecíveis como ***A Noite Estrelada*** e a série ***Os Girassóis***.\n- Em vida vendeu pouquíssimos quadros, mas hoje é um dos artistas mais admirados de toda a história.',
    followUps: ['Fala sobre a flor Girassol', 'História de Leonardo da Vinci'],
  },
  {
    id: 'cleopatra',
    category: 'História & Biografia',
    title: 'Cleópatra VII',
    keywords: ['cleopatra', 'rainha do egito'],
    summary:
      '**Cleópatra VII (69 a.C.–30 a.C.)** foi a última faraó do **Egito Antigo** (da dinastia ptolemaica).\n\n- Falava vários idiomas (incluindo egípcio, grego e latim) e foi uma estrategista política brilhante.\n- Aliou-se a Júlio César e depois a Marco Antônio para proteger a independência do Egito diante de Roma.',
    followUps: ['Fala sobre o Egito Antigo', 'História de Roma Antiga'],
  },
  {
    id: 'zumbi-dos-palmares',
    category: 'Brasil & Biografia',
    title: 'Zumbi dos Palmares',
    keywords: ['zumbi dos palmares', 'quilombo dos palmares', 'dia da consciencia negra'],
    summary:
      '**Zumbi dos Palmares (1655–1695)** foi o principal líder do **Quilombo dos Palmares**, o maior símbolo de resistência negra contra a escravidão no Brasil colonial.\n\n- A data de sua morte, **20 de novembro**, tornou-se o **Dia da Consciência Negra** no Brasil.',
    followUps: ['História do Brasil', 'História de Tiradentes'],
  },
  {
    id: 'tiradentes',
    category: 'Brasil & Biografia',
    title: 'Tiradentes',
    keywords: ['tiradentes', 'inconfidencia mineira', 'joaquim jose da silva'],
    summary:
      '**Tiradentes (1746–1792)**, Joaquim José da Silva Xavier, foi um dos líderes da **Inconfidência Mineira**, movimento que buscava a independência de Minas Gerais e o fim dos impostos abusivos da Coroa Portuguesa.\n\n- Preso e executado em **21 de abril de 1792**, tornou-se símbolo da luta pela liberdade no Brasil.',
    followUps: ['História do Brasil', 'História de Zumbi dos Palmares'],
  },

  // ===================== HISTÓRIA DO BRASIL & MUNDIAL =====================
  {
    id: 'historia-brasil',
    category: 'História',
    title: 'História do Brasil',
    keywords: ['historia do brasil', 'descobrimento do brasil', 'independencia do brasil', 'proclamacao da republica', 'era vargas'],
    summary:
      'Um resumo rápido das grandes fases da **História do Brasil**:\n- **Povos Originários**: milhões de indígenas já habitavam o território há milhares de anos, com centenas de línguas e culturas.\n- **Período Colonial (1500–1822)**: chegada de Pedro Álvares Cabral, ciclos do pau-brasil, açúcar e ouro, e resistência em quilombos.\n- **Independência e Império (1822–1889)**: Dom Pedro I declara a Independência em 7 de setembro de 1822; depois governa Dom Pedro II até a abolição da escravidão (1888).\n- **República (1889–hoje)**: Proclamação da República, Era Vargas, construção de Brasília (1960), período militar (1964–1985) e redemocratização com a Constituição de **1988**.',
    followUps: ['História de Tiradentes', 'História de Santos Dumont', 'História da Amazônia'],
  },
  {
    id: 'segunda-guerra',
    category: 'História Mundial',
    title: 'Segunda Guerra Mundial',
    keywords: ['segunda guerra mundial', 'segunda guerra', '2a guerra', 'ii guerra'],
    summary:
      'A **Segunda Guerra Mundial (1939–1945)** foi o maior conflito armado da história humana, envolvendo dezenas de países divididos entre **Aliados** (Reino Unido, União Soviética, EUA, França, China e Brasil) e o **Eixo** (Alemanha nazista, Itália fascista e Japão).\n\n- Começou com a invasão da Polônia pela Alemanha em **1939**.\n- O Brasil participou com a **FEB** (Força Expedicionária Brasileira) lutando na Itália.\n- Terminou em **1945**, levando à criação da **ONU** para evitar novas guerras globais.',
    followUps: ['História de Alan Turing', 'O que foi a Guerra Fria?', 'História de Albert Einstein'],
  },
  {
    id: 'egito-antigo',
    category: 'História Antiga',
    title: 'Egito Antigo',
    keywords: ['egito antigo', 'piramides do egito', 'faraos', 'esfinge'],
    summary:
      'O **Egito Antigo** floresceu às margens do **Rio Nilo** por mais de 3.000 anos.\n\n- Construiu as monumentais **Pirâmides de Gizé**, criou a escrita **hieroglífica**, dominou matemática, medicina e mumificação.\n- As cheias anuais do Nilo fertilizavam a terra, permitindo agricultura abundante no meio do deserto.',
    followUps: ['Quem foi Cleópatra?', 'Fala sobre a Grécia Antiga', 'Fala sobre Roma Antiga'],
  },
  {
    id: 'grecia-antiga',
    category: 'História Antiga',
    title: 'Grécia Antiga',
    keywords: ['grecia antiga', 'atenas', 'esparta', 'filosofia grega'],
    summary:
      'A **Grécia Antiga** é considerada o berço da **democracia** (em Atenas), da **filosofia ocidental** (Sócrates, Platão, Aristóteles), do **teatro** e dos **Jogos Olímpicos**.\n\n- Era organizada em cidades-Estado independentes, como **Atenas** (focada em artes e filosofia) e **Esparta** (focada em disciplina militar).',
    followUps: ['Fala sobre Mitologia Grega', 'Fala sobre Roma Antiga', 'Fala sobre Egito Antigo'],
  },
  {
    id: 'roma-antiga',
    category: 'História Antiga',
    title: 'Roma Antiga',
    keywords: ['roma antiga', 'imperio romano', 'coliseu', 'julio cesar'],
    summary:
      '**Roma Antiga** cresceu de uma pequena cidade na Itália até se tornar um dos maiores impérios da história.\n\n- Deixou como legado o **Direito Romano**, o idioma **latim** (mãe do português, espanhol, francês e italiano!), estradas, aquedutos e o **Coliseu**.',
    followUps: ['Fala sobre o Egito Antigo', 'Fala sobre a Grécia Antiga'],
  },
  {
    id: 'renascimento',
    category: 'História',
    title: 'Renascimento',
    keywords: ['renascimento', 'renascentismo'],
    summary:
      'O **Renascimento** (séculos XIV–XVI) foi um movimento cultural, artístico e científico iniciado na Itália que valorizou a razão, a ciência e o ser humano (**humanismo**).\n\n- Grandes nomes: **Leonardo da Vinci**, **Michelangelo**, **Rafael** e **Galileu Galilei**.\n- A invenção da prensa de Gutenberg acelerou a circulação de livros e ideias por toda a Europa.',
    followUps: ['História de Leonardo da Vinci', 'História de Galileu Galilei'],
  },
  {
    id: 'guerra-fria',
    category: 'História Mundial',
    title: 'Guerra Fria',
    keywords: ['guerra fria', 'corrida espacial', 'muro de berlim'],
    summary:
      'A **Guerra Fria (1947–1991)** foi uma disputa geopolítica, ideológica e tecnológica entre **Estados Unidos** (capitalismo) e **União Soviética** (socialismo), sem combate militar direto entre as duas potências.\n\n- Gerou a **Corrida Espacial** (Yuri Gagarin no espaço em 1961 e o ser humano na Lua em **1969**) e teve seu marco final com a queda do **Muro de Berlim (1989)** e dissolução da URSS (1991).',
    followUps: ['Segunda Guerra Mundial', 'Fala sobre o Sistema Solar'],
  },
  {
    id: 'dinossauros',
    category: 'Pré-História & Ciência',
    title: 'Dinossauros',
    keywords: ['dinossauros', 'dinossauro', 't-rex', 'tiranossauro', 'jurassico'],
    summary:
      'Os **dinossauros** dominaram a Terra por mais de **160 milhões de anos** (era Mesozoica: Triássico, Jurássico e Cretáceo).\n\n- Existiam herbívoros gigantes (como o *Brachiosaurus*) e carnívoros velozes (como o *T-Rex* e o *Velociraptor*).\n- Há **66 milhões de anos**, a queda de um asteroide na região de Yucatán (México) extinguiu os dinossauros não-avianos — mas **as aves modernas (inclusive os passarinhos que fazem "piu"!) são descendentes diretas dos dinossauros!**',
    followUps: ['História de Charles Darwin', 'Piu', 'O que é evolução?'],
  },

  // ===================== FLORES, PLANTAS & NATUREZA =====================
  {
    id: 'flores-geral',
    category: 'Flores & Botânica',
    title: 'Flores e o Mundo da Botânica',
    keywords: ['flores', 'flor', 'botanica', 'tipos de flores', 'significado das flores'],
    summary:
      'As **flores** são estruturas reprodutivas incríveis das plantas angiospermas — suas cores, formatos e perfumes existem principalmente para atrair polinizadores como **abelhas, borboletas e beija-flores**!\n\n- **Rosa**: símbolo clássico de amor, respeito e amizade (cores diferentes têm significados distintos).\n- **Girassol**: acompanha a luz do Sol enquanto jovem (**heliotropismo**) e simboliza alegria e energia.\n- **Orquídea**: uma das maiores famílias de plantas do mundo, com mais de 25 mil espécies.\n- **Ipê**: árvore símbolo brasileira que floresce em amarelo, roxo, rosa ou branco na estação seca.\n- **Lavanda**: famosa pelo perfume relaxante e cor violeta.\n\nQuer saber a história e curiosidades de alguma flor específica (ex.: *girassol*, *rosa*, *orquídea*, *tulipa*, *ipê* ou *vitória-régia*)?',
    followUps: ['Fala sobre a flor Girassol', 'Fala sobre a Rosa', 'Fala sobre Orquídea', 'Fala sobre Ipê'],
  },
  {
    id: 'girassol',
    category: 'Flores & Botânica',
    title: 'Girassol',
    keywords: ['girassol', 'girassois', 'helianthus'],
    summary:
      'O **girassol** (*Helianthus annuus*) é originário das Américas e ficou famoso por girar seu botão durante o dia acompanhando o Sol (**heliotropismo**) enquanto cresce — depois de adulto, costuma ficar voltado para o leste!\n\n- Cada "cabeça" do girassol é formada por **centenas ou milhares de pequenas flores** organizadas em uma espiral matemática (ligada à sequência de **Fibonacci**).\n- Produz sementes nutritivas e óleo vegetal, além de ter inspirado a famosa série de quadros de **Van Gogh**.',
    followUps: ['História de Van Gogh', 'Fala sobre a Rosa', 'Fala sobre Abelhas'],
  },
  {
    id: 'rosa',
    category: 'Flores & Botânica',
    title: 'Rosa',
    keywords: ['rosa flor', 'flor rosa', 'rosas', 'roseira', 'rosa vermelha'],
    summary:
      'A **rosa** é uma das flores mais antigas e queridas da humanidade — existem fósseis de rosas com mais de **35 milhões de anos**!\n\n- **Rosa vermelha**: amor intenso e paixão.\n- **Rosa branca**: paz, pureza e homenagem.\n- **Rosa amarela**: amizade e alegria.\n- **Rosa cor-de-rosa**: carinho e gratidão.\n- Curiosidade: tecnicamente, as "espinhas" da roseira são chamadas de **acúleos** (elas se soltam da casca com mais facilidade que espinhos verdadeiros).',
    followUps: ['Fala sobre o Girassol', 'Fala sobre a Orquídea', 'Fala sobre a Tulipa'],
  },
  {
    id: 'orquidea',
    category: 'Flores & Botânica',
    title: 'Orquídea',
    keywords: ['orquidea', 'orquideas'],
    summary:
      'As **orquídeas** formam uma das maiores famílias de flores do planeta, com mais de **25 mil espécies naturais**!\n\n- Muitas são **epífitas**: vivem apoiadas em galhos de árvores sem parasitar a planta — usam as raízes para captar umidade do ar e da chuva.\n- Curiosidade deliciosa: a **baunilha** (usada em doces e bolos!) é obtida da vagem de uma espécie de orquídea (*Vanilla planifolia*).',
    followUps: ['Fala sobre Flores', 'Fala sobre Vitória-régia', 'Fala sobre a Amazônia'],
  },
  {
    id: 'tulipa',
    category: 'Flores & Botânica',
    title: 'Tulipa',
    keywords: ['tulipa', 'tulipas', 'tulipomania'],
    summary:
      'A **tulipa** tem origem na Ásia Central e Turquia, e tornou-se símbolo da Holanda.\n\n- No século XVII, causou a primeira grande bolha especulativa da história: a **"Tulipomania"**, quando um único bulbo raro de tulipa chegava a custar o preço de uma casa!\n- Ela continua crescendo mesmo depois de cortada e colocada em um vaso com água.',
    followUps: ['Fala sobre o Girassol', 'Fala sobre a Lavanda'],
  },
  {
    id: 'lavanda',
    category: 'Flores & Botânica',
    title: 'Lavanda',
    keywords: ['lavanda', 'alfazema'],
    summary:
      'A **lavanda** (ou alfazema) é uma flor aromática de cor violeta famosa há séculos na região do Mediterrâneo.\n\n- Seu perfume suave é muito usado em aromaterapia, chás, sabonetes e óleos essenciais por ajudar a **relaxar e melhorar o sono**.\n- Atrai abelhas e borboletas e produz um mel perfumado muito apreciado.',
    followUps: ['Fala sobre o Sono', 'Fala sobre Flores', 'Fala sobre Abelhas'],
  },
  {
    id: 'ipe',
    category: 'Flores & Botânica',
    title: 'Ipê',
    keywords: ['ipe', 'ipes', 'ipe amarelo', 'ipe roxo'],
    summary:
      'O **ipê** é uma das árvores mais belas e emblemáticas do Brasil! Durante a estação seca (entre junho e setembro), perde todas as folhas e se cobre inteiramente de flores vibrantes — **amarelas, roxas, rosas ou brancas**.\n\n- Sua floração forma verdadeiros tapetes coloridos nas calçadas e parques brasileiros.\n- O nome "ipê" vem do tupi e significa **"casca dura"**.',
    followUps: ['Fala sobre a Amazônia', 'Fala sobre Vitória-régia', 'Fala sobre Flores'],
  },
  {
    id: 'vitoria-regia',
    category: 'Flores & Botânica',
    title: 'Vitória-régia',
    keywords: ['vitoria regia', 'vitoria-regia'],
    summary:
      'A **vitória-régia** é uma planta aquática gigante nativa da **Amazônia** cujas folhas circulares podem ultrapassar **2 metros de diâmetro** e aguentar até dezenas de quilos bem distribuídos!\n\n- Sua flor abre à noite (branca e perfumada) para atrair besouros polinizadores, e no dia seguinte muda para cor **rosa/avermelhada**.\n- Faz parte de uma linda lenda do folclore indígena sobre a jovem Naiá.',
    followUps: ['Fala sobre a Amazônia', 'Folclore brasileiro', 'Fala sobre o Ipê'],
  },
  {
    id: 'amazonia',
    category: 'Natureza & Brasil',
    title: 'Floresta Amazônica',
    keywords: ['amazonia', 'floresta amazonica'],
    summary:
      'A **Amazônia** é a maior floresta tropical do planeta, abrangendo nove países da América do Sul — cerca de **60% dela fica no Brasil**.\n\n- Abriga a maior biodiversidade conhecida e o **Rio Amazonas**, um dos mais extensos e caudalosos do mundo.\n- Produz os chamados **"rios voadores"**: enormes massas de umidade que levam chuva para várias regiões do Brasil.',
    followUps: ['Fala sobre Vitória-régia', 'Fala sobre Fotossíntese', 'Fala sobre o Brasil'],
  },
  {
    id: 'passarinhos',
    category: 'Animais & Natureza',
    title: 'Passarinhos e Aves',
    keywords: ['passarinho', 'passarinhos', 'aves', 'passaro', 'passaros', 'pintinho'],
    summary:
      'Os **passarinhos** (e todas as aves) são animais incríveis — e cientificamente são **descendentes diretos dos dinossauros**!\n\n- O som **"piu"** (ou piado) serve para filhotes chamarem os pais, se comunicarem no bando, marcarem território ou avisarem perigo.\n- O Brasil é um dos países com maior variedade de aves do mundo, incluindo **tucano, arara, sabiá** (ave símbolo do Brasil!), **beija-flor** e **bem-te-vi**.\n- Curiosidade: o beija-flor é a única ave capaz de voar **para trás**!',
    followUps: ['Conta uma história de um passarinho', 'Fala sobre os dinossauros', 'Som de outros animais'],
  },
  {
    id: 'abelhas',
    category: 'Animais & Natureza',
    title: 'Abelhas',
    keywords: ['abelha', 'abelhas', 'mel', 'polinizacao'],
    summary:
      'As **abelhas** são essenciais para a vida na Terra! Ao visitar flores em busca de néctar e pólen, realizam a **polinização**, permitindo que frutas, legumes e novas plantas se reproduzam.\n\n- Comunicam onde estão as melhores flores fazendo a chamada **"dança do requebrado"**.\n- Produzem mel, própolis e cera — e o Brasil também abriga centenas de espécies de **abelhas nativas sem ferrão** (como a jataí)!',
    followUps: ['Fala sobre Flores', 'Fala sobre o Girassol'],
  },

  // ===================== CIÊNCIAS, CORPO HUMANO & ESTUDO =====================
  {
    id: 'sistema-solar',
    category: 'Astronomia & Ciência',
    title: 'Sistema Solar',
    keywords: ['sistema solar', 'planetas', 'marte', 'jupiter', 'saturno', 'mercurio', 'venus', 'netuno', 'urano'],
    summary:
      'O **Sistema Solar** é formado pelo **Sol** (nossa estrela) e por **8 planetas principais** que orbitam ao redor dele:\n1. **Mercúrio** (menor e mais próximo do Sol)\n2. **Vênus** (o mais quente, por efeito estufa extremo)\n3. **Terra** (nosso lar com água líquida e vida)\n4. **Marte** (o planeta vermelho, com o maior vulcão: Monte Olimpo)\n5. **Júpiter** (o maior planeta, gigante gasoso)\n6. **Saturno** (famoso por seus anéis espetaculares de gelo e rocha)\n7. **Urano** (gira "deitado")\n8. **Netuno** (o mais distante, com ventos supersônicos)',
    followUps: ['O que é um buraco negro?', 'O que foi o Big Bang?', 'História de Galileu Galilei'],
  },
  {
    id: 'buraco-negro',
    category: 'Astronomia & Ciência',
    title: 'Buraco Negro',
    keywords: ['buraco negro', 'buracos negros', 'horizonte de eventos'],
    summary:
      'Um **buraco negro** é uma região do espaço onde a gravidade é tão absurdamente forte que **nem mesmo a luz** consegue escapar depois de cruzar o **horizonte de eventos**.\n\n- Geralmente nasce quando uma estrela muito massiva fica sem combustível e colapsa sob o próprio peso.\n- Na prática, ele não sai "aspirando tudo": se o Sol virasse um buraco negro de mesma massa, a Terra continuaria na mesma órbita (só ficaria bem escura e congelada!).',
    followUps: ['História de Stephen Hawking', 'História de Albert Einstein', 'O que foi o Big Bang?'],
  },
  {
    id: 'big-bang',
    category: 'Astronomia & Ciência',
    title: 'Big Bang',
    keywords: ['big bang', 'origem do universo', 'inicio do universo'],
    summary:
      'O **Big Bang** é a principal teoria científica sobre a origem do universo: há cerca de **13,8 bilhões de anos**, todo o espaço, tempo e energia estavam em um estado extremamente quente e denso — e começaram a se **expandir** rapidamente.\n\n- Não foi exatamente uma "explosão num lugar vazio", mas a expansão **do próprio espaço**.\n- Depois de centenas de milhões de anos, a matéria se agrupou para formar as primeiras estrelas, galáxias e planetas.',
    followUps: ['Fala sobre o Sistema Solar', 'O que é um buraco negro?'],
  },
  {
    id: 'fotossintese',
    category: 'Biologia & Estudo',
    title: 'Fotossíntese',
    keywords: ['fotossintese', 'clorofila'],
    summary:
      'A **fotossíntese** é o processo pelo qual plantas, algas e algumas bactérias transformam **luz solar + água (H₂O) + gás carbônico (CO₂)** em **glicose (alimento)** e **oxigênio (O₂)**!\n\n- Acontece nos **cloroplastos**, onde fica a **clorofila** (pigmento que deixa as folhas verdes).\n- Fórmula simplificada: `6 CO₂ + 6 H₂O + luz → C₆H₁₂O₆ + 6 O₂`.\n- É a base da maioria das cadeias alimentares da Terra!',
    followUps: ['Fala sobre Flores', 'O que é DNA?', 'O que é o ciclo da água?'],
  },
  {
    id: 'dna',
    category: 'Biologia & Estudo',
    title: 'DNA e Genética',
    keywords: ['dna', 'genetica', 'cromossomo', 'dupla helice'],
    summary:
      'O **DNA** (ácido desoxirribonucleico) é como o **manual de instruções químicas** de todos os seres vivos, enrolado em formato de **dupla hélice**.\n\n- É escrito com apenas 4 "letras" (bases nitrogenadas): **A** (adenina), **T** (timina), **C** (citosina) e **G** (guanina) — *A se liga com T* e *C se liga com G*.\n- Humanos compartilham cerca de **99,9%** do DNA entre si!',
    followUps: ['História de Charles Darwin', 'O que é fotossíntese?'],
  },
  {
    id: 'ciclo-da-agua',
    category: 'Ciências & Estudo',
    title: 'Ciclo da Água',
    keywords: ['ciclo da agua', 'evaporacao', 'precipitacao'],
    summary:
      'O **ciclo da água** mostra como a água circula continuamente na Terra em 4 etapas principais:\n1. **Evaporação**: o calor do Sol transforma água líquida em vapor.\n2. **Condensação**: o vapor esfria no alto e forma nuvens.\n3. **Precipitação**: a água cai como chuva, neve ou granizo.\n4. **Infiltração e escoamento**: abastece rios, lençóis freáticos e oceanos, recomeçando o ciclo!',
    followUps: ['Fala sobre a Amazônia', 'Fala sobre Fotossíntese'],
  },
  {
    id: 'pitagoras',
    category: 'Matemática & Estudo',
    title: 'Teorema de Pitágoras',
    keywords: ['teorema de pitagoras', 'pitagoras', 'hipotenusa', 'catetos'],
    summary:
      'O **Teorema de Pitágoras** vale para qualquer **triângulo retângulo** (com um ângulo de 90°):\n\n**a² = b² + c²**\n- **a** é a **hipotenusa** (lado maior, oposto ao ângulo de 90°).\n- **b** e **c** são os **catetos**.\n\nExemplo clássico: se os catetos medem **3** e **4**, então `a² = 9 + 16 = 25`, logo `a = √25 = 5`!',
    followUps: ['Me explica a fórmula de Bhaskara', 'Qual a raiz quadrada de 144?'],
  },
  {
    id: 'bhaskara',
    category: 'Matemática & Estudo',
    title: 'Fórmula de Bhaskara',
    keywords: ['formula de bhaskara', 'bhaskara', 'equacao do segundo grau', 'equacao de 2 grau'],
    summary:
      'Para resolver uma equação do 2º grau **ax² + bx + c = 0**, usamos:\n1. **Δ (delta) = b² − 4·a·c**\n2. **x = (−b ± √Δ) / (2·a)**\n\n- Se **Δ > 0**: duas raízes reais diferentes.\n- Se **Δ = 0**: uma raiz real dupla.\n- Se **Δ < 0**: não há raízes reais (apenas nos números complexos).\n\nSe quiser, me manda os valores de **a, b e c** que eu calculo passo a passo para você!',
    followUps: ['Me explica o Teorema de Pitágoras', 'Me ajuda a estudar matemática'],
  },
  {
    id: 'como-estudar',
    category: 'Dicas de Estudo',
    title: 'Como Estudar Melhor (Métodos Comprovados)',
    keywords: ['como estudar', 'dicas de estudo', 'tecnica pomodoro', 'feynman', 'estudar para prova', 'estudar pro enem'],
    summary:
      'Três técnicas científicas que realmente funcionam para estudar:\n1. **Técnica Feynman**: estude um tema e tente **explicá-lo com palavras simples** (pode explicar aqui para mim!). Onde travar é exatamente o que precisa revisar.\n2. **Pomodoro**: estude com foco total por **25 minutos**, faça pausa de **5 minutos** e repita.\n3. **Revisão ativa**: em vez de só reler, faça perguntas e resolva exercícios antes de olhar a resposta.\n\nQual matéria ou assunto você quer estudar comigo agora?',
    followUps: ['Me ajuda com História do Brasil', 'Me explica Bhaskara', 'Me explica Fotossíntese'],
  },
  {
    id: 'sono',
    category: 'Saúde & Curiosidades',
    title: 'O Sono e Por Que Sonhamos',
    keywords: ['sono', 'por que dormimos', 'sonhar', 'sonhos'],
    summary:
      'Dormir não é "desligar o cérebro" — é quando ele **organiza memórias, consolida o que você estudou** e faz uma limpeza química essencial!\n\n- O sono acontece em ciclos (~90 min), passando pelo sono leve, profundo e **REM** (quando os sonhos mais vívidos acontecem).\n- Dica de estudo: revisar um conteúdo antes de dormir ajuda a fixá-lo na memória de longo prazo.',
    followUps: ['Como estudar melhor', 'Conta uma história para dormir'],
  },

  // ===================== FOLCLORE, MITOLOGIA & FICÇÃO =====================
  {
    id: 'folclore-brasileiro',
    category: 'Cultura & Ficção',
    title: 'Folclore Brasileiro',
    keywords: ['folclore brasileiro', 'folclore', 'saci', 'curupira', 'iara', 'boitata', 'boto cor de rosa', 'lobisomem'],
    summary:
      'O **folclore brasileiro** mistura tradições indígenas, africanas e europeias em lendas fascinantes:\n- **Saci-Pererê**: menino travesso de uma perna só e gorro vermelho, que anda num redemoinho.\n- **Curupira**: guardião das florestas com cabelos de fogo e **pés virados para trás** para confundir caçadores.\n- **Iara**: sereia encantadora dos rios amazônicos com voz hipnotizante.\n- **Boitatá**: grande serpente de fogo protetora das matas.\n- **Boto-cor-de-rosa**: lenda amazônica do golfinho de rio que vira um rapaz elegante nas festas juninas.',
    followUps: ['Conta uma história do Saci', 'Fala sobre Mitologia Grega', 'Fala sobre a Amazônia'],
  },
  {
    id: 'mitologia-grega',
    category: 'Mitologia & Ficção',
    title: 'Mitologia Grega',
    keywords: ['mitologia grega', 'zeus', 'atena', 'poseidon', 'hades', 'hercules', 'olimpo'],
    summary:
      'Na **Mitologia Grega**, os deuses viviam no **Monte Olimpo** e explicavam forças da natureza e emoções humanas:\n- **Zeus**: rei dos deuses, senhor dos céus e dos raios.\n- **Poseidon**: deus dos mares, tempestades e terremotos.\n- **Hades**: governante do mundo subterrâneo.\n- **Atena**: deusa da sabedoria e da estratégia.\n- **Apolo**: deus da música, da luz e da profecia.\n- **Hércules (Héracles)**: herói famoso pelos **Doze Trabalhos**.',
    followUps: ['Fala sobre a Grécia Antiga', 'Fala sobre Mitologia Nórdica', 'Inventa uma história de fantasia'],
  },
  {
    id: 'mitologia-nordica',
    category: 'Mitologia & Ficção',
    title: 'Mitologia Nórdica',
    keywords: ['mitologia nordica', 'odin', 'thor', 'loki', 'asgard', 'valhalla'],
    summary:
      'A **Mitologia Nórdica** vem dos antigos povos escandinavos (vikings) e gira em torno da árvore gigante **Yggdrasil**, que liga nove mundos:\n- **Odin**: o Pai de Todos, deus da sabedoria (sacrificou um olho para beber da fonte do conhecimento).\n- **Thor**: deus do trovão, portador do martelo **Mjölnir**.\n- **Loki**: deus da trapaça e das metamorfoses.',
    followUps: ['Fala sobre Mitologia Grega', 'Inventa uma história de aventura'],
  },

  // ===================== PAÍSES & GEOGRAFIA =====================
  {
    id: 'brasil',
    category: 'Geografia',
    title: 'Brasil',
    keywords: ['sobre o brasil', 'brasil capital', 'regioes do brasil'],
    summary:
      'O **Brasil** é o maior país da América do Sul e o quinto maior do mundo em área!\n\n- **Capital**: Brasília (inaugurada em 1960).\n- **Idioma**: Português (mais de 200 milhões de habitantes).\n- **Biomas**: Amazônia, Cerrado, Mata Atlântica, Caatinga, Pampa e Pantanal.\n- **Regiões**: Norte, Nordeste, Centro-Oeste, Sudeste e Sul.',
    followUps: ['História do Brasil', 'Fala sobre a Amazônia', 'Fala sobre o Ipê'],
  },
  {
    id: 'japao',
    category: 'Geografia',
    title: 'Japão',
    keywords: ['japao', 'toquio', 'cerejeira', 'sakura'],
    summary:
      'O **Japão** é um arquipélago no leste da Ásia conhecido como a **"Terra do Sol Nascente"**.\n\n- **Capital**: Tóquio (a maior região metropolitana do mundo).\n- Mistura tecnologia de ponta (trens-bala, robótica) com tradições milenares (cerimônia do chá, templos, mangás e **sakura**, a floração das cerejeiras na primavera!).',
    followUps: ['Fala sobre Flores', 'Fala sobre a França'],
  },
  {
    id: 'franca',
    category: 'Geografia',
    title: 'França',
    keywords: ['franca', 'paris', 'torre eiffel', 'louvre'],
    summary:
      'A **França** é um país europeu famoso por sua arte, gastronomia, ciência e história.\n\n- **Capital**: Paris, chamada de *"Cidade Luz"*, lar da **Torre Eiffel** e do **Museu do Louvre** (onde fica a Mona Lisa).\n- Foi palco da **Revolução Francesa (1789)**, que marcou o lema *Liberdade, Igualdade e Fraternidade*.',
    followUps: ['História de Leonardo da Vinci', 'História de Santos Dumont'],
  },

  // ===================== PERGUNTAS DO DIA A DIA & CIÊNCIAS =====================
  {
    id: 'ceu-azul',
    category: 'Ciências & Curiosidades',
    title: 'Por que o céu é azul?',
    keywords: ['ceu azul', 'por que o ceu e azul', 'cor do ceu'],
    summary:
      'O céu parece **azul** por causa do **Espalhamento de Rayleigh**!\n\n- A luz do Sol parece branca, mas mistura todas as cores do arco-íris.\n- Quando entra na atmosfera da Terra, ela bate nas moléculas de ar (nitrogênio e oxigênio). A **luz azul** (ondas mais curtas) se espalha muito mais em todas as direções do que o vermelho ou o amarelo.\n- No **pôr do sol**, a luz atravessa muito mais atmosfera, o azul já se espalhou antes, e chegam aos nossos olhos os tons **laranja e vermelho**!',
    followUps: ['Como se forma o arco-íris?', 'Por que chove?', 'O que é a atmosfera?'],
  },
  {
    id: 'arco-iris',
    category: 'Ciências & Curiosidades',
    title: 'Como se forma o arco-íris?',
    keywords: ['arco iris', 'arco-iris', 'cores do arco iris'],
    summary:
      'O **arco-íris** nasce quando a luz do Sol atravessa milhões de **gotinhas de água** suspensas no ar (depois da chuva ou perto de cachoeiras).\n\n- Cada gota funciona como um pequeno **prisma**: ela refrata (desvia), reflete por dentro e separa a luz branca nas **7 cores clássicas**: vermelho, laranja, amarelo, verde, azul, anil e violeta.\n- Por isso, você sempre vê o arco-íris com o Sol **atrás** de você!',
    followUps: ['Por que o céu é azul?', 'Como funciona o ciclo da água?'],
  },
  {
    id: 'gravidade',
    category: 'Física & Estudo',
    title: 'Gravidade',
    keywords: ['gravidade', 'forca da gravidade', 'gravitacao'],
    summary:
      'A **gravidade** é a força (ou curvatura do espaço-tempo, segundo Einstein!) que faz **toda massa atrair outra massa**.\n\n- É ela que mantém nossos pés no chão, a **Lua** girando em torno da Terra e a **Terra** girando em torno do Sol.\n- Na Terra, a aceleração da gravidade é de aproximadamente **9,8 m/s²**.\n- Na Lua, a gravidade é cerca de **1/6 da terrestre** — se você pesa 60 kg aqui, lá sentiria como 10 kg!',
    followUps: ['História de Isaac Newton', 'História de Albert Einstein', 'O que é um buraco negro?'],
  },
  {
    id: 'eletricidade',
    category: 'Física & Tecnologia',
    title: 'Eletricidade',
    keywords: ['eletricidade', 'energia eletrica', 'corrente eletrica', 'como funciona a luz'],
    summary:
      'A **eletricidade** é o movimento ordenado de **elétrons** (partículas com carga negativa) através de um material condutor, como um fio de cobre.\n\n- Na maioria das casas no Brasil, usamos **corrente alternada (CA)** — popularizada por **Nikola Tesla** — que muda de sentido várias vezes por segundo (60 Hz).\n- As usinas transformam energia da água (hidrelétrica), do vento (eólica) ou do Sol (solar) em energia elétrica.',
    followUps: ['História de Nikola Tesla', 'O que é um átomo?', 'Como funciona a internet?'],
  },
  {
    id: 'internet',
    category: 'Tecnologia',
    title: 'Como funciona a internet?',
    keywords: ['internet', 'como funciona a internet', 'wi-fi', 'wifi'],
    summary:
      'A **internet** é uma rede mundial que conecta bilhões de computadores, celulares e servidores através de **cabos submarinos de fibra óptica**, antenas e satélites!\n\n- Tudo o que você envia (mensagens, vídeos, fotos) é quebrado em pequenos **pacotes de dados** com endereço IP.\n- Esses pacotes viajam quase na **velocidade da luz** pela fibra óptica até o destino, onde são remontados na hora!',
    followUps: ['História de Alan Turing', 'O que é inteligência artificial?'],
  },
  {
    id: 'inteligencia-artificial',
    category: 'Tecnologia',
    title: 'Inteligência Artificial (IA)',
    keywords: ['inteligencia artificial', 'machine learning', 'aprendizado de maquina', 'rede neural'],
    summary:
      'A **Inteligência Artificial (IA)** é a área da ciência da computação que cria sistemas capazes de realizar tarefas que normalmente exigem inteligência humana — como **entender linguagem, reconhecer imagens, aprender padrões e resolver problemas**.\n\n- **Machine Learning** (aprendizado de máquina) ensina computadores com exemplos em vez de regras rígidas.\n- As **redes neurais** são inspiradas (de forma simplificada) nas conexões entre neurônios do cérebro humano.',
    followUps: ['História de Alan Turing', 'História de Ada Lovelace', 'Como funciona o cérebro?'],
  },
  {
    id: 'atomo',
    category: 'Química & Física',
    title: 'Átomo',
    keywords: ['atomo', 'atomos', 'eletron', 'proton', 'neutron'],
    summary:
      'O **átomo** é a unidade básica que forma toda a matéria visível (você, o ar, a água, as estrelas!).\n\n- No centro fica o **núcleo**, com **prótons** (carga positiva) e **nêutrons** (sem carga).\n- Ao redor ficam os **elétrons** (carga negativa), formando a eletrosfera.\n- Curiosidade: mais de **99,9999%** do volume de um átomo é praticamente espaço vazio!',
    followUps: ['O que é eletricidade?', 'O que é DNA?'],
  },
  {
    id: 'corpo-humano',
    category: 'Biologia & Saúde',
    title: 'Corpo Humano',
    keywords: ['corpo humano', 'quantos ossos', 'coracao humano', 'cerebro humano', 'como funciona o cerebro'],
    summary:
      'Algumas curiosidades incríveis sobre o **corpo humano**:\n- Um adulto tem **206 ossos** (bebês nascem com cerca de 300, e vários se fundem ao crescer!).\n- O **coração** bate em média **100 mil vezes por dia**, bombeando sangue para o corpo todo.\n- O **cérebro** consome cerca de **20% da energia** do corpo, mesmo representando só 2% do peso, e possui cerca de **86 bilhões de neurônios**.\n- A **pele** é o maior órgão do corpo humano.',
    followUps: ['Por que dormimos?', 'O que é DNA?'],
  },
  {
    id: 'estacoes-do-ano',
    category: 'Ciências & Geografia',
    title: 'Estações do Ano',
    keywords: ['estacoes do ano', 'por que existe verao', 'por que existe inverno', 'primavera', 'outono', 'verao', 'inverno'],
    summary:
      'As **estações do ano** (*primavera, verão, outono e inverno*) acontecem porque o eixo da Terra é **inclinado em cerca de 23,5°**!\n\n- Não é por estar mais perto ou longe do Sol: quando o **Hemisfério Sul** (onde fica o Brasil) está inclinado na direção do Sol, recebe mais luz direta e é **verão** aqui — enquanto no Hemisfério Norte é **inverno**!',
    followUps: ['Fala sobre o Sistema Solar', 'Por que chove?'],
  },
  {
    id: 'lua',
    category: 'Astronomia',
    title: 'A Lua e as Fases da Lua',
    keywords: ['sobre a lua', 'fases da lua', 'por que a lua muda', 'eclipse'],
    summary:
      'A **Lua** é o único satélite natural da Terra e não tem luz própria — ela reflete a luz do Sol!\n\n- Suas **4 fases principais** (*Nova, Crescente, Cheia e Minguante*) acontecem conforme ela gira ao redor da Terra (ciclo de cerca de **29,5 dias**).\n- A gravidade da Lua é a principal responsável pelas **marés** dos oceanos.\n- Em um **eclipse solar**, a Lua fica entre o Sol e a Terra; no **eclipse lunar**, a Terra fica entre o Sol e a Lua.',
    followUps: ['Fala sobre o Sistema Solar', 'O que é gravidade?'],
  },
  {
    id: 'vulcoes-terremotos',
    category: 'Geografia & Ciências',
    title: 'Vulcões e Terremotos',
    keywords: ['vulcao', 'vulcoes', 'terremoto', 'terremotos', 'placas tectonicas'],
    summary:
      'A crosta da Terra é dividida em enormes peças chamadas **placas tectônicas**, que flutuam lentamente sobre o manto quente:\n- Quando duas placas **esfregam ou colidem**, acumulam pressão que pode se liberar de repente — causando um **terremoto**.\n- Quando o **magma** do interior encontra uma abertura até a superfície, forma um **vulcão** (ao sair, o magma passa a se chamar **lava**).',
    followUps: ['Fala sobre o Sistema Solar', 'Por que o céu é azul?'],
  },
  {
    id: 'gatos',
    category: 'Animais & Curiosidades',
    title: 'Gatos',
    keywords: ['curiosidades sobre gatos', 'sobre gatos', 'gatos', 'gato'],
    summary:
      'Os **gatos** são companheiros fascinantes e cheios de personalidade!\n- Dormem em média de **12 a 16 horas por dia** para poupar energia.\n- O **ronronar** acontece tanto quando estão felizes quanto para se acalmar e até ajudar na recuperação de ossos e músculos.\n- Seus bigodes (*vibrissas*) funcionam como radares supersensíveis que medem o espaço ao redor no escuro.',
    followUps: ['Curiosidades sobre cachorros', 'Miau'],
  },
  {
    id: 'cachorros',
    category: 'Animais & Curiosidades',
    title: 'Cachorros',
    keywords: ['curiosidades sobre cachorros', 'sobre cachorros', 'cachorros', 'cachorro', 'caes'],
    summary:
      'Os **cachorros** foram os primeiros animais domesticados pela humanidade (há milhares de anos!):\n- O **olfato** deles é de **10 mil a 100 mil vezes** mais apurado que o humano.\n- O **nariz** de cada cão tem um desenho único — funciona como uma impressão digital.\n- Eles entendem expressões faciais, tom de voz e centenas de palavras no convívio com a família!',
    followUps: ['Curiosidades sobre gatos', 'Auau'],
  },
  {
    id: 'amor-amizade',
    category: 'Sentimentos & Filosofia',
    title: 'Amor e Amizade',
    keywords: ['o que e amor', 'o que e amizade', 'fala sobre amizade', 'sobre o amor'],
    summary:
      'O **amor** e a **amizade** são os vínculos que mais dão sentido à vida humana!\n- **Amizade verdadeira** se constrói com presença, risada, respeito e confiança — alguém com quem você pode ser você mesmo sem máscara.\n- **Amor** não é só sentimento: é cuidado diário, paciência, empatia e querer ver o outro bem.\n- Na ciência, vínculos de afeto liberam **ocitocina**, o chamado hormônio do bem-estar e da conexão!',
    followUps: ['Como estudar melhor', 'Me conta uma história bonita'],
  },
  ...RECIPES_AND_SPORTS_ARTICLES,
  ...EVERYDAY_TOPICS_ARTICLES,
  ...LAWS_ARTICLES,
  ...LEGAL_NUMBERED_AS_ARTICLES,
];

// Histórias completas narradas e gerador de ficção sob medida!
export const CLASSIC_STORIES = [
  {
    keys: ['tres porquinhos', 'porquinhos'],
    title: 'Os Três Porquinhos',
    text:
      '**Os Três Porquinhos**\n\nEra uma vez três irmãos porquinhos que decidiram construir suas próprias casas. O primeiro fez uma casa de **palha** para terminar logo e brincar. O segundo construiu de **madeira**, um pouco mais firme. Já o terceiro trabalhou com paciência e levantou uma casa sólida de **tijolos**.\n\nQuando o Lobo Mau chegou, soprou a casa de palha — *fuuuu!* — e ela voou pelos ares. O porquinho correu para a casa de madeira, mas o Lobo soprou ainda mais forte e a derrubou também! Os dois correram então para a casa de tijolos.\n\nO Lobo soprou, bufou, perdeu o fôlego e não conseguiu mover um único tijolo. Cansado, foi embora — e os três irmãos aprenderam que **esforço e cuidado valem muito mais do que pressa**. 🐷🏠',
  },
  {
    keys: ['chapeuzinho vermelho', 'chapeuzinho'],
    title: 'Chapeuzinho Vermelho',
    text:
      '**Chapeuzinho Vermelho**\n\nUma menina doce chamada Chapeuzinho Vermelho saiu pela floresta levando uma cesta de bolinhos para a vovó doente. A mãe pediu: *"Vá direto pelo caminho e não pare para conversar com estranhos."* Mas, distraída colhendo **flores**, ela encontrou o Lobo Mau, que acabou correndo na frente até a casa da avó.\n\nQuando a menina chegou, estranhou: *"Que olhos grandes!"*, *"Que orelhas grandes!"*, *"Que boca enorme!"*. Por sorte, um caçador que passava por perto ouviu o barulho, espantou o lobo e salvou as duas.\n\nDepois daquele susto, Chapeuzinho nunca mais se esqueceu de manter os olhos atentos pelo caminho — mas continuou amando flores e a vovó! 🌹',
  },
  {
    keys: ['pequeno principe', 'rosa do pequeno principe'],
    title: 'O Pequeno Príncipe (Resumo)',
    text:
      '**O Pequeno Príncipe** (de Antoine de Saint-Exupéry)\n\nUm piloto cai com seu avião no deserto do Saara e conhece um menino loiro vindo de um pequeno planeta — o **asteroide B-612** — onde cuidava com carinho de uma única **rosa** vaidosa.\n\nEm sua viagem por outros planetas, o príncipe conhece adultos estranhos (um rei sem súditos, um vaidoso, um homem de negócios que conta estrelas) e, na Terra, encontra uma **raposa** que lhe ensina o segredo mais bonito do livro:\n> *"Só se vê bem com o coração. O essencial é invisível aos olhos."*\n\nUma história delicada sobre amizade, amor, responsabilidade e nunca perder o olhar curioso de criança. 🌹⭐',
  },
  {
    keys: ['passarinho', 'piu', 'pintinho'],
    title: 'O Passarinho que Queria Descobrir o Eco',
    text:
      '**O Passarinho que Queria Descobrir o Eco**\n\nNuma manhã dourada, um passarinho bem pequenininho acordou num pé de **ipê amarelo** e cantou bem alto:\n— *Piu!*\n\nLogo depois, lá do alto da serra, veio uma resposta misteriosa:\n— *...piu!*\n\nCurioso, ele voou mais perto, piou de novo — *"Piu! Quem é você?"* — e ouviu outra vez a própria voz voltar suave pelo vale. Com medo, quase voltou para o ninho. Mas uma coruja sábia sorriu do galho e disse:\n*"Não é outro bicho te provocando, pequeno. É o mundo devolvendo aquilo que você canta. Se você mandar alegria, vai ouvir alegria de volta."*\n\nO passarinho encheu o peito e cantou a melodia mais feliz do dia. E o vale inteiro cantou junto. 🐥🌼',
  },
];

export const JOKES = [
  'Por que o livro de matemática estava triste? Porque ele tinha **muitos problemas**! 😄',
  'O que o pato falou para a pata? *"Vem **quá**!"* 🦆',
  'Por que o pintinho não pode entrar no computador? Porque ele só sabe fazer **piu**, não clicar! 🐥',
  'Qual é o contrário de papelada? **Pá vestida**! 😅',
  'Por que a planta não respondeu no telefone? Porque ela era **muda**! 🌱',
  'O que um zero disse para o oito? *"Que cinto bonito você tá usando!"* 0️⃣8️⃣',
];

export const RIDDLES = [
  { q: 'O que é, o que é: quanto mais se tira, maior fica?', a: 'Um **buraco**!' },
  { q: 'O que é, o que é: tem dentes, mas não morde?', a: 'O **pente** (ou o alho)!' },
  { q: 'O que é, o que é: cai em pé e corre deitado?', a: 'A **chuva**!' },
  { q: 'O que é, o que é: anda com os pés na cabeça?', a: 'O **piolho**!' },
  { q: 'O que é, o que é: quanto mais seca, mais molhada fica?', a: 'A **toalha**!' },
];

export function generateOriginalStory(themeNorm) {
  if (/espaco|estrela|alien|futuro|ficcao\s+cientifica|robo|nave/.test(themeNorm)) {
    return '**A Carta Vinda de Europa**\n\nEm 2089, a astrônoma brasileira **Lívia** captou um sinal pulsando sob o gelo da lua **Europa**, em Júpiter. Não era um código de guerra — eram notas musicais simples, parecendo o canto de um passarinho filtrado pela água.\n\nQuando a pequena sonda atravessou 18 quilômetros de gelo azul, a câmera revelou um oceano escuro iluminado por corais bioluminescentes que brilhavam no ritmo exato do sinal. Lívia não encontrou monstros espaciais: encontrou uma floresta inteira de luz cantando no silêncio do Sistema Solar. Ela sorriu, apertou o botão de gravação e sussurrou: *"A gente nunca esteve sozinho."*\n\nQuer uma continuação ou outro gênero de história? 🚀✨';
  }
  if (/dormir|calma|relaxa|tranquil|noite|sonho/.test(themeNorm)) {
    return '**A Nuvem que Gostava de Ouvir Histórias**\n\nLá no alto do céu, havia uma nuvem pequenininha e macia que não gostava de fazer tempestade. Toda noite, quando a lua acendia sua luz prateada, ela descia bem devagarinho até perto das janelas para escutar o silêncio das casas e o cheiro de **lavanda** vindo dos jardins.\n\nA brisa soprava suave, as estrelas piscavam devagar como lampiões distantes, e cada folha do jardim ia se ajeitando para descansar. A nuvem fechou seus olhinhos de algodão, deixou o vento embalá-la bem devagar… e trouxe o sono mais leve e tranquilo daquela noite. 🌙✨';
  }
  if (/terror|medo|suspense|fantasma|misterio/.test(themeNorm)) {
    return '**A Janela do Terceiro Andar**\n\nTodo mundo na rua sabia que a casa antiga no fim da ladeira estava fechada havia trinta anos. Mas, na sexta-feira de chuva, **Bruno** reparou numa luz amarelada acendendo exatamente na janela do terceiro andar.\n\nEle subiu os degraus de madeira rangendo com uma lanterna na mão. Lá dentro, nenhum fantasma — apenas um pequeno relógio de bolso antigo ainda batendo *tic-tac* sobre uma mesa cheia de mapas de estrelas e uma carta recém-escrita: *"Obrigado por vir até aqui. O próximo segredo está na biblioteca."*\n\nQuer que eu continue esse mistério? 🕯️';
  }
  return '**O Jardim das Perguntas**\n\nNo alto de uma cidade cheia de pressa, uma garota chamada **Clara** encontrou uma porta pequena escondida atrás de um pé de **girassol**. Do outro lado havia um jardim silencioso onde cada flor guardava uma história do mundo: uma rosa vermelha contava sobre coragem, uma lavanda falava de paz e um ipê amarelo sussurrava lendas antigas do Brasil.\n\nUm passarinho pousou no ombro dela e fez *"Piu!"* — e Clara entendeu que aprender não é decorar respostas prontas: é continuar fazendo boas perguntas todos os dias.\n\nSe quiser, me diz o **personagem** ou **tema** (aventura, fantasia, espaço, mistério, dormir…) que eu invento uma história novinha pra você! 🌻';
}

// Palavras genéricas de 1 palavra que não devem disparar artigo da Wikipédia quando o usuário só está batendo papo pessoal
const AMBIGUOUS_SEED_SINGLE_WORDS = new Set([
  'som', 'tempo', 'agua', 'sol', 'arte', 'pao', 'mel', 'cha', 'uva', 'ouro', 'ferro',
  'forca', 'calor', 'pressao', 'onda', 'luz', 'febre', 'gripe', 'danca', 'lenda',
  'terra', 'vida', 'fome', 'sono', 'casa', 'flor', 'gato', 'cao', 'cachorro', 'peixe',
  'pato', 'vaca', 'porco', 'caju', 'bambu', 'coco', 'soja', 'cafe', 'alho', 'bolo',
  'base', 'acido', 'droga', 'juro', 'semente', 'arvore', 'nuvem', 'chuva', 'vento',
  'frio', 'medo', 'paz', 'amor', 'guerra', 'musica', 'filme', 'serie', 'jogo', 'arte',
  'cultura', 'historia', 'ciencia', 'moda', 'fama', 'nerd', 'geek', 'emo', 'pop', 'rap',
  'rock', 'funk', 'trap', 'soul', 'folk', 'disco', 'blues', 'reggae', 'jazz', 'viral',
  'dream', 'lost', 'doom', 'pix', 'arg', 'rag', 'tga', 'nft',
]);

function buildWikiFollowUps(title, category) {
  return [
    `Conta mais sobre ${title}`,
    `Resume ${title} em 3 pontos`,
    `Curiosidades de ${category}`,
  ];
}

const SEED_ALIASES = {
  'mecanica quantica': ['fisica quantica'],
  'computador': ['computacao', 'informatica'],
  'produto interno bruto': ['pib'],
  'lingua portuguesa': ['portugues'],
  'jogo eletronico': ['videogame', 'video game', 'games'],
  'programa de computador': ['software'],
};

const SLANG_EXPANSIONS_MAP = {
  pq: 'por que',
  pk: 'por que',
  cm: 'como',
  cmg: 'comigo',
  ctg: 'contigo',
  oq: 'o que',
  vc: 'voce',
  vcs: 'voces',
  tb: 'tambem',
  tbm: 'tambem',
  mt: 'muito',
  mto: 'muito',
  hj: 'hoje',
  qnd: 'quando',
  qdo: 'quando',
  td: 'tudo',
  tds: 'todos',
  nd: 'nada',
  fzr: 'fazer',
  fzs: 'faz',
  q: 'que',
  d: 'de',
  p: 'para',
  pra: 'para',
  pro: 'para',
  eh: 'e',
  pfv: 'por favor',
  pf: 'por favor',
  vdd: 'verdade',
  msm: 'mesmo',
  tmb: 'tambem',
  qt: 'quanto',
  qto: 'quanto',
  blz: 'beleza',
  agr: 'agora',
  dp: 'depois',
  dps: 'depois',
};

const MATCH_STOPWORDS = new Set([
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das',
  'em', 'no', 'na', 'nos', 'nas', 'para', 'por', 'com', 'sem', 'sobre', 'entre',
  'que', 'como', 'qual', 'quais', 'quando', 'onde', 'porque', 'meu', 'minha',
  'seu', 'sua', 'me', 'te', 'eu', 'voce', 'ele', 'ela', 'fala', 'conta', 'diz',
  'explica', 'ensina', 'quero', 'saber', 'fazer', 'faz', 'receita', 'dica', 'dicas',
  'pode', 'ser', 'esta', 'estar', 'tem', 'ter', 'foi', 'muito', 'mais', 'bom', 'boa',
  'jeito', 'simples', 'facil', 'resumo', 'resume', 'curiosidade', 'curiosidades',
  'serve', 'funciona', 'tambem', 'agora', 'hoje', 'por', 'favor', 'tudo', 'isso',
  'algo', 'aqui', 'voce', 'monta', 'montar', 'melhor',
]);

export function expandPtSlangForMatch(text) {
  const norm = normalizePtChat(text);
  if (!norm) return '';
  return norm
    .replace(/[^a-z0-9%\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => SLANG_EXPANSIONS_MAP[w] || w)
    .join(' ')
    .trim();
}

function singularizeSoft(word) {
  if (word.length <= 3) return word;
  if (word.endsWith('oes') || word.endsWith('aes')) return `${word.slice(0, -3)}ao`;
  if (word.endsWith('eis')) return `${word.slice(0, -3)}el`;
  if (word.endsWith('is') && word.length > 4) return `${word.slice(0, -2)}l`;
  if (word.endsWith('ns')) return `${word.slice(0, -2)}m`;
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

let _keywordIndex = null;
let _curatedStemIndex = null;

function ensureKnowledgeIndex() {
  if (_keywordIndex) return;
  const idx = new Map();
  const curatedStems = [];

  const registerArt = (art, bonus) => {
    const kws = [...(art.keywords || [])];
    for (const k of art.keywords || []) {
      const extra = SEED_ALIASES[normalizePtChat(k)];
      if (extra) kws.push(...extra);
    }
    for (const kw of kws) {
      const kNorm = expandPtSlangForMatch(kw);
      if (kNorm.length < 2) continue;
      const score = kNorm.length * 10 + (kNorm.includes(' ') ? 30 : 0) + bonus;
      const prev = idx.get(kNorm);
      if (!prev || score > prev.score) {
        idx.set(kNorm, {
          art,
          bonus,
          score,
          isAmbiguousSingle: bonus === 0 && !kNorm.includes(' ') && AMBIGUOUS_SEED_SINGLE_WORDS.has(kNorm),
        });
      }
    }
    if (bonus > 0) {
      const titleStems = expandPtSlangForMatch(art.title)
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !MATCH_STOPWORDS.has(w))
        .map(singularizeSoft);
      if (titleStems.length >= 2) {
        curatedStems.push({ art, bonus, titleStems });
      }
    }
  };

  for (const art of KALI_ARTICLES) registerArt(art, 24);
  for (const enSeed of KALI_EN_WIKI_SEED) registerArt(enSeed, 2);
  for (const seed of KALI_WIKI_SEED) registerArt(seed, 0);

  _keywordIndex = idx;
  _curatedStemIndex = curatedStems;
}

/**
 * Busca INDEXADA ultra rápida na enciclopédia offline (140 guias práticos + 4.500+ artigos reais da Wikipédia PT-BR).
 * Usa índice n-gram em memória (< 1 ms mesmo com milhares de artigos!) + expansão de gírias + match semântico por tokens.
 */
export function findExactArticle(rawText) {
  const norm = expandPtSlangForMatch(rawText);
  if (!norm) return null;
  ensureKnowledgeIndex();

  const words = norm.split(/\s+/).filter(Boolean);
  const maxN = Math.min(6, words.length);
  const isExplicitAsk = /\b(o\s+que\s+e|sobre|fala\s+d|explica|historia\s+d|curiosidade|wiki|estuda|significa|receita|como\s+fazer|para\s+que\s+serve)\b/.test(norm);

  let best = null;
  let bestScore = 0;

  // 1. Lookup O(1) por n-grama exato (1 até 6 palavras seguidas)
  for (let len = maxN; len >= 1; len--) {
    for (let i = 0; i <= words.length - len; i++) {
      const phrase = words.slice(i, i + len).join(' ');
      const hit = _keywordIndex.get(phrase);
      if (!hit) continue;
      if (hit.isAmbiguousSingle && !isExplicitAsk && norm !== phrase) continue;
      if (hit.score > bestScore) {
        bestScore = hit.score;
        best = hit.art;
      }
    }
  }

  // 2. Fallback rápido no título/keyword completo se a pergunta for uma frase muito longa com >6 palavras
  if (!best && words.length > 6) {
    const directHit = _keywordIndex.get(norm);
    if (directHit) {
      best = directHit.art;
      bestScore = directHit.score;
    }
  }

  // 3. Matching semântico por tokens (apenas nos 140 guias curados ricos!)
  const normTokens = words.filter((w) => w.length >= 2 && !MATCH_STOPWORDS.has(w));
  if (normTokens.length >= 1) {
    const normStemSet = new Set(normTokens.map(singularizeSoft));
    for (const entry of _curatedStemIndex) {
      const hits = entry.titleStems.filter((s) => normStemSet.has(s));
      const ratio = hits.length / entry.titleStems.length;
      if ((hits.length >= 2 && ratio >= 0.6) || (hits.length === entry.titleStems.length && hits.length >= 2)) {
        const score = hits.length * 28 + Math.round(ratio * 25) + entry.bonus;
        if (score > bestScore) {
          bestScore = score;
          best = entry.art;
        }
      }
    }
  }

  if (!best) return null;
  return {
    id: best.id,
    category: best.category,
    title: best.title,
    keywords: best.keywords,
    summary: best.summary,
    followUps: best.followUps || buildWikiFollowUps(best.title, best.category),
    url: best.url,
    langOrigin: best.langOrigin || 'pt-BR',
  };
}

export function getAllKaliArticles() {
  return [...KALI_ARTICLES, ...KALI_WIKI_SEED, ...KALI_EN_WIKI_SEED];
}

export function searchKaliKnowledge(query, limit = 30) {
  const q = normalizePtChat(query);
  const all = getAllKaliArticles();
  if (!q) return all.slice(0, limit);
  const hits = [];
  for (const a of all) {
    const tNorm = normalizePtChat(a.title);
    const cNorm = normalizePtChat(a.category);
    const sNorm = normalizePtChat(a.summary);
    const kMatch = (a.keywords || []).some((k) => normalizePtChat(k).includes(q));
    if (tNorm === q) hits.push({ score: 100, a });
    else if (tNorm.startsWith(q)) hits.push({ score: 85, a });
    else if (tNorm.includes(q)) hits.push({ score: 65, a });
    else if (kMatch) hits.push({ score: 55, a });
    else if (cNorm.includes(q)) hits.push({ score: 40, a });
    else if (sNorm.includes(q)) hits.push({ score: 20, a });
  }
  hits.sort((x, y) => y.score - x.score);
  return hits.slice(0, limit).map((h) => h.a);
}

const CAPITALS_PT = {
  // Países
  brasil: ['Brasil', 'Brasília'],
  japao: ['Japão', 'Tóquio'],
  franca: ['França', 'Paris'],
  italia: ['Itália', 'Roma'],
  espanha: ['Espanha', 'Madri'],
  portugal: ['Portugal', 'Lisboa'],
  alemanha: ['Alemanha', 'Berlim'],
  inglaterra: ['Inglaterra', 'Londres'],
  'reino unido': ['Reino Unido', 'Londres'],
  'estados unidos': ['Estados Unidos', 'Washington, D.C.'],
  eua: ['Estados Unidos', 'Washington, D.C.'],
  canada: ['Canadá', 'Ottawa'],
  mexico: ['México', 'Cidade do México'],
  argentina: ['Argentina', 'Buenos Aires'],
  chile: ['Chile', 'Santiago'],
  uruguai: ['Uruguai', 'Montevidéu'],
  paraguai: ['Paraguai', 'Assunção'],
  peru: ['Peru', 'Lima'],
  colombia: ['Colômbia', 'Bogotá'],
  bolivia: ['Bolívia', 'Sucre (capital constitucional) e La Paz (sede de governo)'],
  china: ['China', 'Pequim'],
  russia: ['Rússia', 'Moscou'],
  india: ['Índia', 'Nova Déli'],
  egito: ['Egito', 'Cairo'],
  australia: ['Austrália', 'Camberra'],
  'coreia do sul': ['Coreia do Sul', 'Seul'],
  grecia: ['Grécia', 'Atenas'],
  holanda: ['Holanda (Países Baixos)', 'Amsterdã'],
  suica: ['Suíça', 'Berna'],
  // Estados do Brasil
  acre: ['Acre', 'Rio Branco'],
  alagoas: ['Alagoas', 'Maceió'],
  amapa: ['Amapá', 'Macapá'],
  amazonas: ['Amazonas', 'Manaus'],
  bahia: ['Bahia', 'Salvador'],
  ceara: ['Ceará', 'Fortaleza'],
  espirito_santo: ['Espírito Santo', 'Vitória'],
  'espirito santo': ['Espírito Santo', 'Vitória'],
  goias: ['Goiás', 'Goiânia'],
  maranhao: ['Maranhão', 'São Luís'],
  'mato grosso': ['Mato Grosso', 'Cuiabá'],
  'mato grosso do sul': ['Mato Grosso do Sul', 'Campo Grande'],
  'minas gerais': ['Minas Gerais', 'Belo Horizonte'],
  minas: ['Minas Gerais', 'Belo Horizonte'],
  para: ['Pará', 'Belém'],
  paraiba: ['Paraíba', 'João Pessoa'],
  parana: ['Paraná', 'Curitiba'],
  pernambuco: ['Pernambuco', 'Recife'],
  piaui: ['Piauí', 'Teresina'],
  'rio de janeiro': ['Rio de Janeiro', 'Rio de Janeiro'],
  'rio grande do norte': ['Rio Grande do Norte', 'Natal'],
  'rio grande do sul': ['Rio Grande do Sul', 'Porto Alegre'],
  rondonia: ['Rondônia', 'Porto Velho'],
  roraima: ['Roraima', 'Boa Vista'],
  'santa catarina': ['Santa Catarina', 'Florianópolis'],
  'sao paulo': ['São Paulo', 'São Paulo'],
  sergipe: ['Sergipe', 'Aracaju'],
  tocantins: ['Tocantins', 'Palmas'],
};

export function tryAnswerCapital(rawText) {
  const norm = normalizePtChat(rawText);
  const m = norm.match(/\bcapital\s+(?:do|da|de|dos|das)\s+([a-z\s]{2,30}?)[?.! ]*$/);
  if (!m) return null;
  const place = m[1].trim();
  const hit = CAPITALS_PT[place];
  if (!hit) return null;
  return {
    place: hit[0],
    capital: hit[1],
    reply: `A capital de **${hit[0]}** é **${hit[1]}**!`,
  };
}

/**
 * Extrai o assunto principal de perguntas factuais/enciclopédicas para buscar na Wikipédia PT-BR
 * (ex.: "eu quero a história de albert einstein" -> "albert einstein",
 * "qual a capital da turquia?" -> "Turquia", "onde fica a torre eiffel" -> "torre eiffel",
 * ou até nomes diretos como "Naruto", "Bitcoin", "Pelé").
 */
export function extractEncyclopediaQuery(rawText) {
  const raw = String(rawText || '').trim();
  const norm = normalizePtChat(raw);
  if (norm.length < 3) return null;

  // Não aciona Wikipédia para saudações, confirmações, risadas, matemática ou frases puramente pessoais
  if (/^(oi+|ola+|e ai|eae|salve|bom dia|boa tarde|boa noite|tudo bem|td bem|obrigad[oa]|valeu|vlw|tchau|flw|sim|nao|ok|blz|beleza|legal|show|massa|top|aha|uhum|kkk+|haha+|rsrs+|piu+|miau+|auau+)[!?. ]*$/.test(norm)) return null;
  if (/^(eu\s+tenho|eu\s+ganhei|eu\s+estou|eu\s+tou|eu\s+to|eu\s+sinto|eu\s+sou|eu\s+gosto|eu\s+amo|eu\s+odeio|eu\s+acho|eu\s+fui|eu\s+vou|meu\s+nome|me\s+chamo|minha\s+mae|meu\s+pai|minha\s+irma|meu\s+irmao|hoje\s+eu|ontem\s+eu|to\s+triste|tou\s+triste|estou\s+triste|to\s+feliz|to\s+cansad|estou\s+cansad|estou\s+entediad|to\s+entediad)\b/.test(norm) && !/\b(historia\s+d|sobre|quem\s+(?:foi|e)|o\s+que\s+e|onde\s+fica|quando\s+(?:foi|nasceu|morreu))\b/.test(norm)) return null;
  // Matemática pura
  if (/^[\d\s+\-*/^().%,x÷×=]+$/.test(norm) || /^(quanto\s+(?:e|eh|da|fica)|calcule|raiz\s+quadrada|tabuada|bhaskara)\b/.test(norm)) return null;

  const patterns = [
    /(?:a\s+hist[oó]ria\s+(?:do|da|de|dos|das)|hist[oó]ria\s+(?:do|da|de|dos|das))\s+(.+?)[?.!]*$/i,
    /(?:capital\s+(?:do|da|de|dos|das))\s+(.+?)[?.!]*$/i,
    /(?:receita\s+(?:de|do|da|d)|como\s+(?:fazer|faz|preparar|preparo|cozinhar))\s+(?:um\s+|uma\s+|o\s+|a\s+)?(.+?)[?.!]*$/i,
    /(?:treino\s+(?:de|do|da|para|pra)|como\s+treinar)\s+(?:o\s+|a\s+|os\s+|as\s+)?(.+?)[?.!]*$/i,
    /(?:regras\s+(?:do|da|de|dos|das))\s+(.+?)[?.!]*$/i,
    /(?:(?:para|pra)\s+que\s+serve|benef[ií]cios?\s+(?:do|da|de|dos|das))\s+(?:o\s+|a\s+|os\s+|as\s+)?(.+?)[?.!]*$/i,
    /(?:dicas?\s+(?:de|do|da|para|pra))\s+(.+?)[?.!]*$/i,
    /(?:onde\s+(?:fica|ficava|nasceu|morreu|esta|est[aá]|surgiu))\s+(?:o|a|os|as)?\s*(.+?)[?.!]*$/i,
    /(?:quando\s+(?:foi|aconteceu|nasceu|morreu|surgiu|comecou|come[cç]ou|terminou|descobriram|inventaram))\s+(?:o|a|os|as)?\s*(.+?)[?.!]*$/i,
    /(?:como\s+(?:funciona|funcionam|surgiu|nasceu|acontece|se\s+forma|se\s+faz|fazer|tirar|cuidar|economizar|estudar|aprender|limpar))\s+(?:o|a|os|as|um|uma)?\s*(.+?)[?.!]*$/i,
    /(?:por\s*que|porque|pq)\s+(.+?)[?.!]*$/i,
    /(?:quem\s+(?:foi|[eé]|eh|era|s[aã]o|criou|inventou|descobriu|escreveu|pintou|dirigiu))\s+(?:o|a|os|as)?\s*(.+?)[?.!]*$/i,
    /(?:me\s+(?:fala|fale|conta|conte|diz|diga|explica|explique|ensina|ensine|resume|resuma)|fale?\s+sobre|fala\s+(?:sobre|d[eao]|dos|das)|conta\s+sobre|explica\s+(?:sobre\s+|o\s+que\s+(?:[eé]|eh)\s+)?|o\s+que\s+(?:[eé]|eh|s[aã]o|foi|significa|quer\s+dizer)|oq\s+(?:[eé]|eh|s[aã]o)|pesquisa(?:r)?\s+(?:sobre\s+)?|busca(?:r)?\s+(?:na\s+wiki(?:p[eé]dia)?\s+)?(?:sobre\s+)?|wiki(?:p[eé]dia)?\s+(?:de|do|da|sobre)?|sabe\s+(?:algo\s+)?sobre|conhece|curiosidades?\s+(?:sobre|do|da|de)|resumo\s+(?:de|do|da|sobre)|fatos?\s+(?:sobre|do|da|de))\s+(.+?)[?.!]*$/i,
    /(?:quero\s+(?:saber|aprender|conhecer|estudar|entender)\s+(?:mais\s+)?(?:sobre\s+|a\s+hist[oó]ria\s+d[eao]\s+|o\s+que\s+[eé]\s+)?)(.+?)[?.!]*$/i,
    /(?:qual\s+(?:[eé]|eh|foi|s[aã]o)\s+(?:a|o|as|os)\s+)(.+?)[?.!]*$/i,
  ];

  const cleanTopic = (s) =>
    s
      .replace(/^(?:sobre\s+|um\s+|uma\s+|o\s+|a\s+|os\s+|as\s+|de\s+|do\s+|da\s+)/i, '')
      .replace(/\s+(?:na\s+wiki(?:p[eé]dia)?|por\s+favor|pfv|pf|a[ií]|agora|pra\s+mim|para\s+mim|hoje|vc\s+sabe|voc[eê]\s+sabe|simples|resumido)$/i, '')
      .replace(/[?.!,"“”]+$/g, '')
      .trim();

  for (const rx of patterns) {
    const m = raw.match(rx);
    if (m && m[1]) {
      const cleaned = cleanTopic(m[1]);
      if (cleaned.length >= 2 && cleaned.length <= 80 && !/^(voce|vc|seu nome|sua cor|a hora|o dia|piada|charada|historia)$/.test(normalizePtChat(cleaned))) {
        return cleaned;
      }
    }
  }

  // Fallback para perguntas curtas / nomes diretos (1 a 5 palavras, ex.: "Naruto", "Albert Einstein", "Segunda Guerra", "Bitcoin", "pizza")
  const tokens = raw.replace(/[?.!,"“”]+/g, '').trim().split(/\s+/).filter(Boolean);
  if (tokens.length >= 1 && tokens.length <= 4 && raw.length <= 48) {
    const skipWords = /^(eu|voce|vc|me|te|nos|eles|elas|isso|aquilo|aqui|ali|la|muito|pouco|nada|tudo|agora|depois|antes|talvez|claro|serio|nossa|eita|ufa|uffa|opa|psiu|shh|toctoc|bum|plim|vrum|tictac|nham|zzz|atchim|tchau|obrigado|obrigada|valeu|oi|ola|eae|salve|sim|nao|ajuda|socorro|entediado|triste|feliz|cansado|cansada|fome|sono|frio|calor|conta|historia|piada|charada|estudar|conversa|conversar)$/;
    const hasPersonalPronoun = /\b(eu|meu|minha|meus|minhas|estou|tou|tenho|ganhei|sinto|gosto|amo|odeio)\b/.test(norm);
    const hasMeta = /\b(mais|continua|continuar|repete|explica melhor|nao entendi|outro|outra|proximo|proxima|exemplo)\b/.test(norm);
    if (!hasPersonalPronoun && !hasMeta && !skipWords.test(normalizePtChat(tokens[0]))) {
      return cleanTopic(tokens.join(' '));
    }
  }

  return null;
}
