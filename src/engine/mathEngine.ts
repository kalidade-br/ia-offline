import { normalizePt } from './sqliteStore';

export interface MathResult {
  expression: string;
  answerText: string;
  steps: string;
}

const PT_NUMBERS: Record<string, number> = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12,
  treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16,
  dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30,
  quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80,
  noventa: 90, cem: 100, cento: 100, mil: 1000,
};

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return 'indefinido';
  if (Math.abs(n - Math.round(n)) < 1e-9) return Math.round(n).toLocaleString('pt-BR');
  return Number(n.toFixed(6)).toLocaleString('pt-BR', { maximumFractionDigits: 6 });
}

function parsePtNum(raw: string): number | null {
  const clean = normalizePt(raw).replace(/\s+/g, '');
  if (PT_NUMBERS[clean] !== undefined) return PT_NUMBERS[clean];
  // Trata vírgula decimal brasileira (ex.: 3,5 -> 3.5)
  const normalized = clean.includes(',') && !clean.includes('.')
    ? clean.replace(',', '.')
    : clean.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const val = Number(normalized);
  return Number.isFinite(val) ? val : null;
}

function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  const lim = Math.floor(Math.sqrt(n));
  for (let i = 3; i <= lim; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

// Parser recursivo descendente seguro (zero eval / zero Function!)
function safeEvalExpression(expr: string): number | null {
  const s = expr.replace(/\s+/g, '');
  if (!s || !/^[0-9+\-*/^().%]+$/.test(s)) return null;
  let pos = 0;

  const parsePrimary = (): number => {
    if (s[pos] === '(') {
      pos++;
      const v = parseAddSub();
      if (s[pos] !== ')') throw new Error('Parêntese ausente');
      pos++;
      return v;
    }
    if (s[pos] === '+' || s[pos] === '-') {
      const sign = s[pos++] === '-' ? -1 : 1;
      return sign * parsePrimary();
    }
    const start = pos;
    while (pos < s.length && /[0-9.]/.test(s[pos])) pos++;
    if (start === pos) throw new Error('Número esperado');
    let num = Number(s.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Número inválido');
    if (s[pos] === '%') {
      pos++;
      num = num / 100;
    }
    return num;
  };

  const parsePow = (): number => {
    let base = parsePrimary();
    if (s[pos] === '^') {
      pos++;
      base = Math.pow(base, parsePow());
    }
    return base;
  };

  const parseMulDiv = (): number => {
    let left = parsePow();
    while (pos < s.length && (s[pos] === '*' || s[pos] === '/')) {
      const op = s[pos++];
      const right = parsePow();
      if (op === '*') left *= right;
      else {
        if (right === 0) throw new Error('Divisão por zero');
        left /= right;
      }
    }
    return left;
  };

  const parseAddSub = (): number => {
    let left = parseMulDiv();
    while (pos < s.length && (s[pos] === '+' || s[pos] === '-')) {
      const op = s[pos++];
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  try {
    const result = parseAddSub();
    if (pos !== s.length || !Number.isFinite(result)) return null;
    return result;
  } catch {
    return null;
  }
}

export function trySolveMathOrUnit(raw: string): MathResult | null {
  const norm = normalizePt(raw);

  // Não confunde pedidos de criação de app/site ("faz uma calculadora", "faz treino de tabuada")
  if (/\b(site|app|aplicativo|jogo|html|css|js|pagina|tela)\b/.test(norm)) return null;
  if (/^(faz|cria|gera|monta)\s+(um|uma)\s+tabuada\b/.test(norm)) return null;

  // 1. Tabuada ("tabuada do 7")
  const tabMatch = norm.match(/\btabuada\s+(?:do|de)\s+(\d+)/);
  if (tabMatch) {
    const n = Number(tabMatch[1]);
    if (Number.isFinite(n) && Math.abs(n) <= 1000) {
      const lines = Array.from({ length: 10 }, (_, i) => `${n} × ${i + 1} = ${fmtNum(n * (i + 1))}`);
      return {
        expression: `Tabuada do ${n}`,
        answerText: `**Tabuada do ${n}:**\n${lines.join('\n')}`,
        steps: `Multiplicação direta de ${n} por 1 até 10.`,
      };
    }
  }

  // 2. Número primo / par ou ímpar
  const primeMatch = norm.match(/(-?\d+)\s+(?:e|eh)\s+primo/);
  if (primeMatch) {
    const n = Number(primeMatch[1]);
    const p = isPrime(n);
    return {
      expression: `${n} é primo?`,
      answerText: p
        ? `Sim! **${n}** é um número primo (só é divisível por 1 e por ele mesmo).`
        : `Não. **${n}** não é um número primo.`,
      steps: `Teste de divisibilidade até √${Math.abs(n)}.`,
    };
  }
  const parMatch = norm.match(/(-?\d+)\s+(?:e|eh)\s+(?:par|impar)/);
  if (parMatch) {
    const n = Number(parMatch[1]);
    return {
      expression: `${n} par ou ímpar`,
      answerText: `O número **${n}** é **${Math.abs(n) % 2 === 0 ? 'par' : 'ímpar'}**.`,
      steps: `Resto da divisão ${n} % 2 = ${Math.abs(n) % 2}.`,
    };
  }

  // 3. Porcentagem ("20% de 150")
  const pctMatch = norm.match(/(\d+(?:[.,]\d+)?)\s*%\s*de\s*(\d+(?:[.,]\d+)?)/);
  if (pctMatch) {
    const pct = parsePtNum(pctMatch[1]);
    const base = parsePtNum(pctMatch[2]);
    if (pct !== null && base !== null) {
      const res = (pct / 100) * base;
      return {
        expression: `${pct}% de ${base}`,
        answerText: `**${fmtNum(pct)}%** de **${fmtNum(base)}** = **${fmtNum(res)}**.`,
        steps: `Cálculo: (${pct} ÷ 100) × ${base} = ${fmtNum(res)}.`,
      };
    }
  }

  // 4. Raiz quadrada / dobro / triplo / metade / fatorial / quadrado
  const sqrtMatch = norm.match(/raiz(?:\s+quadrada)?\s+(?:de\s+)?(\d+(?:[.,]\d+)?)/);
  if (sqrtMatch) {
    const n = parsePtNum(sqrtMatch[1]);
    if (n !== null && n >= 0) {
      return {
        expression: `√${n}`,
        answerText: `A raiz quadrada de **${fmtNum(n)}** é **${fmtNum(Math.sqrt(n))}**.`,
        steps: `Math.sqrt(${n}) = ${fmtNum(Math.sqrt(n))}.`,
      };
    }
  }
  const dblMatch = norm.match(/\b(dobro|triplo|metade)\s+de\s+(\d+(?:[.,]\d+)?)/);
  if (dblMatch) {
    const n = parsePtNum(dblMatch[2]);
    if (n !== null) {
      const res = dblMatch[1] === 'dobro' ? n * 2 : dblMatch[1] === 'triplo' ? n * 3 : n / 2;
      return {
        expression: `${dblMatch[1]} de ${n}`,
        answerText: `O **${dblMatch[1]} de ${fmtNum(n)}** é **${fmtNum(res)}**.`,
        steps: `Operação direta sobre ${n} → ${fmtNum(res)}.`,
      };
    }
  }
  const sqMatch = norm.match(/(\d+(?:[.,]\d+)?)\s+ao\s+quadrado/);
  if (sqMatch) {
    const n = parsePtNum(sqMatch[1]);
    if (n !== null) {
      return {
        expression: `${n}²`,
        answerText: `**${fmtNum(n)}²** = **${fmtNum(n * n)}**.`,
        steps: `${n} × ${n} = ${fmtNum(n * n)}.`,
      };
    }
  }
  const powMatch = norm.match(/(\d+(?:[.,]\d+)?)\s+elevado\s+(?:a|ao)\s+(\d+(?:[.,]\d+)?)/);
  if (powMatch) {
    const b = parsePtNum(powMatch[1]);
    const e = parsePtNum(powMatch[2]);
    if (b !== null && e !== null && Math.abs(e) <= 100) {
      const res = Math.pow(b, e);
      return {
        expression: `${b}^${e}`,
        answerText: `**${fmtNum(b)}^${fmtNum(e)}** = **${fmtNum(res)}**.`,
        steps: `Potenciação ${b} elevado a ${e}.`,
      };
    }
  }
  const fatMatch = norm.match(/fatorial\s+(?:de\s+)?(\d+)/);
  if (fatMatch) {
    const n = Number(fatMatch[1]);
    if (n >= 0 && n <= 20) {
      let f = 1;
      for (let i = 2; i <= n; i++) f *= i;
      return {
        expression: `${n}!`,
        answerText: `**${n}! (fatorial de ${n})** = **${fmtNum(f)}**.`,
        steps: `Produto de 1 até ${n}.`,
      };
    }
  }

  // 5. Conversões determinísticas de unidade
  const unitMatch = norm.match(/(\d+(?:[.,]\d+)?)\s*(km|quilometros?|m|metros?|cm|centimetros?|kg|quilos?|g|gramas?|l|litros?|ml|c|celsius|graus?|f|fahrenheit|h|horas?|min|minutos?|s|seg|segundos?|dias?)\s+(?:em|para|pra)\s+(km|quilometros?|m|metros?|cm|centimetros?|kg|quilos?|g|gramas?|l|litros?|ml|c|celsius|graus?|f|fahrenheit|h|horas?|min|minutos?|s|seg|segundos?|dias?)/);
  if (unitMatch) {
    const v = parsePtNum(unitMatch[1]);
    const uNorm = (u: string) => {
      if (u.startsWith('km') || u.startsWith('quilo') && u.includes('m')) return 'km';
      if (u === 'm' || u.startsWith('metro')) return 'm';
      if (u === 'cm' || u.startsWith('cent')) return 'cm';
      if (u === 'kg' || u.startsWith('quilo')) return 'kg';
      if (u === 'g' || u.startsWith('gram')) return 'g';
      if (u === 'l' || u.startsWith('litro')) return 'l';
      if (u === 'ml') return 'ml';
      if (u === 'c' || u.startsWith('cels') || u.startsWith('grau')) return 'c';
      if (u === 'f' || u.startsWith('fahr')) return 'f';
      if (u === 'h' || u.startsWith('hora')) return 'h';
      if (u.startsWith('min')) return 'min';
      if (u === 's' || u.startsWith('seg')) return 's';
      if (u.startsWith('dia')) return 'dia';
      return u;
    };
    if (v !== null) {
      const from = uNorm(unitMatch[2]);
      const to = uNorm(unitMatch[3]);
      let res: number | null = null;
      const key = `${from}->${to}`;
      const factors: Record<string, number> = {
        'km->m': 1000, 'm->km': 0.001, 'm->cm': 100, 'cm->m': 0.01, 'km->cm': 100000, 'cm->km': 0.00001,
        'kg->g': 1000, 'g->kg': 0.001,
        'l->ml': 1000, 'ml->l': 0.001,
        'h->min': 60, 'min->h': 1 / 60, 'h->s': 3600, 's->h': 1 / 3600, 'min->s': 60, 's->min': 1 / 60,
        'dia->h': 24, 'h->dia': 1 / 24, 'dia->min': 1440,
      };
      if (factors[key] !== undefined) res = v * factors[key];
      else if (key === 'c->f') res = (v * 9) / 5 + 32;
      else if (key === 'f->c') res = ((v - 32) * 5) / 9;

      if (res !== null) {
        return {
          expression: `${v} ${from} → ${to}`,
          answerText: `**${fmtNum(v)} ${from}** equivalem a **${fmtNum(res)} ${to}**.`,
          steps: `Conversão exata (${from} para ${to}).`,
        };
      }
    }
  }

  // 6. Expressão matemática direta ou em português ("quanto é dois mais dois", "15 * 8", "calcula (5+5)*3")
  let expr = norm
    .replace(/^(quanto\s+(?:e|eh|da|daria|fica)|calcule?|calcular|resolva?|soma|qual\s+(?:e|eh)\s+o\s+resultado\s+de)\s+/g, '')
    .replace(/\b(dividido\s+por|sobre)\b/g, '/')
    .replace(/\b(multiplicado\s+por|vezes)\b/g, '*')
    .replace(/\bmais\b/g, '+')
    .replace(/\bmenos\b/g, '-')
    .replace(/[×]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/(\d)\s*x\s*(\d)/g, '$1*$2')
    .replace(/\?/g, '')
    .trim();

  // Converte números por extenso quando houver operador
  if (/[+\-*/^]/.test(expr)) {
    expr = expr.replace(/\b[a-z]+\b/g, (w) =>
      PT_NUMBERS[w] !== undefined ? String(PT_NUMBERS[w]) : w
    );
    // Troca vírgula decimal brasileira
    expr = expr.replace(/(\d),(\d)/g, '$1.$2');
    const cleanExpr = expr.replace(/\s+/g, '');
    if (/^[0-9+\-*/^().%]+$/.test(cleanExpr) && /[+\-*/^]/.test(cleanExpr) && /\d/.test(cleanExpr)) {
      const value = safeEvalExpression(cleanExpr);
      if (value !== null) {
        return {
          expression: cleanExpr,
          answerText: `**${cleanExpr}** = **${fmtNum(value)}**.`,
          steps: `Expressão avaliada pelo parser matemático seguro local (sem eval).`,
        };
      }
    }
  }

  return null;
}
