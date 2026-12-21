import type {
  AutocompleteSuggestion,
  GeneratedFiles,
  GenerationPlan,
  OutputMode,
  SvgAssetRecord,
  ThinkingStep,
  TokenAnalysis,
} from '../types';
import { ForjaDatabase, normalizePt } from './sqliteStore';
import {
  buildDomainSite,
  buildUniversalCustomDomain,
  isLightColor,
  type SiteDomainRow,
} from './domainBuilder';
import {
  injectFeatureModulesIntoFiles,
  parsePortugueseSentence,
} from './ptWordParser';
import { buildThreeJsGame, detectThreeGamePreset } from './threeGameBuilder';
import { buildUniversalGame } from '../../api/_devIaCore.js';

interface LexiconRow {
  word: string;
  normalized: string;
  canonical: string;
  pos: string;
  intent: string | null;
  weight: number;
}

interface PhraseRow {
  id: number;
  trigger_prefix: string;
  full_phrase: string;
  category: string;
  blueprint_id: string;
  frequency: number;
}

interface NgramRow {
  prev_token: string;
  next_token: string;
  weight: number;
}

interface BlueprintRow {
  blueprint_id: string;
  title: string;
  category: string;
  keywords: string;
  description: string;
  required_assets: string;
  html_body: string;
  css_code: string;
  js_code: string;
}

interface CodeBlockRow {
  block_key: string;
  title: string;
  keywords: string;
  css_snippet: string;
  html_snippet: string;
  js_snippet: string;
}

const THEMES: Record<string, GenerationPlan['theme']> = {
  THEME_LIGHT: {
    id: 'light',
    name: 'Claro Minimalista',
    isDark: false,
    primary: '#2563eb',
    accent: '#0ea5e9',
    bg: '#f8fafc',
    surface: '#ffffff',
    text: '#0f172a',
  },
  THEME_DARK: {
    id: 'dark',
    name: 'Modo Noturno',
    isDark: true,
    primary: '#38bdf8',
    accent: '#6366f1',
    bg: '#0f172a',
    surface: '#1e293b',
    text: '#f1f5f9',
  },
  THEME_EMERALD: {
    id: 'emerald',
    name: 'Verde Esmeralda',
    isDark: false,
    primary: '#059669',
    accent: '#10b981',
    bg: '#f0fdf4',
    surface: '#ffffff',
    text: '#064e3b',
  },
  THEME_OCEAN: {
    id: 'ocean',
    name: 'Azul Oceano',
    isDark: false,
    primary: '#0284c7',
    accent: '#06b6d4',
    bg: '#f0f9ff',
    surface: '#ffffff',
    text: '#0c4a6e',
  },
  THEME_SUNSET: {
    id: 'sunset',
    name: 'Pôr do Sol',
    isDark: false,
    primary: '#ea580c',
    accent: '#f59e0b',
    bg: '#fff7ed',
    surface: '#ffffff',
    text: '#431407',
  },
  THEME_RETRO: {
    id: 'retro',
    name: 'Retrô Clássico',
    isDark: false,
    primary: '#334155',
    accent: '#475569',
    bg: '#f1f5f9',
    surface: '#ffffff',
    text: '#1e293b',
  },
  THEME_INDIGO: {
    id: 'indigo',
    name: 'Índigo Moderno',
    isDark: false,
    primary: '#4f46e5',
    accent: '#818cf8',
    bg: '#f8fafc',
    surface: '#ffffff',
    text: '#0f172a',
  },
};

const INTENT_TO_BLUEPRINT: Record<string, string> = {
  APP_HELLO: 'hello_world',
  APP_COUNTER: 'click_counter',
  APP_CLOCK: 'digital_clock',
  APP_LOGIN: 'login_page',
  APP_PORTFOLIO: 'portfolio_cv',
  APP_BIO: 'link_bio',
  APP_RPS: 'rock_paper_scissors',
  APP_DICE: 'coin_dice_roller',
  APP_STORE: 'ecommerce_mini',
  APP_MENU: 'restaurant_menu',
  APP_2048: 'game_2048',
  APP_HANGMAN: 'hangman_pt',
  APP_MINES: 'minesweeper',
  APP_HABITS: 'habit_tracker',
  APP_PALETTE: 'color_palette',
  APP_DRUM: 'drum_machine',
  APP_FLASH: 'flashcards_app',
  APP_BLOG: 'blog_page',
  APP_TABUADA: 'tabuada_trainer',
  APP_DINO: 'dino_chrome',
  APP_SNAKE: 'snake_arcade',
  APP_FLAPPY: 'flappy_bird',
  APP_PONG: 'pong_neon',
  APP_TICTACTOE: 'tic_tac_toe',
  APP_MEMORY: 'memory_match',
  APP_BREAKOUT: 'breakout_blocks',
  APP_SPACE: 'space_invaders',
  APP_CALC: 'calculator_pro',
  APP_TODO: 'todo_kanban',
  APP_TIMER: 'pomodoro_timer',
  APP_NOTES: 'notes_markdown',
  APP_FINANCE: 'finance_dashboard',
  APP_PAINT: 'paint_studio',
  APP_PIANO: 'piano_synth',
  APP_QUIZ: 'quiz_brasil',
  APP_LANDING: 'landing_page',
  APP_CONVERTER: 'unit_converter',
  APP_PIXEL: 'pixel_composer',
};

// Regras de frase exata para aplicativos e jogos clássicos
const APP_PHRASE_RULES: [RegExp, string][] = [
  [/\b(hello\s*worl?d|ola\s+mundo|oi\s+mundo|alo\s+mundo|primeiro\s+html)\b/, 'hello_world'],
  [/\b(contador\s+de\s+cliques?|click\s+counter|contar\s+cliques?)\b/, 'click_counter'],
  [/\b(relogio\s+digital|que\s+horas|mostrar\s+hora)\b/, 'digital_clock'],
  [/\b(tela\s+de\s+login|pagina\s+de\s+login|login\s+e\s+cadastro|fazer\s+login)\b/, 'login_page'],
  [/\b(pedra.*papel.*tesoura|jokenpo)\b/, 'rock_paper_scissors'],
  [/\b(cara\s+ou\s+coroa|rolar\s+dado|sorteador\s+de\s+numero)\b/, 'coin_dice_roller'],
  [/\b(mini\s+loja|loja\s+virtual|e-?commerce|carrinho\s+de\s+compra)\b/, 'ecommerce_mini'],
  [/\b(cardapio|menu\s+de\s+restaurante)\b/, 'restaurant_menu'],
  [/\b(campo\s+minado|minesweeper)\b/, 'minesweeper'],
  [/\b(jogo\s+da\s+forca)\b/, 'hangman_pt'],
  [/\b(jogo\s+da\s+velha|tic\s*tac\s*toe)\b/, 'tic_tac_toe'],
  [/\b(jogo\s+da\s+memoria)\b/, 'memory_match'],
  [/\b(jogo\s+do\s+dino|dino\s+chrome|t-?rex)\b/, 'dino_chrome'],
  [/\b(jogo\s+da\s+cobrinha|snake)\b/, 'snake_arcade'],
  [/\b(flappy\s*bird|flappy\s*passaro)\b/, 'flappy_bird'],
  [/\b(quebra[\s-]*blocos|breakout|arkanoid)\b/, 'breakout_blocks'],
  [/\b(defesa\s+espacial|space\s*invaders|jogo\s+de\s+nave)\b/, 'space_invaders'],
  [/\b(paleta\s+de\s+cores?|gerador\s+de\s+paleta|gerador\s+de\s+gradiente)\b/, 'color_palette'],
  [/\b(bateria\s+eletronica|drum\s+machine|pads?\s+de\s+bateria)\b/, 'drum_machine'],
  [/\b(rastreador\s+de\s+habitos?|controle\s+de\s+habitos?)\b/, 'habit_tracker'],
  [/\b(bloco\s+de\s+notas?|notas?\s+markdown)\b/, 'notes_markdown'],
  [/\b(painel\s+financeiro|controle\s+financeiro|controle\s+de\s+gastos?)\b/, 'finance_dashboard'],
  [/\b(quadro\s+kanban|lista\s+de\s+tarefas?|to[\s-]*do)\b/, 'todo_kanban'],
  [/\b(pixel\s*art|gerador\s+de\s+svg|gerador\s+de\s+base64)\b/, 'pixel_composer'],
  [/\b(pagina\s+de\s+links?|linktree)\b/, 'link_bio'],
  [/\b(gerador\s+de\s+senhas?|conversor\s+de\s+unidades?|calculadora\s+de\s+imc)\b/, 'unit_converter'],
  [/\b(treino\s+de\s+tabuada|tabuada)\b/, 'tabuada_trainer'],
  [/\b(2048)\b/, 'game_2048'],
];

// Regras de frase exata para os 21 domínios semânticos de sites completos
const DOMAIN_PHRASE_RULES: [RegExp, string][] = [
  [/\b(pizzaria|pizza)\b/, 'pizzaria'],
  [/\b(hamburgueria|hamburguer|smash\s+burger|burger)\b/, 'hamburgueria'],
  [/\b(dentista|odontologia|clareamento\s+dental|clinica\s+odontologica)\b/, 'dentista'],
  [/\b(salao\s+de\s+beleza|manicure|pedicure|maquiagem)\b/, 'salao_beleza'],
  [/\b(floricultura|buque|arranjo\s+de\s+flores)\b/, 'floricultura'],
  [/\b(podcast|episodios?\s+de\s+podcast)\b/, 'podcast'],
  [/\b(escola|plano\s+de\s+estudos?|vestibular|enem)\b/, 'escola'],
  [/\b(receitas?|culinaria|caderno\s+de\s+receitas?)\b/, 'receitas'],
  [/\b(eventos?|formatura|convite\s+de\s+festa|confirmar\s+presenca)\b/, 'eventos'],
  [/\b(educacao\s+financeira|investimentos?|poupanca)\b/, 'financas_site'],
  [/\b(ilustracao|galeria\s+de\s+arte|portfolio\s+de\s+arte|artes?)\b/, 'artes'],
  [/\b(curiosidades?|astronomia|espaco\s+e\s+ciencia|universo)\b/, 'curiosidades'],
  [/\b(igreja|culto|oracao|comunidade\s+de\s+fe)\b/, 'igreja'],
  [/\b(bicicletaria|oficina\s+de\s+bike|ciclismo|bicicleta)\b/, 'oficina_bike'],
  [/\b(clima|previsao\s+do\s+tempo)\b/, 'clima'],
  [/\b(produtividade|planner|organizacao\s+diaria)\b/, 'produtividade'],
  [/\b(farmacia|drogaria|vitaminas?)\b/, 'farmacia'],
  [/\b(advocacia|advogado|contabilidade|consultoria)\b/, 'escritorio'],
  [/\b(bom\s+dia|saudacao\s+matinal|mensagem\s+de\s+bom\s+dia)\b/, 'bom_dia'],
  [/\b(boa\s+noite|boa\s+tarde|mensagens?\s+de\s+boa\s+noite)\b/, 'boa_noite'],
  [/\b(gamer|gamers|gaming|e-?sports?|videogame|streamer|twitch|setup\s+gamer|cla\s+gamer)\b/, 'gamer'],
  [/\b(academia|musculacao|fitness|crossfit|ficha\s+de\s+treino|personal\s+trainer)\b/, 'academia'],
  [/\b(pet\s*shop|banho\s+e\s+tosa|veterinari[ao]|clinica\s+pet|cachorros?\s+e\s+gatos?)\b/, 'pet_shop'],
  [/\b(futebol|pelada|campeonato\s+de\s+futebol|escalacao)\b/, 'futebol'],
  [/\b(confeitaria|doceria|bolos?\s+artesanais?|brigadeiro|cupcake)\b/, 'confeitaria'],
  [/\b(cafeteria|padaria|panificadora|cappuccino|cafe\s+especial)\b/, 'cafeteria'],
  [/\b(barbearia|barbeiro|barboterapia|corte\s+e\s+barba)\b/, 'barbearia'],
  [/\b(banda\s+de\s+musica|playlist|cantor|estudio\s+musical)\b/, 'musica'],
  [/\b(fotografia|fotografo|estudio\s+de\s+foto|ensaio\s+fotografico)\b/, 'fotografia'],
  [/\b(concessionaria|oficina\s+mecanica|estetica\s+automotiva|lavagem\s+de\s+carros?)\b/, 'carros'],
  [/\b(agencia\s+de\s+viagem|viagens?|turismo|roteiro\s+de\s+viagem)\b/, 'viagens'],
  [/\b(biblioteca|livraria|clube\s+do\s+livro|lista\s+de\s+leitura)\b/, 'livros'],
  [/\b(aniversario|casamento|homenagem|declaracao\s+de\s+amor|namorad[ao])\b/, 'amor'],
  [/\b(startup|saas|empresa\s+de\s+tecnologia|software\s+house)\b/, 'tecnologia'],
  [/\b(jardinagem|horta|cuidados?\s+com\s+plantas?|floricultura)\b/, 'natureza'],
  [/\b(brecho|boutique|loja\s+de\s+roupas?|catalogo\s+de\s+moda)\b/, 'moda'],
  [/\b(clinica\s+medica|consultorio|nutricionista|psicologia)\b/, 'saude'],
  [/\b(imobiliaria|corretor\s+de\s+imoveis?|aluguel\s+de\s+apartamentos?)\b/, 'imoveis'],
  [/\b(filmes?\s+e\s+series?|cinema|watchlist|lista\s+de\s+filmes?)\b/, 'filmes'],
];

const STOPWORDS = new Set([
  'um', 'uma', 'o', 'a', 'os', 'as', 'do', 'da', 'de', 'dos', 'das',
  'no', 'na', 'nos', 'nas', 'em', 'para', 'pra', 'por', 'com', 'sem',
  'que', 'se', 'e', 'ou', 'me', 'ai', 'ae', 'favor', 'pfv', 'logo', 'rapido',
  'faz', 'faze', 'faca', 'fazer', 'cria', 'crie', 'criar',
  'gera', 'gere', 'gerar', 'monta', 'monte', 'montar',
  'constroi', 'construa', 'construir', 'desenvolve', 'desenvolva', 'desenvolver',
  'programa', 'programe', 'programar', 'codifica', 'codifique', 'codificar', 'coda', 'code',
  'escreve', 'escreva', 'escrever', 'elabora', 'elabore', 'elaborar',
  'prepara', 'prepare', 'preparar', 'produz', 'produza', 'produzir',
  'projeta', 'projete', 'projetar', 'desenha', 'desenhe', 'desenhar',
  'inventa', 'invente', 'inventar', 'bola', 'bole', 'bolar',
  'arruma', 'arrume', 'arrumar', 'apronta', 'apronte', 'aprontar',
  'manda', 'mande', 'mandar', 'solta', 'solte', 'soltar', 'lanca', 'lance', 'lancar',
  'bota', 'bote', 'botar', 'poe', 'ponha', 'bora', 'vamo', 'vamos',
  'pode', 'poderia', 'consegue', 'conseguiria', 'tem', 'mim', 'voce', 'vc',
  'quero', 'queria', 'gostaria', 'preciso', 'da',
  'tipo', 'bem', 'muito', 'mais', 'menos', 'aqui', 'isso', 'esse',
  'essa', 'este', 'esta', 'meu', 'minha', 'seu', 'sua', 'html', 'css',
  'js', 'app', 'site', 'web', 'pagina', 'page', 'simples', 'basico',
  'basica', 'facil', 'completo', 'completa', 'sobre', 'word', 'world',
  'tema', 'modo', 'padrao', 'normal', 'neutro', 'minimalista',
]);

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      dp[j] = Math.min(
        dp[j] + 1,
        dp[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      prev = temp;
    }
  }
  return dp[b.length];
}

function tokenize(text: string): string[] {
  return text
    .trim()
    .split(/[\s,.;:!?()[\]{}]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function describeIntent(intent: string | null, domainNames: Map<string, string>): string {
  if (!intent) return 'vocabulário geral';
  if (intent.startsWith('DOMAIN_')) {
    const k = intent.slice(7);
    return `domínio ${domainNames.get(k) || k}`;
  }
  if (intent === 'ACTION_BUILD') return 'ação de criar/construir';
  if (intent === 'CAT_GAME') return 'categoria jogo';
  if (intent === 'CAT_SITE' || intent === 'APP_LANDING') return 'estrutura de site/página';
  if (intent.startsWith('THEME_')) return `tema visual (${intent.replace('THEME_', '').toLowerCase()})`;
  if (intent === 'FMT_SINGLE') return 'saída em arquivo único';
  if (intent === 'FMT_SEPARATED') return 'saída em HTML+CSS+JS separados';
  if (intent === 'MOD_MUTE') return 'sem áudio';
  if (intent.startsWith('BLOCK_')) return `bloco modular (${intent.replace('BLOCK_', '').toLowerCase()})`;
  if (INTENT_TO_BLUEPRINT[intent]) return `app/jogo (${INTENT_TO_BLUEPRINT[intent].replace(/_/g, ' ')})`;
  return intent.toLowerCase();
}

export function getAutocompleteSuggestions(
  db: ForjaDatabase,
  input: string,
  limit = 6
): AutocompleteSuggestion[] {
  const norm = normalizePt(input);
  if (!norm) {
    return db
      .queryRows<PhraseRow>(
        'SELECT id, trigger_prefix, full_phrase, category, blueprint_id, frequency FROM autocomplete_phrases ORDER BY frequency DESC LIMIT ?',
        [limit]
      )
      .map((p) => ({
        id: p.id,
        triggerPrefix: p.trigger_prefix,
        fullPhrase: p.full_phrase,
        category: p.category,
        blueprintId: p.blueprint_id,
        frequency: p.frequency,
        score: p.frequency,
        source: 'phrase' as const,
      }));
  }

  const results: AutocompleteSuggestion[] = [];
  const seen = new Set<string>();
  const words = tokenize(norm);
  const lastWord = words[words.length - 1] || norm;

  const phrases = db.queryRows<PhraseRow>(
    'SELECT id, trigger_prefix, full_phrase, category, blueprint_id, frequency FROM autocomplete_phrases ORDER BY frequency DESC'
  );

  for (const p of phrases) {
    const pNorm = normalizePt(p.full_phrase);
    let score = 0;
    if (pNorm.startsWith(norm)) score = 180 + p.frequency;
    else if (p.trigger_prefix.startsWith(norm) || (norm.length >= 3 && norm.startsWith(p.trigger_prefix))) {
      score = 130 + p.frequency;
    } else if (pNorm.includes(norm)) {
      score = 105 + p.frequency;
    } else {
      const meaningful = words.filter((w) => w.length >= 3 && !STOPWORDS.has(w));
      const hits = meaningful.filter((w) => pNorm.includes(w)).length;
      if (hits > 0) score = hits * 55 + p.frequency * 0.3;
    }

    if (score > 0 && !seen.has(pNorm)) {
      seen.add(pNorm);
      results.push({
        id: p.id,
        triggerPrefix: p.trigger_prefix,
        fullPhrase: p.full_phrase,
        category: p.category,
        blueprintId: p.blueprint_id,
        frequency: p.frequency,
        score,
        source: 'phrase',
      });
    }
  }

  const ngrams = db.queryRows<NgramRow>(
    'SELECT prev_token, next_token, weight FROM ngrams WHERE prev_token = ? ORDER BY weight DESC LIMIT 4',
    [lastWord]
  );
  for (const ng of ngrams) {
    let chain = input.trim();
    let curr = ng.next_token;
    for (let step = 0; step < 3; step++) {
      if (!chain.toLowerCase().endsWith(curr.toLowerCase())) {
        chain += ' ' + curr;
      }
      const nextRows = db.queryRows<NgramRow>(
        'SELECT prev_token, next_token, weight FROM ngrams WHERE prev_token = ? ORDER BY weight DESC LIMIT 1',
        [normalizePt(curr)]
      );
      if (!nextRows.length) break;
      const cand = nextRows[0].next_token;
      if (chain.toLowerCase().includes(cand.toLowerCase())) break;
      curr = cand;
    }
    const cNorm = normalizePt(chain);
    if (!seen.has(cNorm)) {
      seen.add(cNorm);
      results.push({
        id: 10000 + results.length,
        triggerPrefix: lastWord,
        fullPhrase: chain,
        category: 'Autocompletar N-gram',
        blueprintId: 'auto',
        frequency: ng.weight,
        score: 115 + ng.weight * 3,
        source: 'ngram',
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

function analyzeTokens(db: ForjaDatabase, prompt: string): TokenAnalysis[] {
  const lexRows = db.queryRows<LexiconRow>(
    'SELECT word, normalized, canonical, pos, intent, weight FROM lexicon'
  );
  // Prioriza registros com intent preenchido, maior peso ou criados pelo usuário (evita "café" null sobrescrever "cafe" DOMAIN_cafeteria!)
  const byNorm = new Map<string, LexiconRow>();
  for (const r of lexRows) {
    const prev = byNorm.get(r.normalized);
    if (!prev) {
      byNorm.set(r.normalized, r);
      continue;
    }
    const rScore = (r.pos === 'USER' ? 100 : 0) + (r.intent ? 40 : 0) + r.weight;
    const pScore = (prev.pos === 'USER' ? 100 : 0) + (prev.intent ? 40 : 0) + prev.weight;
    if (rScore > pScore) byNorm.set(r.normalized, r);
  }

  const tokens = tokenize(prompt);
  const out: TokenAnalysis[] = [];

  for (const raw of tokens) {
    const norm = normalizePt(raw);
    const exact = byNorm.get(norm);
    if (exact) {
      out.push({
        raw,
        normalized: norm,
        canonical: exact.canonical,
        pos: exact.pos,
        intent: exact.intent,
        weight: exact.weight,
        isFuzzyMatch: false,
      });
      continue;
    }

    // Matching aproximado conservador: evita transformar palavras curtas ("word") em jogos ("bird")
    let best: LexiconRow | null = null;
    let bestDist = 99;
    if (norm.length >= 4 && !STOPWORDS.has(norm)) {
      for (const r of byNorm.values()) {
        if (r.weight < 8 || !r.intent) continue;
        if (r.normalized.startsWith(norm) && r.normalized.length - norm.length <= 5) {
          const dist = r.normalized.length - norm.length;
          if (!best || dist < bestDist || (dist === bestDist && r.weight > best.weight)) {
            best = r;
            bestDist = dist;
          }
        }
      }
      if (!best && norm.length >= 5) {
        for (const r of byNorm.values()) {
          if (r.weight < 10 || !r.intent || Math.abs(r.normalized.length - norm.length) > 1) {
            continue;
          }
          const d = levenshtein(norm, r.normalized);
          if (d === 1 && d < bestDist) {
            best = r;
            bestDist = d;
          }
        }
      }
    }

    if (best) {
      out.push({
        raw,
        normalized: norm,
        canonical: best.canonical,
        pos: best.pos,
        intent: best.intent,
        weight: Math.max(4, best.weight - 2),
        isFuzzyMatch: true,
      });
    } else {
      out.push({
        raw,
        normalized: norm,
        canonical: raw.toLowerCase(),
        pos: 'UNKNOWN',
        intent: null,
        weight: 1,
        isFuzzyMatch: false,
      });
    }
  }
  return out;
}

function buildModularApp(
  db: ForjaDatabase,
  blockKeys: string[],
  customTitle: string,
  assetsMap: Map<string, SvgAssetRecord>
): { htmlBody: string; cssCode: string; jsCode: string; usedBlocks: string[] } {
  const allBlocks = db.queryRows<CodeBlockRow>(
    'SELECT block_key, title, keywords, css_snippet, html_snippet, js_snippet FROM code_blocks'
  );
  const selected = blockKeys.length
    ? allBlocks.filter((b) => blockKeys.includes(b.block_key))
    : allBlocks.filter((b) => ['BLOCK_LIST', 'BLOCK_TIMER', 'BLOCK_NOTES'].includes(b.block_key));

  const heroAsset = assetsMap.get('rocket_launch')?.data_uri_base64 || '';

  const baseCss = `body {
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  padding: 26px 20px;
}
.mod-shell { max-width: 1080px; margin: 0 auto; display: grid; gap: 18px; }
.mod-hdr {
  display: flex; align-items: center; gap: 14px;
  padding-bottom: 14px; border-bottom: 1px solid rgba(100,116,139,0.22);
}
.mod-hdr img { width: 42px; height: 42px; object-fit: contain; }
.mod-hdr h1 { font-size: 1.5rem; font-weight: 700; }
.mod-hdr p { font-size: 0.86rem; opacity: 0.68; }
.mod-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
.mod-card {
  background: var(--surface); border: 1px solid rgba(100,116,139,0.22);
  border-radius: 14px; padding: 18px;
}
.mod-card h2 { font-size: 1rem; font-weight: 700; margin-bottom: 12px; }
.mod-input {
  width: 100%; padding: 9px 12px; border-radius: 9px;
  border: 1px solid rgba(100,116,139,0.3); background: var(--bg);
  color: var(--text); font-size: 0.9rem;
}
.mod-btn {
  background: var(--primary); color: #fff; border: none; padding: 9px 15px;
  border-radius: 9px; font-weight: 600; font-size: 0.88rem; cursor: pointer; white-space: nowrap;
}
.mod-btn-ghost {
  background: transparent; border: 1px solid rgba(100,116,139,0.3); color: var(--text);
  padding: 7px 12px; border-radius: 8px; font-size: 0.84rem; font-weight: 600; cursor: pointer;
}`;

  const htmlBody = `<main class="mod-shell">
  <header class="mod-hdr">
    ${heroAsset ? `<img src="${heroAsset}" alt="Ícone do app" />` : ''}
    <div>
      <h1>${escapeHtml(customTitle)}</h1>
      <p>Aplicação modular montada localmente com ${selected.length} bloco(s) do banco .db</p>
    </div>
  </header>
  <div class="mod-grid">
    ${selected.map((b) => b.html_snippet).join('\n    ')}
  </div>
</main>`;

  const cssCode = [baseCss, ...selected.map((b) => b.css_snippet)].join('\n');
  const jsCode = selected
    .map((b) => b.js_snippet)
    .filter(Boolean)
    .join('\n');

  return {
    htmlBody,
    cssCode,
    jsCode,
    usedBlocks: selected.map((b) => b.title),
  };
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function extractRequestedTopic(prompt: string): string {
  const cleaned = prompt
    .replace(/^(faz|faze|fazer|cria|criar|gera|gerar|monta|montar|me\s+faz|quero|queria|preciso\s+de)\s+(um|uma)?\s*/i, '')
    .replace(/^(site|página|pagina|app|aplicativo|web\s*app|landing\s+page)\s+(de|do|da|dos|das|para|pra|sobre|com)?\s*/i, '')
    .replace(/\s+(em|no|na)\s+(html|css|js|javascript)(\s+e\s+(css|js|javascript))*$/i, '')
    .replace(/\s+(escuro|escura|claro|clara|separado|separados|unico|único|simples|basico|básico|completo|completa)$/i, '')
    .trim();

  if (cleaned.length < 2) return prompt.trim();
  return cleaned
    .split(/\s+/)
    .map((w, i) => (i === 0 || w.length > 2 ? w.charAt(0).toUpperCase() + w.slice(1) : w.toLowerCase()))
    .join(' ');
}

function extractRequestedTitle(blueprintTitle: string, prompt: string, isCustomFallback: boolean): string {
  if (isCustomFallback) {
    const topic = extractRequestedTopic(prompt);
    if (topic.length >= 2 && topic.length <= 54) return topic;
  }
  const norm = normalizePt(prompt);
  if (norm.includes('meu ') || norm.includes('minha ')) {
    const topic = extractRequestedTopic(prompt);
    if (topic.length >= 4 && topic.length <= 44) return topic;
  }
  return blueprintTitle;
}

export function synthesizeApplication(
  db: ForjaDatabase,
  prompt: string,
  mode: OutputMode
): { plan: GenerationPlan; files: GeneratedFiles } {
  const t0 = performance.now();
  const tokens = analyzeTokens(db, prompt);
  const normPrompt = normalizePt(prompt);

  let effectiveMode: OutputMode = mode;
  if (tokens.some((t) => t.intent === 'FMT_SEPARATED')) effectiveMode = 'separated';
  else if (tokens.some((t) => t.intent === 'FMT_SINGLE')) effectiveMode = 'single';

  const threePreset = detectThreeGamePreset(prompt);
  if (threePreset) {
    return buildThreeJsGame(prompt, threePreset, effectiveMode);
  }

  let explicitTheme: GenerationPlan['theme'] | null = null;
  for (const t of tokens) {
    if (t.intent && THEMES[t.intent]) {
      explicitTheme = THEMES[t.intent];
      break;
    }
  }
  const normPromptTheme = normalizePt(prompt);
  if (
    !explicitTheme &&
    /\b(tema\s+)?(basico|basica|simples|padrao|normal|neutro|minimalista|limpo|original)\b/.test(normPromptTheme)
  ) {
    explicitTheme = {
      id: 'basic',
      name: 'Básico (Padrão)',
      isDark: false,
      primary: '#27272a',
      accent: '#52525b',
      bg: '#f4f4f5',
      surface: '#ffffff',
      text: '#18181b',
    };
  }
  let theme = explicitTheme ?? THEMES.THEME_INDIGO;

  const withSound = !tokens.some((t) => t.intent === 'MOD_MUTE');
  const withStorage = true;

  const allDomains = db.queryRows<SiteDomainRow>('SELECT * FROM site_domains');
  const domainByKey = new Map(allDomains.map((d) => [d.domain_key, d]));
  const domainNames = new Map(allDomains.map((d) => [d.domain_key, d.name]));

  // 1. Checa regras de frase exata para Apps/Jogos clássicos
  let exactAppId: string | null = null;
  for (const [pattern, bpId] of APP_PHRASE_RULES) {
    if (pattern.test(normPrompt)) {
      exactAppId = bpId;
      break;
    }
  }

  // 2. Checa regras de frase exata para Domínios Semânticos ("bom dia", "gamer", "pet shop", etc.)
  let exactDomainKey: string | null = null;
  for (const [pattern, dKey] of DOMAIN_PHRASE_RULES) {
    if (pattern.test(normPrompt) && domainByKey.has(dKey)) {
      exactDomainKey = dKey;
      break;
    }
  }

  // 3. Pontuação via tokens do léxico SQLite (separando Apps específicos, Domínios e Blocos)
  const appScores = new Map<string, number>();
  const domainScores = new Map<string, number>();
  const detectedBlocks = new Set<string>();
  let landingScore = 0;

  for (const t of tokens) {
    if (!t.intent) continue;
    if (t.intent === 'APP_LANDING') {
      landingScore += t.weight;
      continue;
    }
    if (t.intent.startsWith('DOMAIN_')) {
      const dKey = t.intent.slice(7);
      if (domainByKey.has(dKey)) {
        domainScores.set(dKey, (domainScores.get(dKey) || 0) + t.weight);
      }
      continue;
    }
    if (INTENT_TO_BLUEPRINT[t.intent]) {
      const bpId = INTENT_TO_BLUEPRINT[t.intent];
      appScores.set(bpId, (appScores.get(bpId) || 0) + t.weight);
    }
    if (t.intent.startsWith('BLOCK_')) {
      detectedBlocks.add(t.intent);
    }
  }

  let bestAppId = '';
  let bestAppScore = 0;
  for (const [bpId, sc] of appScores.entries()) {
    if (sc > bestAppScore) {
      bestAppScore = sc;
      bestAppId = bpId;
    }
  }

  let bestDomainKey = '';
  let bestDomainScore = 0;
  for (const [dKey, sc] of domainScores.entries()) {
    if (sc > bestDomainScore) {
      bestDomainScore = sc;
      bestDomainKey = dKey;
    }
  }

  // 4. Decisão final inteligente (sem jamais cair em jogo aleatório!)
  let strategy: 'app' | 'domain' | 'modular' | 'custom_domain' = 'custom_domain';
  let chosenBpId = '';
  let chosenDomain: SiteDomainRow | null = null;
  let decisionReason = '';
  let topScore = 0;

  const asksForSite = /\b(site|pagina|page|portal|landing)\b/.test(normPrompt);

  if (exactAppId) {
    strategy = 'app';
    chosenBpId = exactAppId;
    topScore = 40;
    decisionReason = `Correspondência direta de aplicativo/jogo reconhecida para "${exactAppId.replace(/_/g, ' ')}".`;
  } else if (exactDomainKey) {
    strategy = 'domain';
    chosenDomain = domainByKey.get(exactDomainKey)!;
    chosenBpId = `domain_${exactDomainKey}`;
    topScore = 38;
    decisionReason = `Domínio semântico "${chosenDomain.name}" identificado diretamente na frase.`;
  } else if (bestDomainKey && (!bestAppId || asksForSite || bestDomainScore >= bestAppScore)) {
    strategy = 'domain';
    chosenDomain = domainByKey.get(bestDomainKey)!;
    chosenBpId = `domain_${bestDomainKey}`;
    topScore = bestDomainScore;
    decisionReason = `As palavras-chave do pedido apontam para o domínio "${chosenDomain.name}" (pontuação ${bestDomainScore}).`;
  } else if (bestAppId) {
    strategy = 'app';
    chosenBpId = bestAppId;
    topScore = bestAppScore;
    decisionReason = `Intenção de aplicativo/jogo identificada com maior peso (${bestAppScore} pts).`;
  } else if (detectedBlocks.size >= 2) {
    strategy = 'modular';
    chosenBpId = 'generic_modular';
    topScore = 20;
    decisionReason = `Detectados ${detectedBlocks.size} blocos modulares combináveis (${Array.from(detectedBlocks).join(', ')}).`;
  } else if (landingScore > 0 && tokens.filter((t) => !STOPWORDS.has(t.normalized)).length === 0) {
    strategy = 'app';
    chosenBpId = 'landing_page';
    topScore = landingScore;
    decisionReason = 'Pedido genérico de página de apresentação sem tema específico — usada estrutura Landing Page.';
  } else if (
    /\b(jogo|game|joguinho|metal\s*slug|soldadinh?o?s?|run\s*and\s*gun|sobrevivencia|zumbi|zombie|horda|plataforma|corrida|fps|shooter|luta|rpg|batalha|boss|chefao)\b/.test(
      normPrompt
    ) &&
    !/\b(site|pagina|portal|blog|loja|cardapio)\b/.test(normPrompt)
  ) {
    const universal = buildUniversalGame(prompt, effectiveMode);
    return {
      plan: universal.plan as unknown as GenerationPlan,
      files: universal.files,
    };
  } else {
    strategy = 'custom_domain';
    const topic = extractRequestedTopic(prompt);
    chosenDomain = buildUniversalCustomDomain(prompt, topic, explicitTheme);
    chosenBpId = chosenDomain.domain_key;
    topScore = 16;
    decisionReason = `Tema livre "${chosenDomain.name}" detectado — montado site personalizado completo usando o Construtor Universal.`;
  }

  // Sugestão expandida informativa (não substitui a decisão!)
  let expandedPrompt = prompt.trim();
  const suggs = getAutocompleteSuggestions(db, prompt, 1);
  if (tokens.length <= 2 && suggs.length > 0 && suggs[0].fullPhrase.length > prompt.trim().length) {
    expandedPrompt = suggs[0].fullPhrase;
  }

  const assets = db.getAssets();
  const assetsMap = new Map(assets.map((a) => [a.asset_key, a]));
  const rules = db.getHtmlRules();

  let htmlBody = '';
  let cssCode = '';
  let jsCode = '';
  let blueprintTitle = 'Página HTML Personalizada';
  let customTitle = 'Página HTML';
  let includedModules: string[] = [];
  let includedAssets: string[] = [];
  let widgetSummary = '';

  if (strategy === 'domain' || strategy === 'custom_domain') {
    const dom = chosenDomain!;
    if (!explicitTheme) {
      theme = {
        id: dom.theme_id,
        name: dom.name,
        isDark: !isLightColor(dom.bg_color),
        primary: dom.primary_color,
        accent: dom.accent_color,
        bg: dom.bg_color,
        surface: dom.surface_color,
        text: dom.text_color,
      };
    }
    customTitle = strategy === 'custom_domain' ? dom.name : extractRequestedTitle(dom.name, prompt, false);
    blueprintTitle = dom.name;
    const built = buildDomainSite(dom, customTitle, assetsMap, {
      primary: theme.primary,
      accent: theme.accent,
      bg: theme.bg,
      surface: theme.surface,
      text: theme.text,
      isDark: theme.isDark,
    });
    htmlBody = built.htmlBody;
    cssCode = built.cssCode;
    jsCode = built.jsCode;
    includedAssets = built.includedAssets;
    includedModules = [dom.name, built.widgetLabel];
    widgetSummary = built.widgetLabel;
  } else if (strategy === 'modular') {
    const modTitle = extractRequestedTopic(prompt) || 'Aplicativo Personalizado';
    const mod = buildModularApp(db, Array.from(detectedBlocks), modTitle, assetsMap);
    blueprintTitle = modTitle;
    customTitle = modTitle;
    htmlBody = mod.htmlBody;
    cssCode = mod.cssCode;
    jsCode = mod.jsCode;
    includedModules = mod.usedBlocks;
    includedAssets = ['rocket_launch'];
    widgetSummary = mod.usedBlocks.join(', ');
  } else {
    const rows = db.queryRows<BlueprintRow>(
      'SELECT * FROM app_blueprints WHERE blueprint_id = ?',
      [chosenBpId]
    );
    const bp =
      rows[0] ??
      db.queryRows<BlueprintRow>(
        "SELECT * FROM app_blueprints WHERE blueprint_id = 'custom_html_page'"
      )[0];
    chosenBpId = bp.blueprint_id;
    blueprintTitle = bp.title;
    customTitle = extractRequestedTitle(bp.title, prompt, false);
    htmlBody = bp.html_body;
    cssCode = bp.css_code;
    jsCode = bp.js_code;
    includedAssets = bp.required_assets
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    includedModules = [bp.title];
    widgetSummary = bp.description;
  }

  const applyTokens = (source: string): string => {
    let out = source
      .replaceAll('{{TITLE}}', escapeHtml(customTitle))
      .replaceAll('{{PRIMARY}}', theme.primary)
      .replaceAll('{{ACCENT}}', theme.accent)
      .replaceAll('{{BG}}', theme.bg)
      .replaceAll('{{SURFACE}}', theme.surface)
      .replaceAll('{{TEXT}}', theme.text)
      .replaceAll('{{SOUND_ENABLED}}', String(withSound))
      .replaceAll('{{STORAGE_ENABLED}}', String(withStorage));

    out = out.replace(/\{\{ASSET_([a-z0-9_]+)\}\}/g, (_, key: string) => {
      return assetsMap.get(key)?.data_uri_base64 || '';
    });
    return out;
  };

  const cssHeader = `/* Gerado localmente pelo banco Forja (.db) · Tema: ${theme.name} */
:root {
  --primary: ${theme.primary};
  --accent: ${theme.accent};
  --bg: ${theme.bg};
  --surface: ${theme.surface};
  --text: ${theme.text};
}
* { box-sizing: border-box; margin: 0; padding: 0; }\n\n`;

  const resolvedHtmlBody = applyTokens(htmlBody);
  const resolvedCss = cssHeader + applyTokens(cssCode);
  const resolvedJs = applyTokens(jsCode);

  const singleHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(customTitle)}</title>
  <style>
${resolvedCss}
  </style>
</head>
<body>
${resolvedHtmlBody}
  <script>
${resolvedJs}
  </script>
</body>
</html>`;

  const indexHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(customTitle)}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
${resolvedHtmlBody}
  <script src="script.js"></script>
</body>
</html>`;

  // Análise semântica palavra por palavra + injeção automática de módulos ("com busca", "com avaliações", "sem sombra", etc.)
  const parsed = parsePortugueseSentence(db, prompt);
  const baseFiles: GeneratedFiles = {
    singleHtml,
    indexHtml,
    styleCss: resolvedCss,
    scriptJs: resolvedJs,
  };
  const injected = injectFeatureModulesIntoFiles(
    db,
    baseFiles,
    parsed.includeFeatures,
    parsed.excludeFeatures,
    parsed.styleMods
  );
  if (injected.addedTitles.length) {
    includedModules.push(...injected.addedTitles.map((t) => `Módulo: ${t}`));
  }

  const confidence =
    strategy === 'custom_domain'
      ? 78
      : Math.min(99, Math.max(82, Math.round(70 + topScore * 0.85)));
  const elapsedMs = Math.max(1, Math.round(performance.now() - t0));

  // Constrói o passo a passo transparente do Sistema de Pensamento
  const meaningfulTokens = tokens.filter((t) => !STOPWORDS.has(t.normalized) || t.intent);
  const semanticDetails = meaningfulTokens.length
    ? meaningfulTokens
        .map((t) => `"${t.raw}" → ${describeIntent(t.intent, domainNames)}${t.isFuzzyMatch ? ' (correspondência próxima)' : ''}`)
        .join(' · ')
    : 'Nenhuma palavra-chave específica além dos termos estruturais.';

  const extrasNote =
    injected.addedTitles.length || injected.removedNotes.length
      ? ` ${injected.addedTitles.length ? `Recursos "com ..." adicionados: ${injected.addedTitles.join(', ')}.` : ''}${injected.removedNotes.length ? ` Exclusões "sem ...": ${injected.removedNotes.join(', ')}.` : ''}`
      : '';

  const thinkingSteps: ThinkingStep[] = [
    {
      step: 1,
      title: 'Análise palavra por palavra (português)',
      detail: parsed.summaryLine,
    },
    {
      step: 2,
      title: 'Significado no dicionário local (.db)',
      detail: semanticDetails,
    },
    {
      step: 3,
      title: 'Escolha da arquitetura e paleta',
      detail: `${decisionReason} Tema aplicado: ${theme.name} (${theme.primary} / ${theme.isDark ? 'escuro' : 'claro'}).`,
    },
    {
      step: 4,
      title: 'Recursos e sprites SVG/Base64',
      detail: `${includedAssets.length ? `Sprites embutidos em código puro: ${includedAssets.join(', ')}.` : 'Layout limpo focado em tipografia e interação.'} Módulo principal: ${widgetSummary}.${extrasNote}`,
    },
    {
      step: 5,
      title: 'Montagem final do código',
      detail: `Apliquei ${rules.length} etapas HTML do banco em modo ${effectiveMode === 'single' ? 'arquivo único (index.html)' : 'arquivos separados (index.html, style.css, script.js)'} em ${elapsedMs} ms.`,
    },
  ];

  const plan: GenerationPlan = {
    originalPrompt: prompt,
    expandedPrompt,
    detectedTokens: tokens,
    blueprintId: chosenBpId,
    blueprintTitle,
    theme,
    includedModules,
    includedAssets,
    withSound,
    withStorage,
    appliedHtmlRules: rules.map((r) => ({
      stepOrder: r.step_order,
      title: r.title,
      ruleKey: r.rule_key,
    })),
    customTitle,
    mode: effectiveMode,
    confidence,
    elapsedMs,
    thinkingSteps,
  };

  return {
    plan,
    files: injected.files,
  };
}
