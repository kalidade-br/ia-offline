// Coletor ULTRA offline da Wikipédia PT-BR (categorias + buscas amplas)
// Puxa milhares de artigos reais em português (até 50 por categoria em 1 chamada!)
// e limpa/simplifica tudo com _textSimplifier.js para leitura fácil no chat.
// Uso: node scripts/expand_wiki_ultra.mjs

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
  if (/culinar|prato|comida|receit|doce|sobremesa|fruta|legume|verdura|tempero|bebida|pao|bolo|massa|queijo|carne|sopa|cozinha|cafe|cha|suco|chocolate|bolo|salgad/.test(t)) return 'Comida & Gastronomia';
  if (/esport|futebol|basquet|volei|luta|arte marcial|natac|corrida|atletism|olimp|ginast|ciclism|tenis|skate|surf|treino|muscul|exercicio|anatom|campeonat|clube|boxe|judo/.test(t)) return 'Esporte & Corpo';
  if (/saude|doenca|vitamin|mineral|orgao|medicin|sintom|vacin|nutric|psicol|terapi|cerebro|corac|sangue|osso|medicament|sindrom|fisiolog/.test(t)) return 'Saúde & Corpo Humano';
  if (/planeta|estrela|galax|espac|astron|nasa|fisic|quimic|element|biolog|celula|genet|dna|matemat|teorem|equac|energia|eletric|constelac/.test(t)) return 'Ciência & Espaço';
  if (/animal|mamif|ave|reptil|peixe|inset|dinossaur|especie|flor|arvore|planta|bioma|florest|ecolog|fruta|cao|gato|raca/.test(t)) return 'Natureza & Animais';
  if (/pais|capital|estado|cidade|municipio|rio |montanh|ocean|continente|deserto|ilha|monument|maravilha/.test(t)) return 'Geografia & Mundo';
  if (/guerra|imperio|revoluc|seculo|civilizac|dinasti|colonial|independenc|histor|president|rei |rainha|batalh/.test(t)) return 'História';
  if (/comput|programac|software|internet|tecnolog|celular|console|videogam|jogo|robot|inteligencia artificial|cripto|app|rede social|eletronic/.test(t)) return 'Tecnologia & Games';
  if (/music|instrument|banda|cantor|rock|samba|rap|jazz|filme|cinema|serie|anime|manga|livro|escritor|pintor|arte|teatro|mitolog/.test(t)) return 'Cultura, Arte & Mídia';
  if (/econom|financ|direit|lei |constituic|impost|banco|moeda|filosof|sociolog|profiss|educac|universid/.test(t)) return 'Sociedade & Estudo';
  if (/carro|automov|moto|aviao|trem|navio|ferrament|construc|arquitet|engenh/.test(t)) return 'Invenções & Máquinas';
  return 'Conhecimento Geral';
}

function buildKeywords(title) {
  const kws = new Set();
  const cleanTitle = String(title || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
  const tNorm = norm(cleanTitle);
  const fullNorm = norm(title);
  if (tNorm.length >= 2) kws.add(tNorm);
  if (fullNorm.length >= 2 && fullNorm !== tNorm) kws.add(fullNorm);
  return Array.from(kws);
}

function cleanSummary(extract) {
  let text = simplifyJargonPt(cleanRawEncyclopediaText(extract));
  if (!text) return '';
  if (text.length > 380) {
    const cut = text.slice(0, 380);
    const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.'));
    if (lastDot > 120) {
      text = cut.slice(0, lastDot + 1).trim();
    } else {
      const lastSpace = cut.lastIndexOf(' ');
      text = `${cut.slice(0, lastSpace > 110 ? lastSpace : 380).trim().replace(/[,;:\s]+$/, '')}…`;
    }
  }
  return text;
}

const HEADERS = {
  'User-Agent': 'ForjaKaliChatUltraBuilder/3.0 (https://pt.wikipedia.org; offline-study-knowledge)',
};

async function fetchPages(url, label) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const resp = await fetch(url, { headers: HEADERS, signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return [];
    const data = await resp.json();
    const pages = Object.values(data?.query?.pages || {});
    const out = [];
    for (const p of pages) {
      if (!p || p.missing !== undefined || typeof p.extract !== 'string') continue;
      const finalTitle = String(p.title || '').trim();
      if (!finalTitle || /^(Lista de|Anexo:|Categoria:|Predefinição:|Wikipédia:|Portal:)/i.test(finalTitle)) continue;
      if (/desambigua[çc][aã]o|pode referir-se/i.test(p.extract.slice(0, 140))) continue;
      const short = cleanSummary(p.extract);
      if (short.length < 55) continue;
      const pageUrl = p.fullurl || `https://pt.wikipedia.org/wiki/${encodeURIComponent(finalTitle.replace(/\s+/g, '_'))}`;
      out.push({
        id: `wiki-${slug(finalTitle)}`,
        category: categoryOf(label, finalTitle, short),
        title: finalTitle,
        keywords: buildKeywords(finalTitle),
        summary: `**${finalTitle}**\n\n${short}\n\n*Fonte: Wikipédia em português.*`,
        url: pageUrl,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchCategory(catName, limit = 50) {
  const fullCat = catName.startsWith('Categoria:') ? catName : `Categoria:${catName}`;
  const url =
    `https://pt.wikipedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(fullCat)}` +
    `&gcmtype=page&gcmnamespace=0&gcmlimit=${limit}&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=${limit}&redirects=1&format=json&origin=*`;
  return fetchPages(url, catName);
}

async function fetchRandomPopular(query, limit = 30) {
  const url =
    `https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}` +
    `&gsrnamespace=0&gsrlimit=${limit}&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=${limit}&redirects=1&format=json&origin=*`;
  return fetchPages(url, query);
}

// Mais de 110 categorias gigantes e super ricas da Wikipédia PT-BR!
const CATEGORIES = [
  // Comidas, culinárias, frutas, doces, queijos, bebidas, temperos
  'Culinária do Brasil', 'Doces do Brasil', 'Salgados do Brasil', 'Sobremesas',
  'Pratos da culinária italiana', 'Pratos da culinária japonesa', 'Pratos da culinária mexicana',
  'Pratos da culinária francesa', 'Pratos da culinária portuguesa', 'Pratos da culinária árabe',
  'Frutas', 'Frutas do Brasil', 'Hortaliças', 'Especiarias', 'Ervas aromáticas',
  'Queijos', 'Pães', 'Bolos', 'Massas alimentícias', 'Sopas', 'Bebidas não alcoólicas',
  'Coquetéis', 'Cafés', 'Chás', 'Carnes', 'Molhos', 'Leguminosas', 'Cereais', 'Sementes comestíveis',

  // Esportes, artes marciais, exercícios, anatomia, clubes
  'Desportos olímpicos', 'Artes marciais', 'Exercícios físicos', 'Músculos',
  'Clubes de futebol do Brasil', 'Competições de futebol', 'Basquetebol', 'Voleibol',
  'Natação', 'Atletismo', 'Ciclismo', 'Tênis', 'Boxe', 'Jiu-jitsu brasileiro',
  'Esportes radicais', 'Jogos de tabuleiro', 'Jogos de cartas',

  // Saúde, corpo humano, vitaminas, doenças
  'Vitaminas', 'Minerais', 'Órgãos', 'Sistema digestório', 'Sistema nervoso',
  'Sistema cardiovascular', 'Doenças infecciosas', 'Doenças genéticas', 'Transtornos mentais',
  'Medicamentos', 'Vacinas', 'Psicologia', 'Hormônios',

  // Ciência, física, química, matemática, astronomia
  'Elementos químicos', 'Planetas do Sistema Solar', 'Luas', 'Constelações',
  'Galáxias', 'Missões espaciais', 'Física', 'Matemática', 'Teoremas matemáticos',
  'Genética', 'Células', 'Fenômenos meteorológicos', 'Desastres naturais',
  'Energias renováveis', 'Unidades de medida',

  // Animais, plantas, flores, biomas
  'Mamíferos do Brasil', 'Aves do Brasil', 'Peixes do Brasil', 'Répteis do Brasil',
  'Dinossauros', 'Raças de cães', 'Raças de gatos', 'Árvores do Brasil',
  'Flores', 'Plantas medicinais', 'Biomas do Brasil', 'Parques nacionais do Brasil',

  // Geografia, países, cidades
  'Países da América do Sul', 'Países da Europa', 'Países da Ásia', 'Países da África',
  'Países da América do Norte', 'Capitais do Brasil', 'Cidades históricas do Brasil',
  'Rios do Brasil', 'Oceanos', 'Oceanos e mares', 'Desertos', 'Cordilheiras', 'Vulcões',
  'Maravilhas do mundo',

  // História
  'História do Brasil', 'Presidentes do Brasil', 'Guerras', 'Impérios',
  'Revoluções', 'Civilizações antigas', 'Faraós', 'Imperadores romanos',

  // Tecnologia, computação, games, internet
  'Linguagens de programação', 'Sistemas operacionais', 'Redes sociais',
  'Consoles de jogos eletrônicos', 'Jogos eletrônicos', 'Empresas de tecnologia',
  'Inteligência artificial', 'Criptomoedas', 'Protocolos de Internet',
  'Navegadores', 'Componentes de computador', 'Ferramentas',

  // Cultura, música, filmes, livros, mitologia
  'Instrumentos musicais', 'Instrumentos de corda', 'Instrumentos de percussão',
  'Gêneros musicais do Brasil', 'Movimentos artísticos', 'Estilos arquitetônicos',
  'Deuses gregos', 'Mitologia nórdica', 'Mitologia egípcia', 'Folclore brasileiro',
  'Animes', 'Mangás', 'Livros da literatura brasileira', 'Escritores do Brasil',
  'Feriados do Brasil', 'Festas populares do Brasil', 'Profissões',
  'Fabricantes de automóveis', 'Aeronaves', 'Moedas', 'Direitos humanos',
  'Figuras de linguagem', 'Idiomas',
];

async function main() {
  const outPath = path.resolve('api/_kaliWikiSeed.js');
  const map = new Map();

  if (fs.existsSync(outPath)) {
    const mod = await import(`file://${outPath}?t=${Date.now()}`);
    if (Array.isArray(mod.KALI_WIKI_SEED)) {
      for (const it of mod.KALI_WIKI_SEED) {
        if (it?.id) map.set(it.id, it);
      }
    }
  }

  const startCount = map.size;
  console.log(`Loaded ${startCount} existing articles. Fetching ${CATEGORIES.length} Wikipedia PT-BR categories (up to 50 pages each)...`);

  const CONCURRENCY = 5;
  let done = 0;
  for (let i = 0; i < CATEGORIES.length; i += CONCURRENCY) {
    const slice = CATEGORIES.slice(i, i + CONCURRENCY);
    const results = await Promise.all(slice.map((c) => fetchCategory(c, 50)));
    let added = 0;
    for (const arr of results) {
      for (const art of arr) {
        if (!art.id || art.id === 'wiki-') continue;
        if (!map.has(art.id)) {
          map.set(art.id, art);
          added++;
        }
      }
    }
    done += slice.length;
    if (done % 15 === 0 || done === CATEGORIES.length) {
      console.log(`Categories ${done}/${CATEGORIES.length} -> +${added} wave | total unique: ${map.size}`);
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  // Sweep extra para termos muito buscados do dia a dia
  const EXTRA_SEARCHES = [
    'exercicios academia biceps triceps costas peito perna',
    'frutas citricas vermelhas exoticas',
    'massas italianas molhos queijos',
    'receita cafe sobremesa pudim torta',
    'peixes frutos do mar camarao salmao',
    'condimentos pimenta alho cebola gengibre',
    'aves rapina aguia falcao coruja',
    'felinos leao tigre onca leopardo',
    'baleias tubaroes golfinhos marinhos',
    'planetas anoes cometas asteroides',
    'satelites artificiais estacao espacial',
    'doencas cronicas asma diabetes hipertensao',
    'ergonomia postura coluna alongamento',
    'financas pessoais tesouro cdb poupanca',
    'matematica estatistica probabilidade calculo',
    'eletronica resistor capacitor transistor',
    'construcao ferramenta martelo furadeira',
    'tecidos algodao seda couro jeans',
    'carros esportivos classicos suvs',
    'motos cilindradas scooters',
  ];
  for (let i = 0; i < EXTRA_SEARCHES.length; i += CONCURRENCY) {
    const slice = EXTRA_SEARCHES.slice(i, i + CONCURRENCY);
    const results = await Promise.all(slice.map((q) => fetchRandomPopular(q, 30)));
    for (const arr of results) {
      for (const art of arr) {
        if (!art.id || art.id === 'wiki-') continue;
        if (!map.has(art.id)) map.set(art.id, art);
      }
    }
    await new Promise((r) => setTimeout(r, 100));
  }

  const finalResults = Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const content =
    `// Gerado automaticamente de pt.wikipedia.org (resumos limpos e simplificados em português)\n` +
    `// Total: ${finalResults.length} artigos verificados.\n\n` +
    `export const KALI_WIKI_SEED = ${JSON.stringify(finalResults, null, 0)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`ULTRA DONE! Added ${finalResults.length - startCount} NEW articles. Total: ${finalResults.length} articles (${(content.length / 1024 / 1024).toFixed(2)} MB raw JS)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
