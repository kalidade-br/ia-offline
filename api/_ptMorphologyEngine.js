// Motor Morfológico, Conjugação Verbal e Semântica Palavra-a-Palavra do Português (Kali Chat 100M)
// Entende tempos verbais, pessoas gramaticais, formas irregulares, substantivos, adjetivos,
// pronomes, onomatopeias ("piu", "miau", "auau"...), gírias e relações de família/emoção.

export function normalizePtChat(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

// Dicionário direto de verbos irregulares e muito frequentes -> [lema, pessoa/tempo, significado, nota]
export const IRREGULAR_VERBS = {
  // TER
  ter: ['ter', 'infinitivo', 'possuir, manter relação, existir ou precisar fazer algo', 'verbo principal de posse e vínculo'],
  tenho: ['ter', '1ª pessoa singular · presente', 'eu possuo / eu conto com', '1ª pessoa (eu) do verbo "ter"'],
  tens: ['ter', '2ª pessoa singular · presente', 'tu possuis', '2ª pessoa (tu) do verbo "ter"'],
  tem: ['ter', '3ª pessoa singular · presente', 'ele/ela possui ou existe (há)', '3ª pessoa (ele/ela/você) ou impessoal do verbo "ter"'],
  temos: ['ter', '1ª pessoa plural · presente', 'nós possuímos', '1ª pessoa plural (nós) do verbo "ter"'],
  tendes: ['ter', '2ª pessoa plural · presente', 'vós possuis', '2ª pessoa plural (vós) do verbo "ter"'],
  tinha: ['ter', '1ª/3ª pessoa singular · pretérito imperfeito', 'eu/ele possuía no passado', 'passado contínuo do verbo "ter"'],
  tinhas: ['ter', '2ª pessoa singular · pretérito imperfeito', 'tu possuías', 'passado contínuo do verbo "ter"'],
  tinhamos: ['ter', '1ª pessoa plural · pretérito imperfeito', 'nós possuíamos', 'passado contínuo do verbo "ter"'],
  tinham: ['ter', '3ª pessoa plural · pretérito imperfeito', 'eles possuíam', 'passado contínuo do verbo "ter"'],
  tive: ['ter', '1ª pessoa singular · pretérito perfeito', 'eu passei a ter / vivenciei', 'passado pontual do verbo "ter"'],
  tiveste: ['ter', '2ª pessoa singular · pretérito perfeito', 'tu tiveste', 'passado pontual do verbo "ter"'],
  teve: ['ter', '3ª pessoa singular · pretérito perfeito', 'ele/ela teve / aconteceu', 'passado pontual do verbo "ter"'],
  tivemos: ['ter', '1ª pessoa plural · pretérito perfeito', 'nós tivemos', 'passado pontual do verbo "ter"'],
  tiveram: ['ter', '3ª pessoa plural · pretérito perfeito', 'eles tiveram', 'passado pontual do verbo "ter"'],
  terei: ['ter', '1ª pessoa singular · futuro do presente', 'eu vou ter', 'futuro do verbo "ter"'],
  tera: ['ter', '3ª pessoa singular · futuro do presente', 'ele/ela vai ter', 'futuro do verbo "ter"'],
  teremos: ['ter', '1ª pessoa plural · futuro do presente', 'nós vamos ter', 'futuro do verbo "ter"'],
  terao: ['ter', '3ª pessoa plural · futuro do presente', 'eles vão ter', 'futuro do verbo "ter"'],
  teria: ['ter', '1ª/3ª pessoa singular · futuro do pretérito', 'eu/ele possuiria (condicional)', 'condicional do verbo "ter"'],
  teriamos: ['ter', '1ª pessoa plural · futuro do pretérito', 'nós possuiríamos', 'condicional do verbo "ter"'],
  teriam: ['ter', '3ª pessoa plural · futuro do pretérito', 'eles possuiriam', 'condicional do verbo "ter"'],
  tenha: ['ter', '1ª/3ª pessoa singular · presente do subjuntivo / imperativo', 'que eu/ele possua (desejo, conselho ou hipótese)', 'subjuntivo ou pedido educado do verbo "ter"'],
  tenhas: ['ter', '2ª pessoa singular · presente do subjuntivo', 'que tu possuas', 'subjuntivo do verbo "ter"'],
  tenhamos: ['ter', '1ª pessoa plural · presente do subjuntivo', 'que nós possuamos', 'subjuntivo do verbo "ter"'],
  tenham: ['ter', '3ª pessoa plural · presente do subjuntivo', 'que eles possuam', 'subjuntivo do verbo "ter"'],
  tivesse: ['ter', '1ª/3ª pessoa singular · imperfeito do subjuntivo', 'se eu/ele possuísse', 'hipótese no passado do verbo "ter"'],
  tivessem: ['ter', '3ª pessoa plural · imperfeito do subjuntivo', 'se eles possuíssem', 'hipótese no passado do verbo "ter"'],
  tiver: ['ter', '1ª/3ª pessoa singular · futuro do subjuntivo', 'quando/se eu ou ele possuir', 'condição futura do verbo "ter"'],
  tendo: ['ter', 'gerúndio', 'estando em posse / vivenciando agora', 'ação contínua do verbo "ter"'],
  tido: ['ter', 'particípio', 'possuído / considerado', 'particípio passado do verbo "ter"'],

  // GANHAR (inclui nuance de "passar a ter / receber")
  ganhar: ['ganhar', 'infinitivo', 'receber, conquistar, vencer ou passar a ter', 'verbo ligado a obtenção/vitória'],
  ganho: ['ganhar', '1ª pessoa singular · presente', 'eu recebo / conquisto', 'presente do verbo "ganhar"'],
  ganha: ['ganhar', '3ª pessoa singular · presente', 'ele/ela recebe ou vence', 'presente do verbo "ganhar"'],
  ganhamos: ['ganhar', '1ª pessoa plural · presente/pretérito', 'nós conquistamos', 'verbo "ganhar"'],
  ganham: ['ganhar', '3ª pessoa plural · presente', 'eles recebem ou vencem', 'verbo "ganhar"'],
  ganhei: ['ganhar', '1ª pessoa singular · pretérito perfeito', 'eu recebi / passei a ter / venci', 'passado concluído (1ª pessoa) do verbo "ganhar"'],
  ganhou: ['ganhar', '3ª pessoa singular · pretérito perfeito', 'ele/ela recebeu / venceu', 'passado concluído do verbo "ganhar"'],
  ganharam: ['ganhar', '3ª pessoa plural · pretérito perfeito', 'eles receberam / venceram', 'passado concluído do verbo "ganhar"'],
  ganhava: ['ganhar', '1ª/3ª pessoa singular · pretérito imperfeito', 'recebia/vencia com frequência', 'passado habitual do verbo "ganhar"'],
  ganharei: ['ganhar', '1ª pessoa singular · futuro', 'eu vou ganhar/receber', 'futuro do verbo "ganhar"'],
  ganhara: ['ganhar', '3ª pessoa singular · futuro', 'ele vai ganhar/receber', 'futuro do verbo "ganhar"'],
  ganhe: ['ganhar', '1ª/3ª pessoa singular · subjuntivo', 'que eu/ele receba ou vença', 'subjuntivo do verbo "ganhar"'],
  ganhando: ['ganhar', 'gerúndio', 'recebendo / vencendo agora', 'gerúndio do verbo "ganhar"'],
  ganhado: ['ganhar', 'particípio regular', 'recebido / conquistado', 'particípio do verbo "ganhar"'],

  // POSSUIR / POSSE / POSE / POSAR
  possuir: ['possuir', 'infinitivo', 'ser dono de, ter algo consigo', 'sinônimo formal de "ter"'],
  possuo: ['possuir', '1ª pessoa singular · presente', 'eu tenho / detenho', '1ª pessoa do verbo "possuir"'],
  possui: ['possuir', '3ª pessoa singular · presente', 'ele/ela tem / apresenta', '3ª pessoa do verbo "possuir"'],
  possuem: ['possuir', '3ª pessoa plural · presente', 'eles têm / apresentam', '3ª pessoa plural do verbo "possuir"'],
  possuia: ['possuir', '1ª/3ª pessoa singular · imperfeito', 'tinha antigamente', 'imperfeito de "possuir"'],
  possuiu: ['possuir', '3ª pessoa singular · pretérito perfeito', 'teve / adquiriu', 'perfeito de "possuir"'],
  posse: ['posse', 'substantivo feminino', 'o ato de ter algo, propriedade ou tomada de cargo', 'diferente de "pose" (postura)'],
  pose: ['pose', 'substantivo feminino / verbo posar', 'postura corporal (ex.: pose para foto) ou atitude estudada; também 1ª/3ª do subjuntivo de "posar"', 'não confundir com "posse" (ter/propriedade) ou "pode" (poder)'],
  posar: ['posar', 'infinitivo', 'assumir postura para foto/pintura, ou pousar em algum lugar', 'verbo regular -ar'],
  poso: ['posar', '1ª pessoa singular · presente', 'eu faço pose', 'verbo "posar"'],
  posa: ['posar', '3ª pessoa singular · presente', 'ele/ela faz pose', 'verbo "posar"'],
  posei: ['posar', '1ª pessoa singular · pretérito perfeito', 'eu fiz pose', 'verbo "posar"'],
  posou: ['posar', '3ª pessoa singular · pretérito perfeito', 'ele/ela fez pose', 'verbo "posar"'],

  // SER
  ser: ['ser', 'infinitivo', 'existir, definir identidade ou característica permanente', 'verbo de ligação essencial'],
  sou: ['ser', '1ª pessoa singular · presente', 'eu me defino como', '1ª pessoa do verbo "ser"'],
  es: ['ser', '2ª pessoa singular · presente', 'tu és', '2ª pessoa do verbo "ser"'],
  eh: ['ser', '3ª pessoa singular · presente (informal)', 'é (forma informal de escrever "é")', '3ª pessoa do verbo "ser"'],
  somos: ['ser', '1ª pessoa plural · presente', 'nós somos', '1ª pessoa plural de "ser"'],
  sao: ['ser', '3ª pessoa plural · presente', 'eles são', '3ª pessoa plural de "ser"'],
  era: ['ser', '1ª/3ª pessoa singular · pretérito imperfeito', 'eu/ele costumava ser', 'passado contínuo de "ser"'],
  eramos: ['ser', '1ª pessoa plural · pretérito imperfeito', 'nós éramos', 'imperfeito de "ser"'],
  eram: ['ser', '3ª pessoa plural · pretérito imperfeito', 'eles eram', 'imperfeito de "ser"'],
  fui: ['ser/ir', '1ª pessoa singular · pretérito perfeito', 'eu fui (ser ou ir no passado)', 'perfeito de "ser" ou "ir"'],
  foi: ['ser/ir', '3ª pessoa singular · pretérito perfeito', 'ele/ela foi (aconteceu ou se deslocou)', 'perfeito de "ser" ou "ir"'],
  fomos: ['ser/ir', '1ª pessoa plural · pretérito perfeito', 'nós fomos', 'perfeito de "ser" ou "ir"'],
  foram: ['ser/ir', '3ª pessoa plural · pretérito perfeito', 'eles foram', 'perfeito de "ser" ou "ir"'],
  serei: ['ser', '1ª pessoa singular · futuro', 'eu vou ser', 'futuro de "ser"'],
  sera: ['ser', '3ª pessoa singular · futuro', 'ele vai ser / será que', 'futuro de "ser"'],
  seria: ['ser', '1ª/3ª pessoa singular · condicional', 'eu/ele seria', 'condicional de "ser"'],
  seja: ['ser', '1ª/3ª pessoa singular · subjuntivo/imperativo', 'que eu/ele seja', 'subjuntivo de "ser"'],
  sejam: ['ser', '3ª pessoa plural · subjuntivo', 'que eles sejam', 'subjuntivo de "ser"'],
  fosse: ['ser/ir', '1ª/3ª pessoa singular · imperfeito subjuntivo', 'se eu/ele fosse', 'hipótese de "ser/ir"'],
  sendo: ['ser', 'gerúndio', 'estando em condição de ser', 'gerúndio de "ser"'],
  sido: ['ser', 'particípio', 'tendo sido', 'particípio de "ser"'],

  // ESTAR
  estar: ['estar', 'infinitivo', 'encontrar-se temporariamente em um estado ou lugar', 'estado passageiro'],
  estou: ['estar', '1ª pessoa singular · presente', 'eu me encontro agora', '1ª pessoa de "estar"'],
  tou: ['estar', '1ª pessoa singular · presente (col.)', 'estou', 'forma falada de "estou"'],
  to: ['estar', '1ª pessoa singular · presente (col.)', 'estou', 'forma coloquial de "estou"'],
  esta: ['estar', '3ª pessoa singular · presente', 'ele/ela se encontra agora (ou pronome "esta")', 'verbo "estar" / demonstrativo'],
  ta: ['estar', '3ª pessoa singular · presente (col.)', 'está / tudo bem', 'forma coloquial de "está"'],
  estamos: ['estar', '1ª pessoa plural · presente', 'nós estamos', '1ª pessoa plural de "estar"'],
  tamo: ['estar', '1ª pessoa plural · presente (col.)', 'estamos', 'forma falada de "estamos"'],
  estao: ['estar', '3ª pessoa plural · presente', 'eles estão', '3ª pessoa plural de "estar"'],
  estava: ['estar', '1ª/3ª pessoa singular · imperfeito', 'eu/ele encontrava-se', 'imperfeito de "estar"'],
  estavam: ['estar', '3ª pessoa plural · imperfeito', 'eles encontravam-se', 'imperfeito de "estar"'],
  estive: ['estar', '1ª pessoa singular · pretérito perfeito', 'eu estive', 'perfeito de "estar"'],
  esteve: ['estar', '3ª pessoa singular · pretérito perfeito', 'ele/ela esteve', 'perfeito de "estar"'],
  esteja: ['estar', '1ª/3ª pessoa singular · subjuntivo', 'que eu/ele esteja', 'subjuntivo de "estar"'],
  estando: ['estar', 'gerúndio', 'no estado atual de', 'gerúndio de "estar"'],
  estado: ['estar', 'particípio / substantivo', 'situação/condição, ou unidade federativa (Estado)', 'polissemia comum'],

  // IR / VIR
  ir: ['ir', 'infinitivo', 'deslocar-se em direção a um lugar ou tempo', 'movimento'],
  vou: ['ir', '1ª pessoa singular · presente', 'eu estou indo / pretendo', '1ª pessoa de "ir"'],
  vai: ['ir', '3ª pessoa singular · presente', 'ele/ela vai', '3ª pessoa de "ir"'],
  vamos: ['ir', '1ª pessoa plural · presente/imperativo', 'nós vamos / convite', '1ª pessoa plural de "ir"'],
  bora: ['ir', 'imperativo (col.)', 'vamos logo!', 'gíria de convite'],
  vao: ['ir', '3ª pessoa plural · presente', 'eles vão', '3ª pessoa plural de "ir"'],
  ia: ['ir', '1ª/3ª pessoa singular · imperfeito', 'eu/ele estava indo ou pretendia', 'imperfeito de "ir"'],
  indo: ['ir', 'gerúndio', 'em deslocamento agora', 'gerúndio de "ir"'],
  vir: ['vir', 'infinitivo', 'aproximar-se / deslocar-se para cá', 'movimento em direção ao falante'],
  venho: ['vir', '1ª pessoa singular · presente', 'eu chego / estou vindo', '1ª pessoa de "vir"'],
  vem: ['vir', '3ª pessoa singular · presente', 'ele/ela se aproxima', '3ª pessoa de "vir"'],
  vim: ['vir', '1ª pessoa singular · pretérito perfeito', 'eu cheguei aqui', 'perfeito de "vir"'],
  veio: ['vir', '3ª pessoa singular · pretérito perfeito', 'ele/ela chegou', 'perfeito de "vir"'],
  vieram: ['vir', '3ª pessoa plural · pretérito perfeito', 'eles chegaram', 'perfeito de "vir"'],
  vindo: ['vir', 'gerúndio', 'chegando / se aproximando', 'gerúndio de "vir"'],

  // FAZER / DAR / VER / SABER / PODER / QUERER / DIZER
  fazer: ['fazer', 'infinitivo', 'criar, executar, realizar ou causar', 'verbo de ação geral'],
  faco: ['fazer', '1ª pessoa singular · presente', 'eu executo/crio', '1ª pessoa de "fazer"'],
  faz: ['fazer', '3ª pessoa singular · presente', 'ele/ela realiza ou tempo decorrido', '3ª pessoa de "fazer"'],
  fazemos: ['fazer', '1ª pessoa plural · presente', 'nós realizamos', 'verbo "fazer"'],
  fazem: ['fazer', '3ª pessoa plural · presente', 'eles realizam', 'verbo "fazer"'],
  fiz: ['fazer', '1ª pessoa singular · pretérito perfeito', 'eu realizei', 'perfeito de "fazer"'],
  fez: ['fazer', '3ª pessoa singular · pretérito perfeito', 'ele/ela realizou', 'perfeito de "fazer"'],
  fizeram: ['fazer', '3ª pessoa plural · pretérito perfeito', 'eles realizaram', 'perfeito de "fazer"'],
  faria: ['fazer', '1ª/3ª pessoa singular · condicional', 'eu/ele realizaria', 'condicional de "fazer"'],
  fazendo: ['fazer', 'gerúndio', 'realizando agora', 'gerúndio de "fazer"'],
  feito: ['fazer', 'particípio', 'concluído / pronto', 'particípio de "fazer"'],
  dar: ['dar', 'infinitivo', 'oferecer, entregar, conceder ou resultar', 'verbo polissêmico'],
  dou: ['dar', '1ª pessoa singular · presente', 'eu entrego/ofereço', '1ª pessoa de "dar"'],
  dei: ['dar', '1ª pessoa singular · pretérito perfeito', 'eu entreguei/ofereci', 'perfeito de "dar"'],
  deu: ['dar', '3ª pessoa singular · pretérito perfeito', 'ele entregou / resultou', 'perfeito de "dar"'],
  dando: ['dar', 'gerúndio', 'entregando/concedendo', 'gerúndio de "dar"'],
  dado: ['dar', 'particípio / substantivo', 'concedido, cubo de jogo ou informação', 'polissemia'],
  ver: ['ver', 'infinitivo', 'enxergar, observar ou compreender', 'percepção visual'],
  vejo: ['ver', '1ª pessoa singular · presente', 'eu enxergo/percebo', '1ª pessoa de "ver"'],
  ve: ['ver', '3ª pessoa singular · presente', 'ele/ela enxerga', '3ª pessoa de "ver"'],
  vi: ['ver', '1ª pessoa singular · pretérito perfeito', 'eu enxerguei', 'perfeito de "ver"'],
  viu: ['ver', '3ª pessoa singular · pretérito perfeito', 'ele/ela enxergou', 'perfeito de "ver"'],
  viram: ['ver', '3ª pessoa plural · pretérito perfeito', 'eles enxergaram', 'perfeito de "ver"'],
  vendo: ['ver', 'gerúndio', 'observando (ou 1ª pessoa de "vender")', 'ambiguidade comum'],
  visto: ['ver', 'particípio', 'observado / permissão de entrada', 'particípio de "ver"'],
  saber: ['saber', 'infinitivo', 'conhecer, dominar informação ou ter sabor', 'cognição'],
  sei: ['saber', '1ª pessoa singular · presente', 'eu tenho conhecimento', '1ª pessoa de "saber"'],
  sabe: ['saber', '3ª pessoa singular · presente', 'ele/ela conhece', '3ª pessoa de "saber"'],
  sabemos: ['saber', '1ª pessoa plural · presente', 'nós conhecemos', 'verbo "saber"'],
  sabem: ['saber', '3ª pessoa plural · presente', 'eles conhecem', 'verbo "saber"'],
  soube: ['saber', '1ª/3ª pessoa singular · pretérito perfeito', 'eu/ele ficou sabendo', 'perfeito de "saber"'],
  sabia: ['saber', '1ª/3ª pessoa singular · imperfeito', 'eu/ele já conhecia', 'imperfeito de "saber"'],
  saiba: ['saber', '1ª/3ª pessoa singular · subjuntivo', 'que eu/ele conheça', 'subjuntivo de "saber"'],
  poder: ['poder', 'infinitivo / substantivo', 'ter capacidade/permissão; ou autoridade/força', 'verbo modal'],
  posso: ['poder', '1ª pessoa singular · presente', 'eu tenho permissão/capacidade', '1ª pessoa de "poder"'],
  pode: ['poder', '3ª pessoa singular · presente', 'ele/ela tem capacidade/permissão', '3ª pessoa de "poder"'],
  podemos: ['poder', '1ª pessoa plural · presente', 'nós conseguimos', 'verbo "poder"'],
  podem: ['poder', '3ª pessoa plural · presente', 'eles conseguem', 'verbo "poder"'],
  pude: ['poder', '1ª pessoa singular · pretérito perfeito', 'eu consegui', 'perfeito de "poder"'],
  pode2: ['poder', '3ª pessoa singular · pretérito perfeito (pôde)', 'ele/ela conseguiu no passado', 'perfeito de "poder"'],
  podia: ['poder', '1ª/3ª pessoa singular · imperfeito', 'eu/ele conseguia', 'imperfeito de "poder"'],
  poderia: ['poder', '1ª/3ª pessoa singular · condicional', 'eu/ele conseguiria (pedido educado)', 'condicional de "poder"'],
  possa: ['poder', '1ª/3ª pessoa singular · subjuntivo', 'que eu/ele consiga', 'subjuntivo de "poder"'],
  querer: ['querer', 'infinitivo', 'desejar, ter vontade ou amar', 'intenção/vontade'],
  quero: ['querer', '1ª pessoa singular · presente', 'eu desejo', '1ª pessoa de "querer"'],
  quer: ['querer', '3ª pessoa singular · presente', 'ele/ela deseja', '3ª pessoa de "querer"'],
  queremos: ['querer', '1ª pessoa plural · presente', 'nós desejamos', 'verbo "querer"'],
  querem: ['querer', '3ª pessoa plural · presente', 'eles desejam', 'verbo "querer"'],
  quis: ['querer', '1ª/3ª pessoa singular · pretérito perfeito', 'eu/ele desejou', 'perfeito de "querer"'],
  queria: ['querer', '1ª/3ª pessoa singular · imperfeito', 'eu/ele desejava (muito usado com educação)', 'imperfeito de "querer"'],
  queira: ['querer', '1ª/3ª pessoa singular · subjuntivo', 'que eu/ele deseje', 'subjuntivo de "querer"'],
  dizer: ['dizer', 'infinitivo', 'expressar em palavras, contar ou significar', 'comunicação'],
  digo: ['dizer', '1ª pessoa singular · presente', 'eu falo/afirmo', '1ª pessoa de "dizer"'],
  diz: ['dizer', '3ª pessoa singular · presente', 'ele/ela fala/afirma', '3ª pessoa de "dizer"'],
  dizem: ['dizer', '3ª pessoa plural · presente', 'eles falam/contam', 'verbo "dizer"'],
  disse: ['dizer', '1ª/3ª pessoa singular · pretérito perfeito', 'eu/ele falou', 'perfeito de "dizer"'],
  disseram: ['dizer', '3ª pessoa plural · pretérito perfeito', 'eles falaram', 'perfeito de "dizer"'],
  diga: ['dizer', '1ª/3ª pessoa singular · subjuntivo/imperativo', 'fale / que eu fale', 'imperativo/subjuntivo de "dizer"'],
  dizendo: ['dizer', 'gerúndio', 'falando/afirmando', 'gerúndio de "dizer"'],
  dito: ['dizer', 'particípio / substantivo', 'falado, ou provérbio/dito popular', 'particípio de "dizer"'],
  // Outros muito usados
  penso: ['pensar', '1ª pessoa singular · presente', 'eu reflito / acredito', 'cognição'],
  pensa: ['pensar', '3ª pessoa singular · presente', 'ele/ela reflete', 'cognição'],
  pensei: ['pensar', '1ª pessoa singular · pretérito perfeito', 'eu refleti / achei', 'cognição'],
  pensando: ['pensar', 'gerúndio', 'refletindo agora', 'cognição'],
  sinto: ['sentir', '1ª pessoa singular · presente', 'eu experimento uma emoção ou sensação', 'emoção'],
  sente: ['sentir', '3ª pessoa singular · presente', 'ele/ela experimenta sensação/emoção', 'emoção'],
  senti: ['sentir', '1ª pessoa singular · pretérito perfeito', 'eu senti', 'emoção'],
  sentiu: ['sentir', '3ª pessoa singular · pretérito perfeito', 'ele/ela sentiu', 'emoção'],
  gosto: ['gostar', '1ª pessoa singular · presente', 'eu aprecio / tenho afeição', 'preferência'],
  gosta: ['gostar', '3ª pessoa singular · presente', 'ele/ela aprecia', 'preferência'],
  gostei: ['gostar', '1ª pessoa singular · pretérito perfeito', 'eu apreciei muito', 'preferência'],
  amo: ['amar', '1ª pessoa singular · presente', 'eu tenho profundo afeto/amor', 'afeto'],
  ama: ['amar', '3ª pessoa singular · presente', 'ele/ela ama', 'afeto'],
  amei: ['amar', '1ª pessoa singular · pretérito perfeito', 'eu adorei / senti grande carinho', 'afeto'],
  odeio: ['odiar', '1ª pessoa singular · presente', 'eu rejeito fortemente', 'aversão'],
  preciso: ['precisar', '1ª pessoa singular · presente', 'eu necessito / também pode significar exato', 'necessidade'],
  precisa: ['precisar', '3ª pessoa singular · presente', 'ele/ela necessita', 'necessidade'],
  acho: ['achar', '1ª pessoa singular · presente', 'eu opino / encontro', 'opinião'],
  achei: ['achar', '1ª pessoa singular · pretérito perfeito', 'eu encontrei / pensei', 'opinião'],
  entendo: ['entender', '1ª pessoa singular · presente', 'eu compreendo', 'compreensão'],
  entendi: ['entender', '1ª pessoa singular · pretérito perfeito', 'eu compreendi agora', 'compreensão'],
  entende: ['entender', '3ª pessoa singular · presente', 'ele/ela compreende', 'compreensão'],
  aprendi: ['aprender', '1ª pessoa singular · pretérito perfeito', 'eu adquiri conhecimento', 'aprendizado'],
  aprendo: ['aprender', '1ª pessoa singular · presente', 'eu estou adquirindo conhecimento', 'aprendizado'],
  estudando: ['estudar', 'gerúndio', 'revisando/aprendendo conteúdo agora', 'estudo'],
  estudo: ['estudar', '1ª pessoa singular · presente', 'eu pesquiso/estudo', 'estudo'],
  estudei: ['estudar', '1ª pessoa singular · pretérito perfeito', 'eu revisei/aprendi', 'estudo'],
  estou_com_medo: ['medo', 'expressão', 'sensação de receio ou apreensão', 'emoção'],
  perdi: ['perder', '1ª pessoa singular · pretérito perfeito', 'eu deixei de ter / não venci', 'oposto de ganhar'],
  perdeu: ['perder', '3ª pessoa singular · pretérito perfeito', 'ele/ela deixou de ter', 'oposto de ganhar'],
  nasci: ['nascer', '1ª pessoa singular · pretérito perfeito', 'eu vim ao mundo', 'biografia'],
  nasceu: ['nascer', '3ª pessoa singular · pretérito perfeito', 'ele/ela veio ao mundo', 'biografia'],
  morreu: ['morrer', '3ª pessoa singular · pretérito perfeito', 'ele/ela faleceu', 'biografia'],
  criou: ['criar', '3ª pessoa singular · pretérito perfeito', 'ele/ela inventou / fundou / desenvolveu', 'invenção'],
  descobriu: ['descobrir', '3ª pessoa singular · pretérito perfeito', 'ele/ela encontrou/revelou algo novo', 'descoberta'],
  inventou: ['inventar', '3ª pessoa singular · pretérito perfeito', 'ele/ela criou algo inédito', 'invenção'],
  explique: ['explicar', 'imperativo/subjuntivo', 'ensine de forma clara', 'pedido didático'],
  explica: ['explicar', '3ª pessoa singular · presente/imperativo', 'esclarece / ensine', 'pedido didático'],
  conte: ['contar', 'imperativo/subjuntivo', 'narre uma história ou enumere', 'narrativa'],
  conta: ['contar', '3ª pessoa singular · presente/imperativo', 'narra ou calcula', 'narrativa'],
};

// Onomatopeias, sons, risadas e interjeições (incluindo "piu"!)
export const ONOMATOPOEIAS = {
  piu: {
    meaning: 'som curto e agudo de passarinho ou pintinho (piado)',
    origin: 'onomatopeia infantil e literária da língua portuguesa',
    reply: 'Piu! 🐥 Ouvi esse piado daqui! "Piu" é a onomatopeia do som que os **pintinhos e passarinhos** fazem. Tá falando de algum passarinho de verdade, imitando um pintinho ou só querendo bater um papo leve?',
    quickReplies: ['Fala sobre passarinhos', 'Conta uma história de um passarinho', 'Qual é o som de outros animais?'],
  },
  piupiu: {
    meaning: 'repetição do piado de passarinhos ou pintinhos',
    origin: 'onomatopeia afetiva',
    reply: 'Piu-piu! 🐤 Que fofo — parece uma manhã cheia de passarinhos na janela! Quer que eu invente uma historinha curtinha de um passarinho curioso ou converse sobre aves?',
    quickReplies: ['Conta uma história de passarinho', 'Curiosidades sobre aves', 'Me conta uma piada leve'],
  },
  miau: {
    meaning: 'som que os gatos fazem (miado)',
    origin: 'onomatopeia felina',
    reply: 'Miau! 🐱 Um gatinho apareceu por aqui! Você tem gato em casa ou só quis mandar um oi felino?',
    quickReplies: ['Curiosidades sobre gatos', 'Eu tenho um gato', 'Conta uma história de gato'],
  },
  auau: {
    meaning: 'som do latido dos cachorros',
    origin: 'onomatopeia canina',
    reply: 'Au-au! 🐶 Opa, chegou o melhor amigo do ser humano! Você tem cachorro? Qual o nome dele?',
    quickReplies: ['Curiosidades sobre cachorros', 'Raças de cachorro mais carinhosas', 'Conta uma história com cachorro'],
  },
  cocorico: {
    meaning: 'canto do galo ao amanhecer',
    origin: 'onomatopeia rural clássica',
    reply: 'Cocoricó! 🐓 Já amanheceu no galinheiro! Você é mais do time que acorda cedo cheio de energia ou prefere dormir mais um pouquinho?',
    quickReplies: ['Por que o galo canta de manhã?', 'Me conta uma história na fazenda'],
  },
  muu: {
    meaning: 'mugido da vaca ou do boi',
    origin: 'onomatopeia animal',
    reply: 'Muuu! 🐄 Direto do pasto! Quer ouvir curiosidades sobre fazenda ou conversar sobre outro assunto?',
    quickReplies: ['Curiosidades sobre vacas', 'Conta uma história na roça'],
  },
  muuu: {
    meaning: 'mugido prolongado da vaca',
    origin: 'onomatopeia animal',
    reply: 'Muuu! 🐄 Parece que o clima está bem tranquilo por aí. Sobre o que você quer conversar hoje?',
    quickReplies: ['Me conta uma curiosidade', 'Vamos estudar um assunto'],
  },
  quack: {
    meaning: 'som feito pelo pato',
    origin: 'onomatopeia de origem inglesa usada também no Brasil (em português também "quá-quá")',
    reply: 'Quack! 🦆 Lá vai um patinho nadando no lago! Quer uma curiosidade divertida sobre patos ou prefere jogar conversa fora?',
    quickReplies: ['Curiosidades sobre patos', 'Conta uma charada'],
  },
  bee: {
    meaning: 'balido da ovelha ou cabra',
    origin: 'onomatopeia animal',
    reply: 'Bééé! 🐑 Uma ovelhinha passando na conversa! Quer ouvir uma história calma para relaxar?',
    quickReplies: ['Conta uma história para dormir', 'Curiosidades sobre ovelhas'],
  },
  oinc: {
    meaning: 'som emitido por porcos',
    origin: 'onomatopeia animal',
    reply: 'Oinc! 🐷 Lembrei logo da história dos **Três Porquinhos** — quer que eu conte ela rapidinho?',
    quickReplies: ['Conta Os Três Porquinhos', 'Curiosidades sobre porcos'],
  },
  bum: {
    meaning: 'som de explosão, estrondo ou impacto forte',
    origin: 'onomatopeia de impacto',
    reply: 'BUM! 💥 Chegou chegando com impacto! Tudo tranquilo aí ou você está imaginando uma cena de ação/história?',
    quickReplies: ['Conta uma história de ação', 'O que foi o Big Bang?'],
  },
  plim: {
    meaning: 'som brilhante, mágico ou de ideia surgindo',
    origin: 'onomatopeia sonora',
    reply: 'Plim! ✨ Parece som de ideia brilhante ou mágica acontecendo! Teve alguma ideia boa agora?',
    quickReplies: ['Me dá uma ideia criativa', 'Conta uma história de magia'],
  },
  atchim: {
    meaning: 'som de espirro',
    origin: 'onomatopeia humana',
    reply: 'Atchim! Saúde! 🤧 Espero que seja só um espirro rápido e não gripe. Está tudo bem com você?',
    quickReplies: ['Dicas para melhorar de resfriado', 'Por que a gente espirra?'],
  },
  psiu: {
    meaning: 'chamado discreto para chamar a atenção de alguém',
    origin: 'interjeição/onomatopeia do português',
    reply: 'Opa, tô te ouvindo! 👀 Pode falar — sobre o que você quer conversar, estudar ou perguntar agora?',
    quickReplies: ['Vamos conversar livremente', 'Me ensina algo interessante', 'Resolve um cálculo'],
  },
  shh: {
    meaning: 'pedido silencioso para fazer silêncio',
    origin: 'onomatopeia de silêncio',
    reply: 'Shhh... combinadíssimo, falando bem baixinho por aqui. 🤫 Quer uma história tranquila ou precisa se concentrar para estudar?',
    quickReplies: ['Conta uma história para dormir', 'Dicas para focar nos estudos'],
  },
  toctoc: {
    meaning: 'som de batida na porta',
    origin: 'onomatopeia',
    reply: 'Quem bate? 😄 Pode entrar! Manda sua pergunta, ideia ou história que eu estou pronto para conversar.',
    quickReplies: ['Me conta uma piada de toc-toc', 'Quero conversar'],
  },
  zzz: {
    meaning: 'representação de sono profundo ou tédio',
    origin: 'onomatopeia gráfica de ronco/sono',
    reply: 'Eita, bateu aquele sono? 😴 Quer uma historinha bem calma para pegar no sono ou prefere algo animado para acordar?',
    quickReplies: ['Conta uma história para dormir', 'Curiosidades sobre o sono'],
  },
  vrum: {
    meaning: 'som de motor acelerando (carro/moto)',
    origin: 'onomatopeia mecânica',
    reply: 'Vruuum! 🏎️ Acelerando tudo! Você gosta de carros, velocidade ou histórias de corrida (tipo Ayrton Senna)?',
    quickReplies: ['História de Ayrton Senna', 'Como funciona um motor?'],
  },
  tictac: {
    meaning: 'som do ponteiro do relógio marcando o tempo',
    origin: 'onomatopeia temporal',
    reply: 'Tic-tac... ⏰ O tempo não para! Quer falar sobre produtividade, história do tempo ou a teoria da relatividade de Einstein?',
    quickReplies: ['Relatividade de Einstein', 'Dicas para organizar o tempo'],
  },
  nham: {
    meaning: 'som de saborear comida gostosa',
    origin: 'onomatopeia alimentar',
    reply: 'Nham! 😋 Bateu fome por aí? O que você está comendo ou com vontade de comer hoje?',
    quickReplies: ['Ideia de lanche rápido', 'Origem de comidas brasileiras'],
  },
  eita: {
    meaning: 'interjeição de surpresa, espanto ou admiração',
    origin: 'interjeição popular brasileira',
    reply: 'Eita mesmo! 😮 O que aconteceu? Me conta que eu quero saber!',
    quickReplies: ['Quero desabafar', 'Me conta uma novidade científica'],
  },
  uffa: {
    meaning: 'interjeição de alívio ou cansaço',
    origin: 'interjeição expressiva',
    reply: 'Ufa! 😌 Que bom soltar o ar um pouco. Foi um dia corrido ou acabou de resolver algo importante?',
    quickReplies: ['Me ajuda a relaxar', 'Vamos conversar leve'],
  },
  ufa: {
    meaning: 'interjeição de alívio ou cansaço',
    origin: 'interjeição expressiva',
    reply: 'Ufa! 😌 Parece que deu tudo certo — ou que o dia foi puxado. Quer me contar o que rolou?',
    quickReplies: ['Dicas para descansar a mente', 'Conta uma piada leve'],
  },
  opa: {
    meaning: 'saudação simpática ou reação de atenção',
    origin: 'interjeição brasileira',
    reply: 'Opa! Tudo certo por aí? 😊 Me diz o que você quer conversar, estudar ou descobrir hoje!',
    quickReplies: ['História de Albert Einstein', 'Resolve um cálculo', 'Conta uma história'],
  },
  haha: {
    meaning: 'risada leve escrita',
    origin: 'expressão de humor',
    reply: 'Haha! Que bom te ver rindo! 😄 Quer ouvir mais alguma piada, charada ou história engraçada?',
    quickReplies: ['Me conta uma piada', 'Me faz uma charada'],
  },
  kkk: {
    meaning: 'risada popular brasileira na internet',
    origin: 'expressão informal de riso',
    reply: 'Kkk! Rir faz bem demais! 😄 Sobre o que a gente tá rindo ou quer conversar agora?',
    quickReplies: ['Conta uma piada', 'Conta uma curiosidade engraçada'],
  },
  rsrs: {
    meaning: 'risada suave usada em mensagens',
    origin: 'abreviação de "risos"',
    reply: 'Rsrs! 😄 Gostei do bom humor! Quer puxar algum assunto legal?',
    quickReplies: ['Me faz uma charada', 'Fala sobre algo curioso'],
  },
};

// Substantivos/palavras semânticas chave (família, emoções, estudo, natureza, tempo, etc.)
export const CORE_CONCEPTS = {
  // Família & Relações
  irma: { pos: 'substantivo (f)', domain: 'familia', meaning: 'filha dos mesmos pais (parente próxima feminina)', label: 'irmã' },
  irmas: { pos: 'substantivo (f. pl.)', domain: 'familia', meaning: 'duas ou mais filhas dos mesmos pais', label: 'irmãs' },
  irmao: { pos: 'substantivo (m)', domain: 'familia', meaning: 'filho dos mesmos pais', label: 'irmão' },
  irmaos: { pos: 'substantivo (m. pl.)', domain: 'familia', meaning: 'filhos dos mesmos pais', label: 'irmãos' },
  mae: { pos: 'substantivo (f)', domain: 'familia', meaning: 'mulher que deu à luz ou criou alguém', label: 'mãe' },
  mainha: { pos: 'substantivo (f, afetivo)', domain: 'familia', meaning: 'forma carinhosa de chamar a mãe', label: 'mãe' },
  pai: { pos: 'substantivo (m)', domain: 'familia', meaning: 'homem que gerou ou criou alguém', label: 'pai' },
  painho: { pos: 'substantivo (m, afetivo)', domain: 'familia', meaning: 'forma carinhosa de chamar o pai', label: 'pai' },
  avo: { pos: 'substantivo', domain: 'familia', meaning: 'pai ou mãe do seu pai ou da sua mãe', label: 'avó/avô' },
  vovo: { pos: 'substantivo (afetivo)', domain: 'familia', meaning: 'forma carinhosa para avó/avô', label: 'vovó/vovô' },
  tia: { pos: 'substantivo (f)', domain: 'familia', meaning: 'irmã do pai ou da mãe', label: 'tia' },
  tio: { pos: 'substantivo (m)', domain: 'familia', meaning: 'irmão do pai ou da mãe', label: 'tio' },
  primo: { pos: 'substantivo (m)', domain: 'familia', meaning: 'filho do tio ou da tia', label: 'primo' },
  prima: { pos: 'substantivo (f)', domain: 'familia', meaning: 'filha do tio ou da tia', label: 'prima' },
  filho: { pos: 'substantivo (m)', domain: 'familia', meaning: 'descendente direto masculino', label: 'filho' },
  filha: { pos: 'substantivo (f)', domain: 'familia', meaning: 'descendente direta feminina', label: 'filha' },
  familia: { pos: 'substantivo (f)', domain: 'familia', meaning: 'pessoas unidas por parentesco ou afeto', label: 'família' },
  namorado: { pos: 'substantivo (m)', domain: 'relacionamento', meaning: 'parceiro afetivo', label: 'namorado' },
  namorada: { pos: 'substantivo (f)', domain: 'relacionamento', meaning: 'parceira afetiva', label: 'namorada' },
  esposa: { pos: 'substantivo (f)', domain: 'relacionamento', meaning: 'mulher casada com alguém', label: 'esposa' },
  marido: { pos: 'substantivo (m)', domain: 'relacionamento', meaning: 'homem casado com alguém', label: 'marido' },
  amigo: { pos: 'substantivo (m)', domain: 'relacionamento', meaning: 'pessoa com quem se tem amizade', label: 'amigo' },
  amiga: { pos: 'substantivo (f)', domain: 'relacionamento', meaning: 'pessoa com quem se tem amizade', label: 'amiga' },
  amigos: { pos: 'substantivo (m. pl.)', domain: 'relacionamento', meaning: 'pessoas queridas de confiança', label: 'amigos' },
  // Animais de estimação
  cachorro: { pos: 'substantivo (m)', domain: 'pet', meaning: 'cão doméstico, companheiro fiel', label: 'cachorro' },
  cachorrinho: { pos: 'substantivo (m, dim.)', domain: 'pet', meaning: 'cão pequeno ou filhote', label: 'cachorrinho' },
  cao: { pos: 'substantivo (m)', domain: 'pet', meaning: 'cachorro', label: 'cão' },
  gato: { pos: 'substantivo (m)', domain: 'pet', meaning: 'felino doméstico', label: 'gato' },
  gatinho: { pos: 'substantivo (m, dim.)', domain: 'pet', meaning: 'gato pequeno ou filhote', label: 'gatinho' },
  passarinho: { pos: 'substantivo (m, dim.)', domain: 'pet', meaning: 'ave pequena que costuma cantar ou piar', label: 'passarinho' },
  pintinho: { pos: 'substantivo (m, dim.)', domain: 'animal', meaning: 'filhote da galinha que faz "piu"', label: 'pintinho' },
  peixe: { pos: 'substantivo (m)', domain: 'pet', meaning: 'animal aquático', label: 'peixe' },
  hamster: { pos: 'substantivo (m)', domain: 'pet', meaning: 'pequeno roedor doméstico', label: 'hamster' },
  coelho: { pos: 'substantivo (m)', domain: 'pet', meaning: 'mamífero orelhudo e dócil', label: 'coelho' },
  tartaruga: { pos: 'substantivo (f)', domain: 'pet', meaning: 'réptil com casco protetor', label: 'tartaruga' },
  // Emoções
  feliz: { pos: 'adjetivo', domain: 'emocao_pos', meaning: 'alegre, contente, em paz', label: 'feliz' },
  alegre: { pos: 'adjetivo', domain: 'emocao_pos', meaning: 'cheio de ânimo e bom humor', label: 'alegre' },
  animado: { pos: 'adjetivo', domain: 'emocao_pos', meaning: 'entusiasmado, motivado', label: 'animado' },
  empolgado: { pos: 'adjetivo', domain: 'emocao_pos', meaning: 'muito animado com algo', label: 'empolgado' },
  orgulhoso: { pos: 'adjetivo', domain: 'emocao_pos', meaning: 'satisfeito com uma conquista', label: 'orgulhoso' },
  triste: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'abatido, melancólico', label: 'triste' },
  chateado: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'incomodado ou magoado', label: 'chateado' },
  cansado: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'sem energia, precisando descansar', label: 'cansado' },
  ansioso: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'preocupado com o futuro ou apressado', label: 'ansioso' },
  nervoso: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'tenso ou irritado', label: 'nervoso' },
  estressado: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'sobrecarregado mentalmente', label: 'estressado' },
  sozinho: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'sem companhia no momento', label: 'sozinho' },
  entediado: { pos: 'adjetivo', domain: 'emocao_neg', meaning: 'sem nada interessante para fazer', label: 'entediado' },
  medo: { pos: 'substantivo (m)', domain: 'emocao_neg', meaning: 'receio diante de perigo ou incerteza', label: 'medo' },
  raiva: { pos: 'substantivo (f)', domain: 'emocao_neg', meaning: 'irritação intensa ou frustração', label: 'raiva' },
  saudade: { pos: 'substantivo (f)', domain: 'emocao_sent', meaning: 'falta afetiva de alguém ou de um tempo vivido', label: 'saudade' },
  apaixonado: { pos: 'adjetivo', domain: 'emocao_pos', meaning: 'tomado por grande afeto/paixão', label: 'apaixonado' },
  // Estudo / Escola / Trabalho
  escola: { pos: 'substantivo (f)', domain: 'estudo', meaning: 'lugar onde se estuda e aprende', label: 'escola' },
  faculdade: { pos: 'substantivo (f)', domain: 'estudo', meaning: 'ensino superior/universidade', label: 'faculdade' },
  prova: { pos: 'substantivo (f)', domain: 'estudo', meaning: 'avaliação de conhecimentos', label: 'prova' },
  enem: { pos: 'sigla', domain: 'estudo', meaning: 'Exame Nacional do Ensino Médio', label: 'ENEM' },
  redacao: { pos: 'substantivo (f)', domain: 'estudo', meaning: 'texto dissertativo ou criativo para estudo/avaliação', label: 'redação' },
  trabalho: { pos: 'substantivo (m)', domain: 'rotina', meaning: 'atividade profissional ou tarefa escolar', label: 'trabalho' },
  dinheiro: { pos: 'substantivo (m)', domain: 'rotina', meaning: 'recurso financeiro/moeda', label: 'dinheiro' },
  sonho: { pos: 'substantivo (m)', domain: 'mente', meaning: 'imagem durante o sono ou grande objetivo de vida', label: 'sonho' },
  viagem: { pos: 'substantivo (f)', domain: 'lazer', meaning: 'deslocamento para conhecer ou visitar outro lugar', label: 'viagem' },
  livro: { pos: 'substantivo (m)', domain: 'cultura', meaning: 'obra escrita para leitura, estudo ou ficção', label: 'livro' },
  musica: { pos: 'substantivo (f)', domain: 'cultura', meaning: 'arte de combinar sons e ritmos', label: 'música' },
  filme: { pos: 'substantivo (m)', domain: 'cultura', meaning: 'obra cinematográfica de ficção ou documentário', label: 'filme' },
  // Pronomes & Conectivos essenciais
  eu: { pos: 'pronome pessoal', domain: 'pronome_1s', meaning: '1ª pessoa do singular (quem está falando)', label: 'eu' },
  mim: { pos: 'pronome oblíquo', domain: 'pronome_1s', meaning: 'referência à 1ª pessoa do singular', label: 'mim' },
  meu: { pos: 'pronome possessivo', domain: 'pronome_1s', meaning: 'que pertence a mim', label: 'meu' },
  minha: { pos: 'pronome possessivo', domain: 'pronome_1s', meaning: 'que pertence a mim (feminino)', label: 'minha' },
  voce: { pos: 'pronome de tratamento', domain: 'pronome_2s', meaning: 'pessoa com quem se fala', label: 'você' },
  vc: { pos: 'pronome (abrev.)', domain: 'pronome_2s', meaning: 'abreviação de "você"', label: 'você' },
  tu: { pos: 'pronome pessoal', domain: 'pronome_2s', meaning: '2ª pessoa do singular', label: 'tu' },
  ele: { pos: 'pronome pessoal', domain: 'pronome_3s', meaning: '3ª pessoa do singular (masculino)', label: 'ele' },
  ela: { pos: 'pronome pessoal', domain: 'pronome_3s', meaning: '3ª pessoa do singular (feminino)', label: 'ela' },
  nos: { pos: 'pronome pessoal', domain: 'pronome_1p', meaning: '1ª pessoa do plural (eu + outros)', label: 'nós' },
  eles: { pos: 'pronome pessoal', domain: 'pronome_3p', meaning: '3ª pessoa do plural (masculino/misto)', label: 'eles' },
  elas: { pos: 'pronome pessoal', domain: 'pronome_3p', meaning: '3ª pessoa do plural (feminino)', label: 'elas' },
  um: { pos: 'artigo indefinido', domain: 'artigo', meaning: 'um único elemento indefinido (masculino)', label: 'um' },
  uma: { pos: 'artigo indefinido', domain: 'artigo', meaning: 'um único elemento indefinido (feminino)', label: 'uma' },
  nao: { pos: 'advérbio de negação', domain: 'negacao', meaning: 'nega ou contradiz a afirmação', label: 'não' },
  sim: { pos: 'advérbio de afirmação', domain: 'afirmacao', meaning: 'confirma a afirmação', label: 'sim' },
  como: { pos: 'advérbio/conjunção', domain: 'pergunta_modo', meaning: 'pergunta o modo/maneira, ou compara', label: 'como' },
  quem: { pos: 'pronome interrogativo', domain: 'pergunta_pessoa', meaning: 'pergunta sobre uma pessoa', label: 'quem' },
  onde: { pos: 'advérbio interrogativo', domain: 'pergunta_lugar', meaning: 'pergunta sobre um lugar', label: 'onde' },
  quando: { pos: 'advérbio interrogativo', domain: 'pergunta_tempo', meaning: 'pergunta sobre o momento/data', label: 'quando' },
  porque: { pos: 'conjunção explicativa', domain: 'causa', meaning: 'explica o motivo (ou pergunta o porquê)', label: 'porque' },
  pq: { pos: 'conjunção (abrev.)', domain: 'causa', meaning: 'abreviação de "porque / por que"', label: 'porque' },
  qual: { pos: 'pronome interrogativo', domain: 'pergunta_escolha', meaning: 'pergunta para identificar entre opções', label: 'qual' },
  historia: { pos: 'substantivo (f)', domain: 'historia', meaning: 'relato real (biografia/acontecimento) ou conto fictício', label: 'história' },
  flor: { pos: 'substantivo (f)', domain: 'natureza', meaning: 'estrutura reprodutiva colorida e perfumada das plantas', label: 'flor' },
  flores: { pos: 'substantivo (f. pl.)', domain: 'natureza', meaning: 'conjunto de flores/botânica', label: 'flores' },
};

// Regras de sufixo produtivo para conjugar QUALQUER verbo regular português (-ar, -er, -ir)
function inferRegularVerbOrMorph(norm) {
  if (norm.length < 4) return null;
  if (norm.endsWith('mente') && norm.length >= 7) {
    return {
      lemma: norm.slice(0, -5),
      pos: 'advérbio',
      tense: 'modo (-mente)',
      meaning: `de maneira "${norm.slice(0, -5)}"`,
      note: 'Advérbio formado a partir de adjetivo + -mente',
    };
  }
  if (/(ando|endo|indo)$/.test(norm) && norm.length >= 5) {
    const inf = norm.replace(/(ando|endo|indo)$/, (m) => (m[0] === 'a' ? 'ar' : m[0] === 'e' ? 'er' : 'ir'));
    return { lemma: inf, pos: 'verbo', tense: 'gerúndio', meaning: `ação contínua de "${inf}"`, note: 'Ação acontecendo agora' };
  }
  if (/(aram|eram|iram)$/.test(norm) && norm.length >= 6) {
    const inf = norm.replace(/(aram|eram|iram)$/, (m) => (m[0] === 'a' ? 'ar' : m[0] === 'e' ? 'er' : 'ir'));
    return { lemma: inf, pos: 'verbo', tense: '3ª pessoa plural · pretérito perfeito', meaning: `eles concluíram a ação de "${inf}"`, note: 'Passado pontual plural' };
  }
  if (/(arei|erei|irei)$/.test(norm) && norm.length >= 6) {
    const inf = norm.replace(/(arei|erei|irei)$/, (m) => (m[0] === 'a' ? 'ar' : m[0] === 'e' ? 'er' : 'ir'));
    return { lemma: inf, pos: 'verbo', tense: '1ª pessoa singular · futuro', meaning: `eu vou "${inf}"`, note: 'Futuro do presente' };
  }
  if (/(aria|eria|iria)$/.test(norm) && norm.length >= 6) {
    const inf = norm.replace(/(aria|eria|iria)$/, (m) => (m[0] === 'a' ? 'ar' : m[0] === 'e' ? 'er' : 'ir'));
    return { lemma: inf, pos: 'verbo', tense: '1ª/3ª pessoa · condicional', meaning: `hipótese de "${inf}"`, note: 'Futuro do pretérito' };
  }
  if (/(ava|avam|avas)$/.test(norm) && norm.length >= 6) {
    const inf = norm.replace(/(avam|avas|ava)$/, 'ar');
    return { lemma: inf, pos: 'verbo', tense: 'pretérito imperfeito', meaning: `ação habitual no passado de "${inf}"`, note: 'Verbo da 1ª conjugação (-ar)' };
  }
  if (/(ou|ei)$/.test(norm) && norm.length >= 5) {
    const inf = norm.replace(/(ou|ei)$/, 'ar');
    const person = norm.endsWith('ei') ? '1ª pessoa singular' : '3ª pessoa singular';
    return { lemma: inf, pos: 'verbo', tense: `${person} · pretérito perfeito`, meaning: `ação concluída de "${inf}"`, note: 'Verbo -ar no passado' };
  }
  if (/(cao|sao|coes|soes)$/.test(norm) && norm.length >= 5) {
    return { lemma: norm, pos: 'substantivo', tense: 'ação/resultado', meaning: `ato, processo ou efeito ligado a "${norm.slice(0, -3)}"`, note: 'Substantivo abstrato' };
  }
  if (/(dade|idades|mento|mentos|ismo|ista)$/.test(norm) && norm.length >= 6) {
    return { lemma: norm, pos: 'substantivo', tense: 'qualidade/conceito', meaning: `conceito, característica ou área ligada a "${norm}"`, note: 'Substantivo derivado' };
  }
  if (/(inho|inha|inhos|inhas|zinho|zinha)$/.test(norm) && norm.length >= 6) {
    const base = norm.replace(/(zinhos|zinhas|zinho|zinha|inhos|inhas|inho|inha)$/, '');
    return { lemma: base, pos: 'diminutivo', tense: 'afetivo/pequeno', meaning: `forma pequena ou carinhosa de "${base}"`, note: 'Diminutivo' };
  }
  if (/(avel|ivel|oso|osa|osos|osas|ivo|iva)$/.test(norm) && norm.length >= 6) {
    return { lemma: norm, pos: 'adjetivo', tense: 'qualificativo', meaning: `característica/qualidade descritiva ("${norm}")`, note: 'Adjetivo' };
  }
  if (/(ar|er|ir)$/.test(norm) && norm.length >= 5) {
    return { lemma: norm, pos: 'verbo', tense: 'infinitivo', meaning: `ação de "${norm}"`, note: 'Forma base do verbo' };
  }
  if (norm.endsWith('s') && !norm.endsWith('ss') && norm.length >= 4) {
    return { lemma: norm.slice(0, -1), pos: 'plural', tense: 'plural', meaning: `plural de "${norm.slice(0, -1)}"`, note: 'Mais de um elemento' };
  }
  return null;
}

/**
 * Analisa uma frase inteira palavra por palavra, identificando flexões verbais,
 * onomatopeias, domínios semânticos e ligações conceituais.
 */
export function analyzeSentenceMorphology(rawText, externalDictLookup = null) {
  const tokens = String(rawText || '')
    .trim()
    .split(/\s+/)
    .map((t) => t.replace(/^["“'‘`(\[{<]+|["”'’`)\]}>.,;:!?]+$/g, ''))
    .filter(Boolean);

  const words = [];
  const domains = new Set();
  let matchedOnomatopoeia = null;

  for (const raw of tokens) {
    const norm = normalizePtChat(raw);
    const compactSound = norm.replace(/[-_]/g, '').replace(/(.)\1{2,}/g, '$1$1');
    if (!norm) continue;

    // 1. Onomatopeia direta ("piu", "piu-piu", "muuuu", "kkk")
    const soundKey = ONOMATOPOEIAS[norm]
      ? norm
      : ONOMATOPOEIAS[compactSound]
        ? compactSound
        : norm.startsWith('kkk')
          ? 'kkk'
          : norm.startsWith('haha')
            ? 'haha'
            : norm.startsWith('rsrs')
              ? 'rsrs'
              : norm.startsWith('zzz')
                ? 'zzz'
                : norm.startsWith('muu')
                  ? 'muuu'
                  : norm.startsWith('piupiu')
                    ? 'piupiu'
                    : null;

    if (soundKey && ONOMATOPOEIAS[soundKey]) {
      const s = ONOMATOPOEIAS[soundKey];
      matchedOnomatopoeia = matchedOnomatopoeia || { key: soundKey, ...s };
      domains.add('onomatopeia');
      words.push({
        raw,
        normalized: norm,
        lemma: soundKey,
        pos: 'onomatopeia / som',
        tense: 'expressão sonora',
        domain: 'onomatopeia',
        meaning: s.meaning,
        note: s.origin,
      });
      continue;
    }

    // 2. Verbos irregulares / flexões diretas ("tenho", "tem", "ganhei", "tenha", "pose", etc.)
    const verb = IRREGULAR_VERBS[norm];
    if (verb) {
      const [lemma, tense, meaning, note] = verb;
      domains.add(`verbo:${lemma}`);
      if (lemma === 'ter' || lemma === 'possuir' || lemma === 'ganhar') domains.add('posse_vinculo');
      words.push({
        raw,
        normalized: norm,
        lemma,
        pos: lemma === 'pose' || lemma === 'posse' ? 'substantivo/verbo' : 'verbo',
        tense,
        domain: `verbo:${lemma}`,
        meaning,
        note,
      });
      continue;
    }

    // 3. Conceito central (família, emoções, estudo, pronomes, animais, etc.)
    const concept = CORE_CONCEPTS[norm];
    if (concept) {
      domains.add(concept.domain);
      words.push({
        raw,
        normalized: norm,
        lemma: concept.label,
        pos: concept.pos,
        tense: '',
        domain: concept.domain,
        meaning: concept.meaning,
        note: `domínio: ${concept.domain}`,
      });
      continue;
    }

    // 4. Dicionário externo SQLite (forjadb_pt.db / kali_chat_pt.db) se passado pela UI
    const ext = typeof externalDictLookup === 'function' ? externalDictLookup(norm) : null;
    if (ext && ext.definition) {
      words.push({
        raw,
        normalized: norm,
        lemma: ext.lemma || norm,
        pos: ext.pos || 'vocábulo',
        tense: ext.trait || '',
        domain: 'dicionario',
        meaning: ext.definition,
        note: ext.synonyms ? `sinônimos: ${ext.synonyms}` : 'dicionário PT-BR local',
      });
      domains.add('dicionario');
      continue;
    }

    // 5. Morfologia regular produtiva (-ar/-er/-ir, -mente, -ção, diminutivo, plural)
    const inferred = inferRegularVerbOrMorph(norm);
    if (inferred) {
      words.push({
        raw,
        normalized: norm,
        lemma: inferred.lemma,
        pos: inferred.pos,
        tense: inferred.tense,
        domain: 'morfologia',
        meaning: inferred.meaning,
        note: inferred.note,
      });
      continue;
    }

    // 6. Palavra geral (entidade própria, substantivo raro, etc.)
    const isCapitalized = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(raw);
    words.push({
      raw,
      normalized: norm,
      lemma: norm,
      pos: isCapitalized ? 'nome próprio / entidade' : 'termo',
      tense: '',
      domain: isCapitalized ? 'entidade' : 'geral',
      meaning: isCapitalized
        ? `possível nome próprio ou assunto específico ("${raw}")`
        : `palavra do contexto da frase ("${raw}")`,
      note: isCapitalized ? 'candidato a busca enciclopédica' : 'token semântico',
    });
  }

  return {
    words,
    domains: Array.from(domains),
    matchedOnomatopoeia,
    summary: words
      .slice(0, 10)
      .map((w) => `"${w.raw}" (${w.lemma !== w.normalized ? `→ ${w.lemma}, ` : ''}${w.pos}${w.tense ? ` · ${w.tense}` : ''})`)
      .join(' · '),
  };
}

// Explicação direta quando o usuário pergunta o significado ou conjugação de palavras ("o que significa tenha?", "pose ou posse?")
export function tryExplainPortugueseWord(rawText, externalDictLookup = null) {
  const norm = normalizePtChat(rawText);
  // Comparação entre duas palavras parecidas (ex.: "qual a diferença entre pose e posse?", "pose ou posse")
  const diffMatch = norm.match(/(?:diferenca\s+entre|o\s+que\s+muda\s+entre)?\s*\b([a-z]{2,18})\s+(?:e|ou|vs\.?|versus)\s+([a-z]{2,18})\b/);
  if (diffMatch) {
    const [, a, b] = diffMatch;
    if ((a === 'pose' && b === 'posse') || (a === 'posse' && b === 'pose')) {
      return `Ótima pergunta de português!\n\n- **Pose** (com um **S**): é a **postura do corpo** ou atitude (ex.: *"fiz uma pose para a foto"*), ou forma do verbo **posar**.\n- **Posse** (com **SS**): vem de **possuir / ter** (ex.: *"ela tem a posse da casa"*, *"posse do cargo"*).\n\nE se você pensou no verbo **ter**: eu *tenho*, ele *tem*, eu *tive*, que ele *tenha*!`;
    }
    if ((a === 'mas' && b === 'mais') || (a === 'mais' && b === 'mas')) {
      return `- **Mas** (sem "i"): indica **oposição/contraste** (troque por *porém* ou *contudo*). Ex.: *"Queria sair, mas choveu."*\n- **Mais** (com "i"): indica **quantidade/intensidade** (oposto de *menos*). Ex.: *"Quero mais café."*`;
    }
    if ((a === 'mal' && b === 'mau') || (a === 'mau' && b === 'mal')) {
      return `- **Mal** (com **L**): oposto de **bem**. Ex.: *"Dormi mal hoje."*\n- **Mau** (com **U**): oposto de **bom**. Ex.: *"Aquele vilão é mau."*`;
    }
    if ((a === 'ha' && b === 'a') || (a === 'a' && b === 'ha')) {
      return `- **Há** (do verbo haver): indica **tempo passado** (*"Há dois anos"*) ou **existência** (*"Há flores no jardim"*).\n- **A**: indica **futuro** (*"Daqui a dois dias"*), distância ou artigo/preposição.`;
    }
    if ((a === 'onde' && b === 'aonde') || (a === 'aonde' && b === 'onde')) {
      return `- **Onde**: indica **lugar fixo** (quem está, está *onde*). Ex.: *"Onde você mora?"*\n- **Aonde**: indica **movimento / destino** (quem vai, vai *aonde*). Ex.: *"Aonde você vai?"*`;
    }
  }

  // Pergunta sobre conjugação de verbos comuns
  const askVerb = norm.match(/\b(?:conjuga|conjugar|conjugacao\s+d[eo]|formas?\s+d[eo])\s+(?:o\s+verbo\s+)?([a-z]+)/);
  if (askVerb) {
    const v = askVerb[1];
    const VERB_TABLES = {
      ter: `**Conjugação principal do verbo TER** (possuir, manter vínculo, existir):\n- **Presente**: eu **tenho**, tu **tens**, ele/ela **tem**, nós **temos**, eles **têm**\n- **Pretérito perfeito (passado concluído)**: eu **tive**, ele **teve**, nós **tivemos**, eles **tiveram**\n- **Pretérito imperfeito**: eu/ele **tinha**, nós **tínhamos**, eles **tinham**\n- **Futuro**: eu **terei**, ele **terá**, nós **teremos**, eles **terão**\n- **Subjuntivo (desejo/hipótese)**: que eu/ele **tenha**, que nós **tenhamos**, que eles **tenham**\n- **Formas nominais**: gerúndio **tendo**, particípio **tido**\n\nRepara na família de sentido com **ganhar/possuir**: *"Eu **tenho** uma irmã"*, *"Ontem **ganhei** um livro (passei a ter)"*, *"Espero que você **tenha** um ótimo dia!"*.`,
      ser: `**Conjugação principal do verbo SER** (identidade, essência):\n- **Presente**: eu **sou**, tu **és**, ele/ela **é**, nós **somos**, eles **são**\n- **Pretérito perfeito**: eu **fui**, ele **foi**, nós **fomos**, eles **foram**\n- **Pretérito imperfeito**: eu/ele **era**, nós **éramos**, eles **eram**\n- **Futuro**: eu **serei**, ele **será**, nós **seremos**, eles **serão**\n- **Subjuntivo**: que eu/ele **seja**, que eles **sejam** · se eu **fosse**`,
      estar: `**Conjugação principal do verbo ESTAR** (estado passageiro ou lugar):\n- **Presente**: eu **estou** (ou *tô*), tu **estás**, ele/ela **está** (*tá*), nós **estamos**, eles **estão**\n- **Pretérito perfeito**: eu **estive**, ele **esteve**, nós **estivemos**, eles **estiveram**\n- **Pretérito imperfeito**: eu/ele **estava**, eles **estavam**\n- **Futuro**: eu **estarei**, ele **estará**, nós **estaremos**, eles **estarão**\n- **Subjuntivo**: que eu/ele **esteja**, que eles **estejam**`,
      ir: `**Conjugação principal do verbo IR** (movimento):\n- **Presente**: eu **vou**, tu **vais**, ele/ela **vai**, nós **vamos**, eles **vão**\n- **Pretérito perfeito**: eu **fui**, ele **foi**, nós **fomos**, eles **foram**\n- **Pretérito imperfeito**: eu/ele **ia**, nós **íamos**, eles **iam**\n- **Futuro**: eu **irei**, ele **irá**, nós **iremos**, eles **irão**\n- **Subjuntivo**: que eu/ele **vá**, que eles **vão** · se eu **fosse**`,
      fazer: `**Conjugação principal do verbo FAZER**:\n- **Presente**: eu **faço**, tu **fazes**, ele/ela **faz**, nós **fazemos**, eles **fazem**\n- **Pretérito perfeito**: eu **fiz**, ele **fez**, nós **fizemos**, eles **fizeram**\n- **Pretérito imperfeito**: eu/ele **fazia**, eles **faziam**\n- **Futuro**: eu **farei**, ele **fará**, nós **faremos**, eles **farão**\n- **Subjuntivo**: que eu/ele **faça**, se eu **fizesse**`,
      ganhar: `**Conjugação principal do verbo GANHAR** (receber, conquistar, passar a ter):\n- **Presente**: eu **ganho**, tu **ganhas**, ele/ela **ganha**, nós **ganhamos**, eles **ganham**\n- **Pretérito perfeito**: eu **ganhei**, ele **ganhou**, nós **ganhamos**, eles **ganharam**\n- **Pretérito imperfeito**: eu/ele **ganhava**, eles **ganhavam**\n- **Futuro**: eu **ganharei**, ele **ganhará**, nós **ganharemos**, eles **ganharão**\n- **Subjuntivo**: que eu/ele **ganhe**, se eu **ganhasse**`,
      possuir: `**Conjugação principal do verbo POSSUIR** (sinônimo formal de *ter*):\n- **Presente**: eu **possuo**, tu **possuis**, ele/ela **possui**, nós **possuímos**, eles **possuem**\n- **Pretérito perfeito**: eu **possuí**, ele **possuiu**, eles **possuíram**\n- **Pretérito imperfeito**: eu/ele **possuía**, eles **possuíam**\n- **Futuro**: eu **possuirei**, ele **possuirá**`,
    };
    if (VERB_TABLES[v]) return VERB_TABLES[v];
  }

  // Pergunta explícita de significado / definição de palavra ("o que significa tenha?", "significado de posse")
  const askLexical = rawText.trim().match(/(?:o\s+que\s+(?:significa|quer\s+dizer)|significado\s+d[eao]|defini[cç][aã]o\s+d[eao]|me\s+explica\s+a\s+palavra)\s+["“']?([a-zçáéíóúâêôãõ\-]{2,30})["”']?\s*[?.!]*$/i);
  if (askLexical) {
    const rawW = askLexical[1];
    const w = normalizePtChat(rawW);
    if (ONOMATOPOEIAS[w]) {
      return `**"${rawW}"** é uma **onomatopeia** (${ONOMATOPOEIAS[w].origin}): significa **${ONOMATOPOEIAS[w].meaning}**.`;
    }
    if (IRREGULAR_VERBS[w]) {
      const [lemma, tense, meaning, note] = IRREGULAR_VERBS[w];
      const extraTer = lemma === 'ter'
        ? '\n\nFamília do verbo **ter**: *tenho* (eu), *tem* (ele/você), *temos* (nós), *tinha* (passado contínuo), *tive* (passado pontual), *terei* (futuro), *tenha* (desejo/subjuntivo).'
        : '';
      return `**"${rawW}"** vem do verbo **${lemma}** (${tense}).\nSignifica: **${meaning}**.\nNota: ${note}.${extraTer}`;
    }
    if (CORE_CONCEPTS[w]) {
      const c = CORE_CONCEPTS[w];
      return `**"${rawW}"** é um(a) **${c.pos}** e significa: **${c.meaning}**.`;
    }
    const ext = typeof externalDictLookup === 'function' ? externalDictLookup(w) : null;
    if (ext && ext.definition) {
      return `**"${ext.word || rawW}"**: ${ext.definition}${ext.synonyms ? `\nSinônimos relacionados: *${ext.synonyms}*.` : ''}`;
    }
    // Se não está no dicionário, só explica via morfologia se for uma forma verbal/advérbio claro; senão deixa a enciclopédia/Wikipédia responder!
    const inf = inferRegularVerbOrMorph(w);
    if (inf && (inf.pos === 'verbo' || inf.pos === 'advérbio' || inf.pos === 'diminutivo')) {
      return `Analisando a estrutura de **"${rawW}"**: parece um(a) **${inf.pos}** (${inf.tense}) ligado a **${inf.lemma}** — ou seja, **${inf.meaning}**.`;
    }
    return null;
  }

  // "o que é X?" -> SÓ intercepta aqui se X for explicitamente uma onomatopeia ("o que é piu?") ou forma verbal conjugada ("o que é tenha?")!
  // Para conceitos/coisas ("o que é gravidade?", "o que é fotossíntese?", "o que é internet?"), deixa a enciclopédia & Wikipédia responderem!
  const askIsWord = rawText.trim().match(/^o\s+que\s+(?:[eé]|eh)\s+["“']?([a-zçáéíóúâêôãõ\-]{2,24})["”']?\s*[?.!]*$/i);
  if (askIsWord) {
    const rawW = askIsWord[1];
    const w = normalizePtChat(rawW);
    if (ONOMATOPOEIAS[w]) {
      return `**"${rawW}"** é uma **onomatopeia** (${ONOMATOPOEIAS[w].origin}): significa **${ONOMATOPOEIAS[w].meaning}**.`;
    }
    if (IRREGULAR_VERBS[w]) {
      const [lemma, tense, meaning, note] = IRREGULAR_VERBS[w];
      const extraTer = lemma === 'ter'
        ? '\n\nFamília do verbo **ter**: *tenho* (eu), *tem* (ele/você), *temos* (nós), *tinha* (passado contínuo), *tive* (passado pontual), *terei* (futuro), *tenha* (desejo/subjuntivo).'
        : '';
      return `**"${rawW}"** vem do verbo **${lemma}** (${tense}).\nSignifica: **${meaning}**.\nNota: ${note}.${extraTer}`;
    }
  }
  return null;
}
