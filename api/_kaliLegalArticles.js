// Banco Completo de Artigos Numerados de Leis do Brasil e do Mundo (Kali Chat 100M)
// Cobre Código Penal (CP), Leis Penais Especiais, CTB, CDC, CLT, CF/88, Código Civil, ECA,
// LGPD, Contravenções Penais, Processo Penal e artigos internacionais famosos.
// Linguagem clara e educativa — não substitui advogado ou Defensoria Pública.

export const LEGAL_ARTICLES_TABLE = [
  // ===================== CÓDIGO PENAL — PRINCÍPIOS & CRIMES CONTRA A VIDA/PESSOA =====================
  {
    code: 'CP', codeFull: 'Código Penal (Decreto-Lei 2.848/1940)', num: '1',
    title: 'Anterioridade da Lei Penal',
    aliases: ['principio da legalidade', 'anterioridade da lei'],
    penalty: 'Princípio de garantia',
    summary: 'Não existe crime sem **lei anterior** que o defina, nem pena sem previsão legal antes do fato. Protege o cidadão contra punições inventadas na hora.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '23',
    title: 'Exclusão de Ilicitude (quando NÃO é crime)',
    aliases: ['exclusao de ilicitude', 'estado de necessidade', 'estrito cumprimento'],
    penalty: 'Sem crime (se não houver excesso)',
    summary: 'Não há crime quando a pessoa age em **estado de necessidade**, **legítima defesa**, **estrito cumprimento do dever legal** ou **exercício regular de direito**.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '25',
    title: 'Legítima Defesa',
    aliases: ['legitima defesa'],
    penalty: 'Sem crime (se moderada)',
    summary: 'Quem usa **meios necessários e moderados** para parar uma agressão injusta (atual ou prestes a acontecer), protegendo a si ou a outra pessoa, está em legítima defesa.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '121',
    title: 'Homicídio (Simples, Qualificado e Culposo)',
    aliases: ['homicidio', 'homicidio qualificado', 'homicidio culposo', 'matar alguem'],
    penalty: 'Simples: 6–20 anos · Qualificado: 12–30 anos · Culposo: 1–3 anos',
    summary: 'Matar alguém. **Qualificado** (motivo fútil/torpe, emboscada, veneno, contra autoridade, etc.) é **crime hediondo** (12 a 30 anos). **Culposo** = sem intenção (negligência, imprudência ou imperícia).',
  },
  {
    code: 'CP', codeFull: 'Código Penal (Lei 14.994/2024)', num: '121-A',
    title: 'Feminicídio',
    aliases: ['feminicidio'],
    penalty: '20 a 40 anos de reclusão (hediondo)',
    summary: 'Matar mulher por razões da condição do sexo feminino (violência doméstica/familiar ou menosprezo/discriminação à mulher). Desde 2024 é tipo penal autônomo com pena de **20 a 40 anos**.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '122',
    title: 'Induzimento, Instigação ou Auxílio ao Suicídio ou Automutilação',
    aliases: ['auxilio ao suicidio', 'automutilacao', 'induzimento ao suicidio'],
    penalty: '6 meses a 2 anos (aumenta muito se houver lesão grave ou morte)',
    summary: 'Incentivar ou ajudar alguém a tirar a própria vida ou se machucar (inclusive pela internet/redes sociais). Pena muito maior se a vítima for criança, adolescente ou vulnerável.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '129',
    title: 'Lesão Corporal',
    aliases: ['lesao corporal', 'agressao fisica', 'bater em alguem', 'violencia domestica lesao'],
    penalty: 'Leve: 3 meses–1 ano · Grave: 1–5 anos · Gravíssima: 2–8 anos · Seguida de morte: 4–12 anos',
    summary: 'Ofender a integridade física ou a saúde de outra pessoa. Tem aumento/pena específica quando ocorre em **violência doméstica** ou contra mulher (§9º / §13).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '133',
    title: 'Abandono de Incapaz',
    aliases: ['abandono de incapaz'],
    penalty: '6 meses a 3 anos (aumenta se lesão grave ou morte)',
    summary: 'Abandonar pessoa sob seu cuidado que não consegue se defender sozinha (ex.: criança pequena, idoso frágil ou pessoa com deficiência grave).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '135',
    title: 'Omissão de Socorro',
    aliases: ['omissao de socorro', 'nao prestar socorro'],
    penalty: '1 a 6 meses de detenção ou multa (aumenta se lesão/morte)',
    summary: 'Deixar de ajudar criança abandonada, pessoa ferida ou em perigo grave quando podia ajudar sem risco pessoal — ou **não chamar ajuda pública (192/190/193)**.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '138',
    title: 'Calúnia',
    aliases: ['calunia'],
    penalty: '6 meses a 2 anos + multa',
    summary: '**Acusar falsamente** alguém de ter cometido um **crime** (sabendo que é mentira!). Também é crime espalhar essa acusação falsa.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '139',
    title: 'Difamação',
    aliases: ['difamacao'],
    penalty: '3 meses a 1 ano + multa',
    summary: 'Espalhar um **fato negativo** (verdadeiro ou não) que **mancha a reputação** de alguém perante outras pessoas.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '140',
    title: 'Injúria (Ofensa à Dignidade)',
    aliases: ['injuria', 'xingamento', 'ofensa moral'],
    penalty: '1 a 6 meses ou multa (qualificada por religião/idade/deficiência: 1–3 anos)',
    summary: 'Ofender a dignidade/autoestima de alguém com xingamentos ou ofensas pessoais (ex.: insulto direto). *(Se envolver raça, cor, etnia ou procedência nacional, hoje responde na Lei do Racismo — 2 a 5 anos, imprescritível!)*',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '146',
    title: 'Constrangimento Ilegal',
    aliases: ['constrangimento ilegal'],
    penalty: '3 meses a 1 ano ou multa',
    summary: 'Forçar alguém com violência ou grave ameaça a **fazer o que a lei não manda** ou deixar de fazer o que a lei permite.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '147',
    title: 'Ameaça',
    aliases: ['ameaca', 'ameacar alguem'],
    penalty: '1 a 6 meses ou multa',
    summary: 'Ameaçar alguém (por palavra, escrito, gesto ou mensagem) de causar um **mal injusto e grave**. A vítima precisa registrar representação para processar.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '147-A',
    title: 'Perseguição (Stalking)',
    aliases: ['stalking', 'perseguicao', 'perseguir alguem'],
    penalty: '6 meses a 2 anos + multa',
    summary: 'Perseguir alguém repetidamente (presencial ou online!), invadindo privacidade ou restringindo liberdade e causando medo. Aumenta 50% se for contra mulher, criança/adolescente ou idoso.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '147-B',
    title: 'Violência Psicológica contra a Mulher',
    aliases: ['violencia psicologica'],
    penalty: '6 meses a 2 anos + multa',
    summary: 'Causar dano emocional à mulher por ameaça, humilhação, manipulação, isolamento, chantagem ou ridicularização.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '148',
    title: 'Sequestro e Cárcere Privado',
    aliases: ['sequestro', 'carcere privado'],
    penalty: '1 a 3 anos (aumenta para 2–8 anos se durar +15 dias ou houver sofrimento grave)',
    summary: 'Privar alguém da sua **liberdade de ir e vir**, trancando ou impedindo a saída sem autorização legal.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '150',
    title: 'Violação de Domicílio',
    aliases: ['violacao de domicilio', 'invadir casa'],
    penalty: '1 a 3 meses ou multa (aumenta à noite ou com violência)',
    summary: 'Entrar ou permanecer na casa de outra pessoa sem permissão (fora dos casos legais como flagrante, socorro ou mandado judicial de dia).',
  },
  {
    code: 'CP', codeFull: 'Código Penal (Lei Carolina Dieckmann)', num: '154-A',
    title: 'Invasão de Dispositivo Informático',
    aliases: ['invasao de dispositivo', 'hackear celular', 'invadir celular', 'carolina dieckmann'],
    penalty: '1 a 4 anos + multa (aumenta se vazar dados/fotos)',
    summary: 'Invadir celular, computador ou conta de outra pessoa sem permissão (quebrando senha/segurança) para obter, adulterar ou destruir dados/fotos.',
  },

  // ===================== CÓDIGO PENAL — CRIMES CONTRA O PATRIMÔNIO (155, 157, LATROCÍNIO, 171, 180...) =====================
  {
    code: 'CP', codeFull: 'Código Penal', num: '155',
    title: 'Furto',
    aliases: ['furto', 'furtar'],
    penalty: 'Simples: 1–4 anos · Repouso noturno: +1/3 · Qualificado: 2–8 anos · Furto eletrônico: 4–8 anos',
    summary: 'Pegar coisa móvel de outra pessoa **SEM violência nem ameaça** (ex.: bater carteira sem a vítima perceber, furtar bike parada). Se houver arrombamento, escalada, fraude ou concurso de pessoas = **qualificado** (2–8 anos).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '157',
    title: 'Roubo (e Latrocínio no §3º)',
    aliases: ['roubo', 'assalto', 'latrocinio', 'roubo seguido de morte', 'mao armada', 'roubar'],
    penalty: 'Simples: 4–10 anos · Arma de fogo / 2+ pessoas: +1/3 a 2/3 · Lesão grave: 7–18 anos · Latrocínio (morte): 20–30 anos!',
    summary: 'Tomar bem de outra pessoa **COM violência ou grave ameaça** (ex.: assalto à mão armada, empurrar/render a vítima).\n- **Diferença para o 155 (Furto):** no 157 há violência/ameaça!\n- **§2º / §2º-A:** aumenta muito com **arma de fogo** (até +2/3), uso de explosivo ou 2+ criminosos.\n- **§3º, II — LATROCÍNIO:** roubo **seguido de morte** = **20 a 30 anos de reclusão + multa** (**crime hediondo!**). Vale mesmo se o assaltante não conseguiu levar o bem se houve morte no contexto do roubo.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '158',
    title: 'Extorsão (e Sequestro Relâmpago)',
    aliases: ['extorsao', 'sequestro relampago', 'chantagem'],
    penalty: '4 a 10 anos (sequestro relâmpago §3º: 6–12 anos, ou até 30 se houver morte)',
    summary: 'Obrigar alguém, com violência ou grave ameaça, a fazer/deixar de fazer algo para obter vantagem econômica (ex.: forçar transferência PIX ou senha de banco). **Diferente do 157** porque aqui a vítima precisa colaborar (passar senha/transferir).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '159',
    title: 'Extorsão Mediante Sequestro',
    aliases: ['extorsao mediante sequestro', 'sequestro por resgate'],
    penalty: '8 a 15 anos (12–20 se +24h/menor de 18; 24–30 se morte!) — crime hediondo',
    summary: 'Sequestrar uma pessoa para exigir **resgate/dinheiro** pela soltura dela. Sempre considerado **crime hediondo**.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '163',
    title: 'Dano (Quebrar/Destruir Coisa Alheia)',
    aliases: ['crime de dano', 'destruir patrimonio', 'quebrar carro'],
    penalty: '1 a 6 meses ou multa (qualificado contra patrimônio público: 6 meses–3 anos)',
    summary: 'Destruir, inutilizar ou deteriorar bem de outra pessoa (ou bem público, como ônibus, escola ou placa).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '168',
    title: 'Apropriação Indébita',
    aliases: ['apropriacao indebita', 'nao devolver bem'],
    penalty: '1 a 4 anos + multa',
    summary: 'Ficar como dono de um bem alheio que você **recebeu legalmente** e tinha obrigação de devolver (ex.: pegar carro emprestado/alugado e não devolver de propósito).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '171',
    title: 'Estelionato (Fraude, Golpe e Fraude Eletrônica)',
    aliases: ['estelionato', 'golpe', '171', 'fraude eletronica', 'estelionato digital', 'golpe do pix'],
    penalty: 'Simples: 1–5 anos · Fraude eletrônica (§2º-A): 4–8 anos + multa · Contra idoso/vulnerável: dobra!',
    summary: 'Obter vantagem ilícita **enganando a vítima com mentira, golpe ou fraude** (diferente de furto/roubo porque a vítima entrega o dinheiro/bem por ter sido enganada!).\n- **Exemplos comuns:** golpe do falso PIX/comprovante, loja falsa, pirâmide financeira, falsa venda na internet, clonagem de WhatsApp pedindo dinheiro.\n- **§2º-A (Fraude Eletrônica):** golpe feito por redes sociais, ligações ou internet = **4 a 8 anos**!\n- **§4º:** contra idoso ou vulnerável, pena aumenta de **1/3 até o dobro**!',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '180',
    title: 'Receptação',
    aliases: ['receptacao', 'comprar produto roubado', 'produto roubado'],
    penalty: 'Simples: 1–4 anos · Qualificada (comércio): 3–8 anos · Culposa: 1 mês–1 ano',
    summary: 'Comprar, receber, esconder ou vender algo sabendo (ou devendo desconfiar pelo preço muito baixo!) que é **produto de furto ou roubo**.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '184',
    title: 'Violação de Direito Autoral (Pirataria)',
    aliases: ['violacao de direito autoral', 'pirataria'],
    penalty: '3 meses a 1 ano (com intuito de lucro: 2–4 anos)',
    summary: 'Copiar, vender ou distribuir obra protegida (filme, música, livro, software) sem autorização do autor.',
  },

  // ===================== CÓDIGO PENAL — CRIMES SEXUAIS & DIGNIDADE =====================
  {
    code: 'CP', codeFull: 'Código Penal', num: '213',
    title: 'Estupro',
    aliases: ['estupro'],
    penalty: '6 a 10 anos (lesão grave/menor 14–18: 8–12; morte: 12–30) — hediondo!',
    summary: 'Constranger alguém, com violência ou grave ameaça, a ter conjunção carnal ou qualquer outro ato libidinoso. **Crime hediondo.**',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '215-A',
    title: 'Importunação Sexual',
    aliases: ['importunacao sexual', 'assedio no onibus'],
    penalty: '1 a 5 anos de reclusão',
    summary: 'Praticar ato libidinoso contra alguém **sem consentimento** para satisfazer desejo próprio (ex.: beijo forçado, toque indevido em transporte público ou festa).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '216-A',
    title: 'Assédio Sexual (Hierarquia / Trabalho)',
    aliases: ['assedio sexual'],
    penalty: '1 a 2 anos de detenção',
    summary: 'Usar posição de superioridade (chefe, professor, supervisor) para constranger alguém buscando vantagem sexual.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '217-A',
    title: 'Estupro de Vulnerável',
    aliases: ['estupro de vulneravel'],
    penalty: '8 a 15 anos (lesão grave: 10–20; morte: 12–30) — hediondo!',
    summary: 'Qualquer ato sexual com **menor de 14 anos**, ou com pessoa que não possa consentir/resistir (ex.: desacordada, dopada ou com deficiência que impeça discernimento). **Mesmo com suposto consentimento, é crime!**',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '218-C',
    title: 'Divulgação de Cena Íntima sem Consentimento (Revenge Porn)',
    aliases: ['divulgacao de cena intima', 'vazamento de nudes', 'porno de vinganca', 'revenge porn'],
    penalty: '1 a 5 anos (aumenta se era parceiro/ex ou por vingança)',
    summary: 'Compartilhar, vender ou publicar foto/vídeo íntimo ou de sexo de alguém **sem autorização** (inclusive em grupos de WhatsApp!).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '233',
    title: 'Ato Obsceno',
    aliases: ['ato obsceno'],
    penalty: '3 meses a 1 ano ou multa',
    summary: 'Praticar ato sexual ou indecente em lugar público ou aberto/exposto ao público.',
  },

  // ===================== CÓDIGO PENAL — FAMÍLIA, PAZ PÚBLICA, FÉ PÚBLICA & ADMINISTRAÇÃO =====================
  {
    code: 'CP', codeFull: 'Código Penal', num: '244',
    title: 'Abandono Material',
    aliases: ['abandono material'],
    penalty: '1 a 4 anos + multa',
    summary: 'Deixar de prover sustento (sem motivo justo) para filho menor de 18, cônjuge ou ascendente inválido/idoso.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '286',
    title: 'Incitação ao Crime',
    aliases: ['incitacao ao crime'],
    penalty: '3 a 6 meses ou multa',
    summary: 'Incentivar publicamente outras pessoas a cometerem um crime.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '287',
    title: 'Apologia de Crime ou Criminoso',
    aliases: ['apologia ao crime', 'apologia'],
    penalty: '3 a 6 meses ou multa',
    summary: 'Fazer publicamente elogio/defesa de um crime ou de quem o cometeu.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '288',
    title: 'Associação Criminosa',
    aliases: ['associacao criminosa', 'formacao de quadrilha', 'quadrilha'],
    penalty: '1 a 3 anos (aumenta até metade se armada ou com menores)',
    summary: 'União estável de **3 ou mais pessoas** com o objetivo de cometer crimes (antigamente chamada de "formação de quadrilha").',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '289',
    title: 'Moeda Falsa',
    aliases: ['moeda falsa', 'dinheiro falso', 'nota falsa'],
    penalty: '3 a 12 anos + multa',
    summary: 'Fabricar, alterar ou colocar em circulação cédulas/moedas falsas sabendo que são falsas.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '297',
    title: 'Falsificação de Documento Público',
    aliases: ['falsificacao de documento publico', 'documento falso'],
    penalty: '2 a 6 anos + multa',
    summary: 'Falsificar ou alterar RG, CPF, CNH, passaporte, certidão, diploma oficial ou qualquer documento público.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '298',
    title: 'Falsificação de Documento Particular',
    aliases: ['falsificacao de documento particular'],
    penalty: '1 a 5 anos + multa',
    summary: 'Falsificar ou alterar contrato privado, recibo, boleto, atestado particular ou cheque.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '299',
    title: 'Falsidade Ideológica',
    aliases: ['falsidade ideologica'],
    penalty: '1 a 5 anos (público) · 1 a 3 anos (particular) + multa',
    summary: 'O documento é verdadeiro, mas o **conteúdo escrito nele é mentira** (ex.: omitir informação ou declarar fato falso para conseguir vantagem).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '304',
    title: 'Uso de Documento Falso',
    aliases: ['uso de documento falso'],
    penalty: 'Mesma pena da falsificação (1–5 ou 2–6 anos)',
    summary: 'Usar qualquer documento sabendo que é falso ou adulterado (ex.: mostrar CNH ou atestado médico falso).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '307',
    title: 'Falsa Identidade',
    aliases: ['falsa identidade', 'perfil falso crime'],
    penalty: '3 meses a 1 ano ou multa',
    summary: 'Se passar por outra pessoa (ou inventar identidade) para conseguir vantagem ou causar prejuízo a alguém.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '312',
    title: 'Peculato',
    aliases: ['peculato'],
    penalty: '2 a 12 anos + multa',
    summary: 'Funcionário público desviar ou se apropriar de **dinheiro ou bem público** ao qual tem acesso por causa do cargo.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '316',
    title: 'Concussão',
    aliases: ['concussao'],
    penalty: '2 a 12 anos + multa',
    summary: 'Funcionário público **EXIGIR** dinheiro/vantagem indevida usando o cargo (diferente da corrupção passiva, onde ele *pede/aceita*).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '317',
    title: 'Corrupção Passiva',
    aliases: ['corrupcao passiva', 'propina servidor'],
    penalty: '2 a 12 anos + multa',
    summary: 'Funcionário público **solicitar, receber ou aceitar promessa** de propina/vantagem indevida por causa da função.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '319',
    title: 'Prevaricação',
    aliases: ['prevaricacao'],
    penalty: '3 meses a 1 ano + multa',
    summary: 'Servidor público atrasar, deixar de fazer ou fazer contra a lei um ato de ofício só para satisfazer **interesse ou sentimento pessoal**.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '329',
    title: 'Resistência',
    aliases: ['resistencia a prisao'],
    penalty: '2 meses a 2 anos (1–3 se impedir o ato)',
    summary: 'Opor-se à execução de ato legal (como prisão ou ordem judicial) usando **violência ou ameaça** contra o servidor público.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '330',
    title: 'Desobediência',
    aliases: ['desobediencia'],
    penalty: '15 dias a 6 meses + multa',
    summary: 'Descumprir ordem **legal** emitida por funcionário público no exercício da função.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '331',
    title: 'Desacato',
    aliases: ['desacato', 'desacato a autoridade'],
    penalty: '6 meses a 2 anos ou multa',
    summary: 'Desrespeitar, humilhar ou ofender funcionário público **no exercício da função** ou por causa dela (ex.: xingar policial durante abordagem). *(Criticar educadamente ou gravar abordagem em local público não é desacato!)*',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '333',
    title: 'Corrupção Ativa',
    aliases: ['corrupcao ativa', 'oferecer propina', 'suborno'],
    penalty: '2 a 12 anos + multa',
    summary: 'Qualquer cidadão **oferecer ou prometer propina/vantagem** a funcionário público para ele fazer, atrasar ou ignorar um ato (ex.: tentar subornar agente de trânsito!).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '334',
    title: 'Descaminho e Contrabando (334-A)',
    aliases: ['descaminho', 'contrabando'],
    penalty: 'Descaminho: 1–4 anos · Contrabando (334-A): 2–5 anos',
    summary: '**Descaminho:** entrar com mercadoria permitida sem pagar imposto. **Contrabando (Art. 334-A):** importar/exportar mercadoria **proibida** (ex.: cigarro proibido, produto ilícito).',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '339',
    title: 'Denunciação Caluniosa',
    aliases: ['denunciacao caluniosa', 'falsa acusacao policia'],
    penalty: '2 a 8 anos + multa',
    summary: 'Acusar alguém **sabendo que é inocente** e fazer abrir investigação policial, processo judicial ou administrativo contra essa pessoa!',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '340',
    title: 'Comunicação Falsa de Crime',
    aliases: ['comunicacao falsa de crime', 'falso bo', 'trote policia'],
    penalty: '1 a 6 meses ou multa',
    summary: 'Inventar para a polícia que aconteceu um crime (falso B.O. ou trote grave) sabendo que ele nunca existiu.',
  },
  {
    code: 'CP', codeFull: 'Código Penal', num: '342',
    title: 'Falso Testemunho',
    aliases: ['falso testemunho', 'mentir em julgamento'],
    penalty: '2 a 4 anos + multa',
    summary: 'Testemunha, perito ou tradutor **mentir, negar ou esconder a verdade** em processo judicial, inquérito ou CPI.',
  },

  // ===================== LEIS ESPECIAIS MUITO BUSCADAS POR NÚMERO =====================
  {
    code: 'Lei de Drogas', codeFull: 'Lei de Drogas (11.343/2006)', num: '28',
    title: 'Porte/Posse de Drogas para Uso Pessoal',
    aliases: ['porte para uso', 'artigo 28 drogas'],
    penalty: 'Medidas educativas (advertência, prestação de serviços ou curso — sem prisão)',
    summary: 'Adquirir, guardar ou portar droga para **uso pessoal** não gera prisão — gera medidas educativas. *(Em 2024 o STF fixou critérios de descriminalização administrativa para pequenas quantidades de maconha, mantendo proibição e sanções educativas.)*',
  },
  {
    code: 'Lei de Drogas', codeFull: 'Lei de Drogas (11.343/2006)', num: '33',
    title: 'Tráfico de Drogas',
    aliases: ['trafico', 'trafico de drogas', 'artigo 33'],
    penalty: '5 a 15 anos + multa (equiparado a hediondo!)',
    summary: 'Vender, produzir, importar, transportar, guardar ou fornecer droga ilícita sem autorização. **§4º (Tráfico privilegiado):** réu primário com bons antecedentes fora de facção pode ter pena reduzida de 1/6 a 2/3!',
  },
  {
    code: 'Lei de Drogas', codeFull: 'Lei de Drogas (11.343/2006)', num: '35',
    title: 'Associação para o Tráfico',
    aliases: ['associacao para o trafico'],
    penalty: '3 a 10 anos + multa',
    summary: 'Associação estável de **2 ou mais pessoas** para praticar tráfico de drogas.',
  },
  {
    code: 'Maria da Penha', codeFull: 'Lei Maria da Penha (11.340/2006)', num: '24-A',
    title: 'Descumprimento de Medida Protetiva',
    aliases: ['descumprir medida protetiva', 'artigo 24-a'],
    penalty: '2 a 5 anos de reclusão + multa (sem fiança na delegacia!)',
    summary: 'Desrespeitar qualquer ordem judicial de medida protetiva (como se aproximar ou mandar mensagem à vítima). É **crime** e permite prisão em flagrante!',
  },
  {
    code: 'Desarmamento', codeFull: 'Estatuto do Desarmamento (10.826/2003)', num: '12',
    title: 'Posse Irregular de Arma de Fogo (Uso Permitido)',
    aliases: ['posse irregular de arma'],
    penalty: '1 a 3 anos + multa',
    summary: 'Ter arma de uso permitido **dentro de casa ou trabalho** sem registro ou com registro irregular.',
  },
  {
    code: 'Desarmamento', codeFull: 'Estatuto do Desarmamento (10.826/2003)', num: '14',
    title: 'Porte Ilegal de Arma de Fogo (Uso Permitido)',
    aliases: ['porte ilegal de arma', 'artigo 14 arma'],
    penalty: '2 a 4 anos + multa',
    summary: 'Andar com arma de uso permitido **na rua/fora de casa** sem autorização de porte.',
  },
  {
    code: 'Desarmamento', codeFull: 'Estatuto do Desarmamento (10.826/2003)', num: '16',
    title: 'Posse ou Porte de Arma de Uso Restrito',
    aliases: ['arma de uso restrito', 'numeracao raspada'],
    penalty: '3 a 6 anos + multa (hediondo se de uso proibido!)',
    summary: 'Possuir ou portar arma/munição de uso restrito ou **com numeração raspada/adulterada**.',
  },
  {
    code: 'Crimes Ambientais', codeFull: 'Lei de Crimes Ambientais (9.605/1998)', num: '32',
    title: 'Maus-Tratos a Animais',
    aliases: ['maus tratos a animais', 'artigo 32 animais'],
    penalty: '3 meses–1 ano · Cães e gatos (§1º-A): 2 a 5 anos + multa + proibição de guarda!',
    summary: 'Praticar abuso, maus-tratos, ferir ou mutilar animais. Para **cães e gatos**, a pena sobe para **2 a 5 anos de reclusão** (Lei Sansão).',
  },
  {
    code: 'Racismo', codeFull: 'Lei do Racismo (7.716/1989 + Lei 14.532/2023)', num: '2-A',
    title: 'Injúria Racial',
    aliases: ['injuria racial', 'racismo artigo 2-a'],
    penalty: '2 a 5 anos de reclusão — inafiançável e imprescritível!',
    summary: 'Ofender a dignidade de alguém usando elementos de **raça, cor, etnia ou procedência nacional**. Desde 2023 é crime de racismo: **não prescreve e não admite fiança**!',
  },
  {
    code: 'CTB', codeFull: 'Código de Trânsito (Lei 9.503/1997)', num: '306',
    title: 'Embriaguez ao Volante (Crime de Trânsito)',
    aliases: ['embriaguez ao volante', 'artigo 306', 'dirigir bebado crime'],
    penalty: '6 meses a 3 anos de detenção + multa + suspensão/proibição de dirigir',
    summary: 'Conduzir veículo com capacidade psicomotora alterada por álcool ou outra substância psicoativa (BAFÔMETRO ≥ 0,34 mg/L ou sinais claros). É **crime**, além da multa administrativa do Art. 165!',
  },
  {
    code: 'CTB', codeFull: 'Código de Trânsito (Lei 9.503/1997)', num: '302',
    title: 'Homicídio Culposo na Direção de Veículo',
    aliases: ['homicidio no transito', 'artigo 302'],
    penalty: '2 a 4 anos (embriagado §3º: 5 a 8 anos de reclusão!)',
    summary: 'Causar morte no trânsito sem intenção (imprudência/negligência). Se o motorista estiver **embriagado ou drogado**, a pena sobe para **5 a 8 anos**!',
  },
  {
    code: 'CTB', codeFull: 'Código de Trânsito (Lei 9.503/1997)', num: '305',
    title: 'Fugir do Local do Acidente',
    aliases: ['fugir do local do acidente'],
    penalty: '6 meses a 1 ano ou multa',
    summary: 'Afastar-se do local do acidente para fugir da responsabilidade penal ou civil.',
  },
  {
    code: 'Contravenções', codeFull: 'Lei das Contravenções Penais (Decreto-Lei 3.688/1941)', num: '21',
    title: 'Vias de Fato (Briga / Empurrão sem Lesão)',
    aliases: ['vias de fato'],
    penalty: '15 dias a 3 meses de prisão simples ou multa',
    summary: 'Agredir alguém fisicamente (empurrão, tapa leve) **sem deixar lesão corporal comprovada** (se deixar lesão, vira Art. 129 do CP).',
  },
  {
    code: 'Contravenções', codeFull: 'Lei das Contravenções Penais', num: '42',
    title: 'Perturbação do Trabalho ou Sossego Alheios (Som Alto)',
    aliases: ['perturbacao do sossego', 'som alto', 'artigo 42'],
    penalty: '15 dias a 3 meses de prisão simples ou multa',
    summary: 'Incomodar vizinhos com **gritaria, som alto, instrumentos barulhentos ou abuso de buzina/animal** — **vale a qualquer hora do dia**, não existe essa de "pode fazer barulho até às 22h"!',
  },
  {
    code: 'CDC', codeFull: 'Código de Defesa do Consumidor (Lei 8.078/1990)', num: '49',
    title: 'Direito de Arrependimento (7 Dias — Compras Online)',
    aliases: ['direito de arrependimento', '7 dias devolucao', 'artigo 49 cdc'],
    penalty: 'Devolução integral do valor pago + frete!',
    summary: 'Compras feitas **fora da loja física** (internet, telefone, catálogo) podem ser devolvidas em até **7 dias** a partir da entrega/assinatura, **sem precisar dar motivo**, com reembolso total!',
  },
  {
    code: 'CDC', codeFull: 'Código de Defesa do Consumidor', num: '42',
    title: 'Cobrança Indevida (Devolução em Dobro)',
    aliases: ['cobranca indevida', 'devolucao em dobro'],
    penalty: 'Restituição em DOBRO + correção e juros',
    summary: 'Quem pagou valor cobrado indevidamente tem direito de receber **o dobro do que pagou a mais** (exceto erro justificável). E o consumidor não pode ser exposto ao ridículo na cobrança!',
  },
  {
    code: 'CDC', codeFull: 'Código de Defesa do Consumidor', num: '18',
    title: 'Vício / Defeito do Produto (Prazo de 30 Dias)',
    aliases: ['defeito produto 30 dias', 'artigo 18 cdc'],
    penalty: 'Troca, reembolso ou abatimento após 30 dias',
    summary: 'Produto com defeito: a loja/fabricante tem **30 dias** para consertar. Se não resolver, o consumidor escolhe: **produto novo, dinheiro de volta ou desconto**.',
  },
  {
    code: 'CLT', codeFull: 'CLT (Decreto-Lei 5.452/1943)', num: '482',
    title: 'Demissão por Justa Causa',
    aliases: ['justa causa clt', 'artigo 482'],
    penalty: 'Perde multa 40% FGTS, aviso prévio e seguro-desemprego',
    summary: 'Lista os motivos graves que autorizam justa causa: roubo/fraude (*improbidade*), indisciplina, abandono de emprego (~30 dias sem avisar), embriaguez em serviço, agressão/ofensa grave, violação de segredo da empresa, etc.',
  },
  {
    code: 'CLT', codeFull: 'CLT (Decreto-Lei 5.452/1943)', num: '483',
    title: 'Rescisão Indireta ("Justa Causa no Patrão")',
    aliases: ['rescisao indireta', 'artigo 483'],
    penalty: 'Mesmas verbas da demissão sem justa causa + multa 40% FGTS!',
    summary: 'Quando a **empresa comete falta grave** (não paga salário/FGTS, assédio, rigor excessivo, exigir serviço perigoso/proibido), o trabalhador pode pedir encerramento recebendo **todos os direitos**.',
  },
  {
    code: 'CLT', codeFull: 'CLT', num: '477',
    title: 'Prazo de Pagamento da Rescisão (10 Dias)',
    aliases: ['prazo rescisao', 'artigo 477'],
    penalty: 'Multa de 1 salário inteiro para o trabalhador se atrasar!',
    summary: 'Após o término do contrato de trabalho, a empresa tem até **10 dias corridos** para pagar todas as verbas rescisórias e entregar os documentos.',
  },
  {
    code: 'CC', codeFull: 'Código Civil (Lei 10.406/2002)', num: '186',
    title: 'Ato Ilícito e Dano Moral/Material (com Art. 927)',
    aliases: ['artigo 186 codigo civil', 'artigo 927', 'ato ilicito'],
    penalty: 'Obrigação de indenizar o prejuízo',
    summary: 'Quem, por ação/omissão voluntária, negligência ou imprudência, violar direito e causar **dano (material ou exclusivamente moral)** a outra pessoa comete ato ilícito — e pelo **Art. 927** é obrigado a indenizar!',
  },
  {
    code: 'CC', codeFull: 'Código Civil', num: '1829',
    title: 'Ordem da Herança (Sucessão Legítima)',
    aliases: ['ordem da heranca', 'artigo 1829'],
    penalty: 'Regra de divisão de bens',
    summary: 'Ordem em que a herança é dividida: **1º** descendentes (filhos/netos) com cônjuge · **2º** ascendentes (pais/avós) com cônjuge · **3º** cônjuge sozinho · **4º** colaterais (irmãos, sobrinhos, tios, primos).',
  },
  {
    code: 'CF/88', codeFull: 'Constituição Federal de 1988', num: '5',
    title: 'Direitos e Deveres Individuais e Coletivos',
    aliases: ['artigo 5 constituicao', 'art 5 cf', 'todos sao iguais perante a lei'],
    penalty: 'Cláusula pétrea (não pode ser abolida!)',
    summary: 'O artigo mais importante do Brasil! Garante: igualdade, vida, liberdade de expressão (sem anonimato), religião, inviolabilidade da casa, sigilo de dados, propriedade, presunção de inocência, direito ao silêncio, habeas corpus, mandado de segurança e **proíbe tortura, racismo, pena de morte e prisão perpétua**.',
  },
  {
    code: 'CF/88', codeFull: 'Constituição Federal de 1988', num: '37',
    title: 'Princípios da Administração Pública (LIMPE)',
    aliases: ['limpe', 'artigo 37 constituicao'],
    penalty: 'Regra obrigatória de todo órgão público',
    summary: 'Todo governo e servidor deve seguir **LIMPE**: **L**egalidade · **I**mpessoalidade · **M**oralidade · **P**ublicidade · **E**ficiência! Também exige **concurso público** para cargos efetivos.',
  },
  {
    code: 'CPP', codeFull: 'Código de Processo Penal', num: '302',
    title: 'Hipóteses de Prisão em Flagrante',
    aliases: ['artigo 302 cpp', 'flagrante delito'],
    penalty: 'Prisão imediata + audiência de custódia em até 24h',
    summary: 'Está em flagrante quem: está cometendo o crime, acabou de cometê-lo, é perseguido logo após em situação suspeita, ou é encontrado logo depois com armas/objetos que façam presumir autoria.',
  },
  {
    code: 'LGPD', codeFull: 'Lei Geral de Proteção de Dados (13.709/2018)', num: '18',
    title: 'Direitos do Titular dos Dados Pessoais',
    aliases: ['artigo 18 lgpd', 'excluir meus dados'],
    penalty: 'Direito garantido + multa à empresa que violar',
    summary: 'Você pode exigir de qualquer empresa: confirmação de uso dos dados, acesso, correção, anonimização/exclusão de dados desnecessários, portabilidade e cancelamento do consentimento.',
  },
  {
    code: 'EUA', codeFull: 'Constituição dos EUA (Bill of Rights)', num: '1',
    title: '1ª Emenda dos Estados Unidos',
    aliases: ['primeira emenda eua', 'first amendment'],
    penalty: 'Garantia constitucional dos EUA',
    summary: 'Protege de forma muito ampla a **liberdade de expressão, imprensa, religião, reunião pacífica e petição ao governo** nos Estados Unidos.',
  },
  {
    code: 'EUA', codeFull: 'Constituição dos EUA (Bill of Rights)', num: '2',
    title: '2ª Emenda dos Estados Unidos',
    aliases: ['segunda emenda eua', 'second amendment'],
    penalty: 'Garantia constitucional dos EUA',
    summary: 'Reconhece o direito dos cidadãos americanos de **possuir e portar armas**, com regras específicas definidas por cada estado.',
  },
  {
    code: 'Japão', codeFull: 'Constituição do Japão (1947)', num: '9',
    title: 'Artigo 9º — Cláusula Pacifista do Japão',
    aliases: ['artigo 9 japao'],
    penalty: 'Regra constitucional do Japão',
    summary: 'O Japão renuncia formalmente à guerra como direito soberano e ao uso da força para resolver disputas internacionais.',
  },
];

function normLegal(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function formatEntry(e) {
  return (
    `**Art. ${e.num} — ${e.title}** (${e.codeFull})\n\n` +
    `${e.summary}\n\n` +
    `- **Pena / Consequência:** ${e.penalty}\n\n` +
    `*Aviso educativo: o texto oficial pode sofrer alterações legislativas — em caso real, consulte advogado ou Defensoria Pública.*`
  );
}

/**
 * Converte a tabela de artigos numerados em entradas pesquisáveis para KALI_ARTICLES / SQLite!
 */
export const LEGAL_NUMBERED_AS_ARTICLES = LEGAL_ARTICLES_TABLE.map((e) => ({
  id: `art-${normLegal(e.code).replace(/[^a-z0-9]+/g, '')}-${normLegal(e.num).replace(/[^a-z0-9-]+/g, '')}`,
  category: e.code === 'EUA' || e.code === 'Japão' ? 'Leis do Mundo (Artigo)' : `Lei ${e.code} (Artigo)`,
  title: `Art. ${e.num} (${e.code}) — ${e.title}`,
  keywords: [
    `artigo ${normLegal(e.num)}`,
    `art ${normLegal(e.num)}`,
    `artigo ${normLegal(e.num)} ${normLegal(e.code)}`,
    `art ${normLegal(e.num)} ${normLegal(e.code)}`,
    ...e.aliases.map(normLegal),
  ],
  summary: formatEntry(e),
  followUps: ['Artigo 157 (Roubo e Latrocínio)', 'Artigo 171 (Estelionato)', 'Artigo 155 (Furto)', 'Artigo 5 (Constituição)'],
}));

// Códigos numéricos muito famosos que podem ser digitados sozinhos (ex.: "157", "171", "155", "121", "33")
const FAMOUS_BARE_NUMBERS = new Set([
  '121', '129', '138', '139', '140', '147', '155', '157', '158', '159',
  '168', '171', '180', '213', '288', '299', '302', '306', '312', '316',
  '317', '331', '333', '339', '340', '342', '482', '483', '33',
]);

/**
 * Busca RÁPIDA e precisa por número de artigo ("artigo 171", "art. 157", "157", "art 49 cdc", "artigo 24-a")
 * ou nome de crime/instituto ("latrocínio", "estelionato", "peculato", "calúnia", "perturbação do sossego"...).
 */
export function lookupLegalArticle(rawText) {
  const norm = normLegal(rawText);
  if (!norm) return null;

  // 1. Comparação direta "157 vs 155" / "diferença entre 155 e 157"
  if (/(?:diferenca|vs|ou)\s*/.test(norm)) {
    const nums = [...norm.matchAll(/\b(\d{1,4}(?:-[a-z])?)\b/g)].map((m) => m[1]);
    if (nums.length >= 2) {
      const a = LEGAL_ARTICLES_TABLE.find((e) => normLegal(e.num) === nums[0]);
      const b = LEGAL_ARTICLES_TABLE.find((e) => normLegal(e.num) === nums[1]);
      if (a && b && a !== b) {
        return {
          title: `Art. ${a.num} (${a.title}) vs Art. ${b.num} (${b.title})`,
          reply:
            `**Comparação rápida:**\n\n` +
            `1. **Art. ${a.num} (${a.code}) — ${a.title}:** ${a.summary}\n   - *Pena:* ${a.penalty}\n\n` +
            `2. **Art. ${b.num} (${b.code}) — ${b.title}:** ${b.summary}\n   - *Pena:* ${b.penalty}`,
          followUps: [`Artigo ${a.num}`, `Artigo ${b.num}`, 'Código Penal brasileiro'],
        };
      }
    }
  }

  // 2. Número de artigo explícito: "artigo 171", "art. 157", "art 482 clt", "art 49 cdc", "art 306 ctb"
  const artMatch = norm.match(/\b(?:artigo|art\.?|paragrafo)\s*(\d{1,4}(?:-[a-z])?)\b/);
  if (artMatch) {
    const num = artMatch[1];
    const hasCodeHint = (code) => {
      const c = normLegal(code);
      if (c === 'cf/88') return /\b(cf|constituic|88|federal)\b/.test(norm);
      if (c === 'cc') return /\b(cc|codigo civil|civil)\b/.test(norm);
      if (c === 'cp') return /\b(cp|codigo penal|penal)\b/.test(norm);
      if (c === 'cdc') return /\b(cdc|consumidor)\b/.test(norm);
      if (c === 'clt') return /\b(clt|trabalho|trabalhista)\b/.test(norm);
      if (c === 'ctb') return /\b(ctb|transito|cnh)\b/.test(norm);
      if (c === 'cpp') return /\b(cpp|processo penal|flagrante)\b/.test(norm);
      if (c === 'lgpd') return /\b(lgpd|dados)\b/.test(norm);
      if (c === 'contravencoes') return /\b(contravenc|sossego|vias de fato)\b/.test(norm);
      if (c === 'lei de drogas') return /\b(droga|trafico|maconha|11343)\b/.test(norm);
      if (c === 'maria da penha') return /\b(maria da penha|protetiva|11340)\b/.test(norm);
      if (c === 'desarmamento') return /\b(desarmamento|arma|10826)\b/.test(norm);
      if (c === 'crimes ambientais') return /\b(ambiental|animais|maus tratos)\b/.test(norm);
      if (c === 'racismo') return /\b(racismo|injuria racial)\b/.test(norm);
      if (c === 'eua') return /\b(eua|estados unidos|americano|emenda)\b/.test(norm);
      if (c === 'japao') return /\b(japao)\b/.test(norm);
      return false;
    };
    const matches = LEGAL_ARTICLES_TABLE.filter((e) => normLegal(e.num) === num);
    if (matches.length > 0) {
      const picked = matches.find((e) => hasCodeHint(e.code)) || matches[0];
      return {
        title: `Art. ${picked.num} (${picked.code}) — ${picked.title}`,
        reply: formatEntry(picked),
        followUps: ['Artigo 157 (Roubo e Latrocínio)', 'Artigo 171 (Estelionato)', 'Artigo 155 (Furto)', 'Artigo 5 (Constituição)'],
      };
    }
  }

  // 3. Número famoso digitado sozinho ou "o que é 157" / "o que significa 171"
  const bareMatch = norm.match(/^(?:o\s+que\s+(?:e|eh|significa)\s+(?:o\s+)?)?(\d{2,3})[?.! ]*$/);
  if (bareMatch && FAMOUS_BARE_NUMBERS.has(bareMatch[1])) {
    const picked = LEGAL_ARTICLES_TABLE.find((e) => normLegal(e.num) === bareMatch[1]);
    if (picked) {
      return {
        title: `Art. ${picked.num} (${picked.code}) — ${picked.title}`,
        reply: formatEntry(picked),
        followUps: ['Diferença entre 155 e 157', 'Artigo 171 (Estelionato)', 'Código Penal brasileiro'],
      };
    }
  }

  // 4. Nome exato de crime/instituto popular (ex.: "latrocínio", "peculato", "concussão", "stalking", "perturbação do sossego")
  let best = null;
  let bestLen = 0;
  for (const e of LEGAL_ARTICLES_TABLE) {
    for (const alias of e.aliases) {
      const aNorm = normLegal(alias);
      if (aNorm.length < 4) continue;
      const rx = new RegExp(`(^|[^a-z0-9])${aNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`);
      if (rx.test(norm) && aNorm.length > bestLen) {
        best = e;
        bestLen = aNorm.length;
      }
    }
  }
  if (best && bestLen >= 5) {
    return {
      title: `Art. ${best.num} (${best.code}) — ${best.title}`,
      reply: formatEntry(best),
      followUps: ['Diferença entre 155 e 157', 'Artigo 171 (Estelionato)', 'Artigo 121 (Homicídio)', 'Artigo 5 (Constituição)'],
    };
  }

  return null;
}
