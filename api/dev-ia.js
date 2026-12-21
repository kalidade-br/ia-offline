// API Vercel Serverless — POST /api/dev-ia.js (e /api/dev-ia)
// 100% offline/gratuita — zero chaves externas ou APIs pagas.
import { processDevIaRequest, SCRIPT_TEMPLATES } from './_devIaCore.js';

const MAX_BODY_BYTES = 8 * 1024 * 1024; // 8 MB (suporta HTMLs grandes de 1MB+ com Base64)

function setHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    if (req.body.length > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    return JSON.parse(req.body);
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  setHeaders(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === 'GET') {
    res.statusCode = 200;
    res.end(
      JSON.stringify(
        {
          ok: true,
          name: 'Forja Dev IA API',
          engine: 'forja-dev-ia-offline-v2',
          method: 'POST',
          endpoint: '/api/dev-ia.js',
          scriptsAvailable: SCRIPT_TEMPLATES.length,
          usage: {
            prompt: 'coloque vida ilimitada, muda o fundo pra preto e troca o texto "Jogar" para "Começar"',
            code: '<!doctype html><html><body><script>let lives = 3;</script></body></html>',
            filename: 'jogo.html',
            action: 'auto | review | patch | script | bookmarklet',
          },
          examples: [
            'cria um javascript que ao executar na página ele baixa um mp4 da página',
            'cria um javascript que baixa o html da página',
            'revisa esse código e corrige os avisos',
          ],
        },
        null,
        2
      )
    );
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Use método POST (ou GET para documentação).' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'Corpo JSON inválido. Envie um objeto { prompt, code, filename }.' }));
      return;
    }

    const prompt = typeof body.prompt === 'string' ? body.prompt.slice(0, 8000) : '';
    const code = typeof body.code === 'string' ? body.code : '';
    const filename = typeof body.filename === 'string' ? body.filename.slice(0, 120) : 'index.html';
    const action = typeof body.action === 'string' ? body.action : 'auto';

    if (code.length > MAX_BODY_BYTES) {
      res.statusCode = 413;
      res.end(JSON.stringify({ ok: false, error: 'Código excede o limite de 8 MB.' }));
      return;
    }

    const result = processDevIaRequest({ prompt, code, filename, action });
    res.statusCode = result.ok ? 200 : 400;
    res.end(JSON.stringify(result));
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === 'PAYLOAD_TOO_LARGE') {
      res.statusCode = 413;
      res.end(JSON.stringify({ ok: false, error: 'Payload excede o limite máximo de 8 MB.' }));
      return;
    }
    if (msg === 'INVALID_JSON') {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'JSON malformado no corpo da requisição.' }));
      return;
    }
    res.statusCode = 500;
    res.end(JSON.stringify({ ok: false, error: 'Erro interno ao processar requisição.' }));
  }
}
