# Forja — Gerador de Código Offline com Banco `.db`

Aplicação web **100% estática e offline** em português (sem chaves de API e sem backend), pronta para publicar na **Vercel (`*.vercel.app`)**.

## Publicar na Vercel (`vercel.app`)

### Opção 1: Pelo GitHub (recomendado)
1. Envie este repositório para o seu GitHub.
2. Acesse [vercel.com/new](https://vercel.com/new) e importe o repositório.
3. A Vercel detecta automaticamente o `vercel.json` e o framework **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Variáveis de ambiente:** nenhuma necessária.
4. Clique em **Deploy**.

### Opção 2: Pela CLI da Vercel
```bash
npm install
npx vercel --prod
```

## O que já está configurado para a Vercel
- `vercel.json`: cabeçalhos corretos para `/forjadb_pt.db.gz` (`application/gzip`), `/sql-wasm-browser.wasm` (`application/wasm`), cache imutável para `/assets/*`, segurança básica e rewrite SPA.
- `.vercelignore`: evita enviar arquivos pesados ou desnecessários no deploy via CLI.
- `public/forjadb_pt.db.gz`: banco SQLite compactado (**~8,56 MB** transferidos, descompactado localmente no navegador para **~44,24 MB** em memória) com rede neural profunda real (**1.083.792 parâmetros** · Int8 · 16 classes), **261.715 palavras PT-BR**, **134 gírias/abreviações/typos**, **159 sinônimos de intenção**, semântica palavra por palavra, morfologia e **21 módulos** interativos.
- `public/sql-wasm-browser.wasm`: módulo WebAssembly do `sql.js`.
- `public/favicon.svg` e `public/robots.txt`.

## Scripts úteis
- `npm run dev` — servidor de desenvolvimento local (porta 3000).
- `npm run build` — gera a pasta `dist/` pronta para produção.
- `npm run preview` — pré-visualiza a pasta `dist/` localmente.
- `npm run build:db` — reconstrói `public/forjadb_pt.db.gz` a partir dos scripts em `scripts/`.
