// Mega coletor offline da Wikipédia PT-BR para kali-chat-100m.db
// Combina os artigos já salvos em api/_kaliWikiSeed.js + buscas amplas por temas reais
// (comidas, receitas, frutas, esportes, lutas, treinos, anatomia, saúde, ciência, espaço,
// países, cidades, história, animais, plantas, tecnologia, música, filmes, games, direito...)
// Limpa e simplifica cada resumo (remove [1], IPA, traduções estrangeiras, jargões).
// Uso: node scripts/expand_wiki_mega.mjs

import fs from 'node:fs';
import path from 'node:path';
import { cleanRawEncyclopediaText, simplifyJargonPt } from '../api/_textSimplifier.js';

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function slug(s) {
  return norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function categoryOf(label, title, extract) {
  const t = norm(`${label} ${title} ${extract.slice(0, 140)}`);
  if (/culinar|prato|comida|receit|doce|sobremesa|fruta|legume|verdura|tempero|bebida|pao|bolo|massa|queijo|carne|sopa|cozinha|cafe|cha|suco|chocolate/.test(t)) return 'Comida & Gastronomia';
  if (/esport|futebol|basquet|volei|luta|arte marcial|natac|corrida|atletism|olimp|ginast|ciclism|tenis|skate|surf|treino|muscul|exercicio|anatom|campeonat|clube/.test(t)) return 'Esporte & Corpo';
  if (/saude|doenca|vitamin|mineral|orgao|medicin|sintom|vacin|nutric|psicol|terapi|cerebro|corac|sangue|osso|medicament|sindrom/.test(t)) return 'Saúde & Corpo Humano';
  if (/planeta|estrela|galax|espac|astron|nasa|fisic|quimic|element|biolog|celula|genet|dna|matemat|teorem|equac|energia|eletric/.test(t)) return 'Ciência & Espaço';
  if (/animal|mamif|ave|reptil|peixe|inset|dinossaur|especie|flor|arvore|planta|bioma|florest|ecolog|fruta/.test(t)) return 'Natureza & Animais';
  if (/pais|capital|estado|cidade|municipio|rio |montanh|ocean|continente|deserto|ilha|monument|maravilha/.test(t)) return 'Geografia & Mundo';
  if (/guerra|imperio|revoluc|seculo|civilizac|dinasti|colonial|independenc|histor|president|rei |rainha/.test(t)) return 'História';
  if (/comput|programac|software|internet|tecnolog|celular|console|videogam|jogo|robot|inteligencia artificial|cripto|app|rede social/.test(t)) return 'Tecnologia & Games';
  if (/music|instrument|banda|cantor|rock|samba|rap|jazz|filme|cinema|serie|anime|manga|livro|escritor|pintor|arte|teatro|mitolog/.test(t)) return 'Cultura, Arte & Mídia';
  if (/econom|financ|direit|lei |constituic|impost|banco|moeda|filosof|sociolog|profiss|educac|universid/.test(t)) return 'Sociedade & Estudo';
  if (/carro|automov|moto|aviao|trem|navio|ferrament|construc|arquitet|engenh/.test(t)) return 'Invenções & Máquinas';
  return 'Conhecimento Geral';
}

function buildKeywords(title, requested) {
  const kws = new Set();
  const cleanTitle = String(title || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
  const tNorm = norm(cleanTitle);
  const fullNorm = norm(title);
  if (tNorm.length >= 2) kws.add(tNorm);
  if (fullNorm.length >= 2 && fullNorm !== tNorm) kws.add(fullNorm);
  if (requested) {
    const rNorm = norm(String(requested).replace(/\s*\([^)]*\)\s*/g, '').trim());
    if (rNorm.length >= 2) kws.add(rNorm);
  }
  return Array.from(kws);
}

function cleanSummary(extract) {
  let text = simplifyJargonPt(cleanRawEncyclopediaText(extract));
  if (!text) return '';
  // Mantém até ~420 caracteres cortando sempre no fim de uma frase limpa
  if (text.length > 420) {
    const cut = text.slice(0, 420);
    const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.'));
    if (lastDot > 140) {
      text = cut.slice(0, lastDot + 1).trim();
    } else {
      const lastSpace = cut.lastIndexOf(' ');
      text = `${cut.slice(0, lastSpace > 120 ? lastSpace : 420).trim().replace(/[,;:\s]+$/, '')}…`;
    }
  }
  return text;
}

const HEADERS = {
  'User-Agent': 'ForjaKaliChatMegaBuilder/2.0 (https://pt.wikipedia.org; offline-study-knowledge)',
};

async function fetchSearchPack(query, limit = 20) {
  const url =
    `https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}` +
    `&gsrnamespace=0&gsrlimit=${limit}&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=${limit}&redirects=1&format=json&origin=*`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const resp = await fetch(url, { headers: HEADERS, signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return [];
    const data = await resp.json();
    const pages = Object.values(data?.query?.pages || {});
    const out = [];
    for (const p of pages) {
      if (!p || p.missing !== undefined || typeof p.extract !== 'string') continue;
      const finalTitle = String(p.title || '').trim();
      if (!finalTitle || /^(Lista de|Anexo:|Categoria:|Predefinição:)/i.test(finalTitle)) continue;
      if (/desambigua[çc][aã]o|pode referir-se/i.test(p.extract.slice(0, 140))) continue;
      const short = cleanSummary(p.extract);
      if (short.length < 55) continue;
      const pageUrl = p.fullurl || `https://pt.wikipedia.org/wiki/${encodeURIComponent(finalTitle.replace(/\s+/g, '_'))}`;
      out.push({
        id: `wiki-${slug(finalTitle)}`,
        category: categoryOf(query, finalTitle, short),
        title: finalTitle,
        keywords: buildKeywords(finalTitle, ''),
        summary: `**${finalTitle}**\n\n${short}\n\n*Fonte: Wikipédia em português.*`,
        url: pageUrl,
      });
    }
    return out;
  } catch {
    return [];
  }
}

// Mais de 140 buscas ricas e super diversas para cobrir "TUDO MESMO"!
const SEARCH_QUERIES = [
  // Comidas, receitas, culinárias, frutas, temperos, bebidas (peso pesado!)
  'culinária brasileira prato típico',
  'sobremesa brasileira doce tradicional',
  'comida mineira baiana nordestina',
  'culinária italiana massas pizza',
  'culinária japonesa sushi lamen',
  'culinária mexicana taco burrito',
  'culinária francesa prato tradicional',
  'culinária árabe portuguesa chinesa',
  'fruta tropical brasileira',
  'legume verdura hortaliça',
  'tempero especiaria erva culinária',
  'tipo de pão bolo torta',
  'tipo de queijo laticínio',
  'corte de carne bovina suína frango',
  'bebida típica coquetel suco café chá',
  'cereal grão leguminosa feijão arroz',
  'molho culinário condimento',
  'chocolate cacau confeitaria',
  'técnica culinária cozimento fermentação',

  // Esportes, modalidades, exercícios, lutas, clubes, campeonatos
  'esporte olímpico modalidade',
  'arte marcial luta combate',
  'exercício musculação treino físico',
  'músculo corpo humano anatomia',
  'campeonato futebol copa libertadores',
  'clube de futebol brasileiro',
  'clube de futebol europeu',
  'jogador de futebol brasileiro lendário',
  'atleta olímpico brasileiro medalhista',
  'basquete nba jogador famoso',
  'tênis grande slam tenista',
  'esporte radical skate surf escalada',
  'automobilismo fórmula 1 piloto',
  'corrida maratona atletismo salto',
  'natação ciclismo triatlo',
  'vôlei handebol futsal beach tennis',
  'xadrez estratégia jogo de tabuleiro',

  // Saúde, medicina, nutrição, corpo humano, psicologia
  'vitamina mineral nutriente essencial',
  'doença comum infecção vírus bactéria',
  'órgão do corpo humano sistema',
  'transtorno mental ansiedade depressão',
  'psicologia comportamento humano emoção',
  'vacina antibiótico medicamento',
  'primeiros socorros emergência médica',
  'sono metabolismo hormônio humano',
  'dentista odontologia saúde bucal',
  'alergia inflamação sistema imunológico',

  // Ciências, astronomia, física, química, matemática
  'planeta lua estrela sistema solar',
  'galáxia nebulosa buraco negro universo',
  'missão espacial telescópio nasa',
  'elemento químico tabela periódica',
  'reação química composto molécula',
  'física clássica relatividade quântica',
  'matemática teorema geometria álgebra',
  'célula genética dna evolução biologia',
  'fenômeno climático tempestade tornado',
  'energia renovável solar eólica nuclear',
  'eletricidade magnetismo ondas luz',
  'invenção científica descoberta história',
  'cientista prêmio nobel famoso',

  // Animais, plantas, flores, ecossistemas
  'animal mamífero selvagem',
  'animal brasileiro cerrado pantanal amazônia',
  'ave pássaro brasileiro',
  'réptil cobra jacaré tartaruga',
  'peixe tubarão baleia golfinho oceano',
  'inseto abelha borboleta formiga',
  'dinossauro pré-histórico fóssil',
  'raça de cachorro popular',
  'raça de gato doméstico',
  'árvore brasileira flora',
  'flor ornamental medicinal',
  'bioma ecossistema floresta deserto',

  // Geografia, países, capitais, cidades, turismo
  'país da américa do sul norte',
  'país da europa capital cultura',
  'país da ásia oriente médio',
  'país da áfrica oceania',
  'estado do brasil região capital',
  'cidade turística brasileira praia serra',
  'capital europeia ponto turístico',
  'monumento famoso maravilha do mundo',
  'rio famoso lago cachoeira',
  'montanha cordilheira vulcão ilha',
  'oceano mar estreito canal',

  // História do Brasil & Mundial
  'história do brasil colônia império república',
  'presidente do brasil história',
  'império antigo roma grécia egito',
  'primeira segunda guerra mundial batalha',
  'revolução industrial francesa russa',
  'idade média feudalismo renascimento',
  'guerra fria século xx acontecimento',
  'civilização antiga maia inca asteca',
  'descobrimento navegação era moderna',

  // Tecnologia, programação, games, internet, invenções
  'linguagem de programação ciência da computação',
  'inteligência artificial aprendizado de máquina',
  'hardware computador processador memória',
  'segurança da informação criptografia hacker',
  'sistema operacional linux windows android',
  'console de videogame nintendo playstation xbox',
  'jogo eletrônico franquia famosa',
  'rede social aplicativo empresa tecnologia',
  'internet protocolo web navegador',
  'robótica automação impressão 3d',
  'carro elétrico avião foguete satélite',
  'marca de automóvel famosa carro',
  'ferramenta máquina mecânica',

  // Cultura, música, filmes, séries, animes, livros, mitologia
  'instrumento musical cordas sopro percussão',
  'gênero musical brasileiro mundial',
  'banda de rock famosa história',
  'compositor música clássica famoso',
  'filme clássico vencedor oscar',
  'série de televisão famosa drama comédia',
  'anime mangá japonês famoso',
  'livro clássico literatura brasileira',
  'escritor brasileiro academia',
  'escritor literatura mundial clássico',
  'mitologia grega deus herói',
  'mitologia nórdica egípcia folclore brasileiro',
  'movimento artístico pintura escultura',
  'arquitetura estilo histórico',
  'religião filosofia antiga moderna',

  // Economia, direito, dia a dia, profissões, curiosidades
  'economia inflação imposto banco moeda',
  'investimento bolsa de valores renda fixa',
  'direito lei constituição brasileira',
  'profissão carreira mercado de trabalho',
  'técnica de estudo educação pedagogia',
  'língua idioma alfabeto escrita',
  'figura de linguagem gramática português',
  'feriado comemoração festa popular',
  'material reciclável sustentabilidade lixo',
  'construção civil tijolo cimento vidro',
  'têxtil tecido roupa moda',
  'navegação transporte público metrô',
  'astronomia constelação zodíaco',
  'fotografia câmera lente cinema',
  'jogo de cartas dominó sinuca',
  'curiosidade científica recorde mundial',
  'gastronomia tempero cozinha internacional',
  'alimento funcional probiótico fibra',
  'sabor salgado doce amargo azedo umami',
  'nutrição proteína carboidrato lipídio',
  'esporte de combate olimpíadas inverno',
  'fisiologia exercício cardiovascular',
];

async function main() {
  const outPath = path.resolve('api/_kaliWikiSeed.js');
  const map = new Map();

  // Carrega todos os artigos existentes para NUNCA perder nada
  if (fs.existsSync(outPath)) {
    try {
      const mod = await import(`file://${outPath}?t=${Date.now()}`);
      if (Array.isArray(mod.KALI_WIKI_SEED)) {
        for (const it of mod.KALI_WIKI_SEED) {
          if (it?.id) map.set(it.id, it);
        }
      }
    } catch (e) {
      console.warn('Could not load existing seed:', e.message);
    }
  }

  const startCount = map.size;
  console.log(`Loaded ${startCount} existing articles. Running ${SEARCH_QUERIES.length} broad Wikipedia PT-BR searches...`);

  // Processa 4 buscas por vez para velocidade alta sem sobrecarregar a Wikipedia
  const CONCURRENCY = 4;
  let completed = 0;
  for (let i = 0; i < SEARCH_QUERIES.length; i += CONCURRENCY) {
    const batch = SEARCH_QUERIES.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map((q) => fetchSearchPack(q, 20)));
    let addedInBatch = 0;
    for (const arr of results) {
      for (const art of arr) {
        if (!art.id || art.id === 'wiki-') continue;
        if (!map.has(art.id)) {
          map.set(art.id, art);
          addedInBatch++;
        }
      }
    }
    completed += batch.length;
    if (completed % 16 === 0 || completed === SEARCH_QUERIES.length) {
      console.log(`Progress ${completed}/${SEARCH_QUERIES.length} queries -> +${addedInBatch} this wave | total unique: ${map.size}`);
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  const finalResults = Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const content =
    `// Gerado automaticamente de pt.wikipedia.org (resumos limpos e simplificados em português)\n` +
    `// Total: ${finalResults.length} artigos verificados.\n\n` +
    `export const KALI_WIKI_SEED = ${JSON.stringify(finalResults, null, 0)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`DONE! Added ${finalResults.length - startCount} NEW articles. Total: ${finalResults.length} articles (${(content.length / 1024 / 1024).toFixed(2)} MB raw JS)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
