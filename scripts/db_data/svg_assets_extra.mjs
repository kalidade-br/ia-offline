// 12 sprites vetoriais adicionais em SVG inline e Base64 Data URI
// para cobrir domínios como gamer, bom dia, boa noite, academia, pet shop,
// futebol, música, confeitaria, carros, livros, fotografia e viagens.

function toBase64DataUri(svg) {
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf-8').toString('base64')}`;
}

const gamepadSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M16 20h32c7 0 11 6 12 16l1 8c.6 5-3 9-7.5 9-3 0-5.4-1.6-7.2-4.2L42 42H22l-4.3 6.8C15.9 51.4 13.5 53 10.5 53 6 53 2.4 49 3 44l1-8c1-10 5-16 12-16z" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/><path d="M18 28v10M13 33h10" stroke="#e2e8f0" stroke-width="3.5" stroke-linecap="round"/><circle cx="44" cy="29" r="2.8" fill="#22c55e"/><circle cx="49" cy="34" r="2.8" fill="#ef4444"/><circle cx="39" cy="34" r="2.8" fill="#38bdf8"/><circle cx="44" cy="39" r="2.8" fill="#facc15"/></svg>`;

const sunMorningSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><g stroke="#f59e0b" stroke-width="4" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="58"/><line x1="6" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="58" y2="32"/><line x1="13.6" y1="13.6" x2="19.3" y2="19.3"/><line x1="44.7" y1="44.7" x2="50.4" y2="50.4"/><line x1="50.4" y1="13.6" x2="44.7" y2="19.3"/><line x1="19.3" y1="44.7" x2="13.6" y2="50.4"/></g><circle cx="32" cy="32" r="14" fill="#fbbf24" stroke="#f59e0b" stroke-width="2.5"/><circle cx="27" cy="27" r="4" fill="#fef3c7" opacity="0.7"/></svg>`;

const moonNightSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M44 40A18 18 0 0 1 24 14a18 18 0 1 0 26 26 17.8 17.8 0 0 1-6 0z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><circle cx="44" cy="18" r="2.2" fill="#fde047"/><circle cx="52" cy="27" r="1.8" fill="#fef08a"/><circle cx="36" cy="12" r="1.6" fill="#fef9c3"/></svg>`;

const dumbbellSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect x="18" y="29" width="28" height="6" rx="2" fill="#475569"/><rect x="11" y="18" width="8" height="28" rx="3" fill="#0f172a"/><rect x="45" y="18" width="8" height="28" rx="3" fill="#0f172a"/><rect x="5" y="22" width="6" height="20" rx="2" fill="#2563eb"/><rect x="53" y="22" width="6" height="20" rx="2" fill="#2563eb"/></svg>`;

const pawPetSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><ellipse cx="18" cy="24" rx="5.5" ry="7" fill="#ea580c"/><ellipse cx="28" cy="16" rx="5.5" ry="7.5" fill="#ea580c"/><ellipse cx="40" cy="16" rx="5.5" ry="7.5" fill="#ea580c"/><ellipse cx="49" cy="25" rx="5.5" ry="7" fill="#ea580c"/><path d="M21 38c0-6 5-11 11-11s11 5 11 11c0 6 5 9 4 14-1 4-5 5-9 3-3-1.5-9-1.5-12 0-4 2-8 1-9-3-1-5 4-8 4-14z" fill="#ea580c"/></svg>`;

const soccerBallSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="24" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/><polygon points="32,22 41,28 38,39 26,39 23,28" fill="#0f172a"/><line x1="32" y1="22" x2="32" y2="8" stroke="#0f172a" stroke-width="2.2"/><line x1="41" y1="28" x2="54" y2="23" stroke="#0f172a" stroke-width="2.2"/><line x1="38" y1="39" x2="47" y2="51" stroke="#0f172a" stroke-width="2.2"/><line x1="26" y1="39" x2="17" y2="51" stroke="#0f172a" stroke-width="2.2"/><line x1="23" y1="28" x2="10" y2="23" stroke="#0f172a" stroke-width="2.2"/></svg>`;

const musicNoteSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M24 44V16l26-6v28" fill="none" stroke="#4f46e5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="46" r="8" fill="#4f46e5"/><circle cx="44" cy="40" r="8" fill="#6366f1"/></svg>`;

const cakeSliceSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><polygon points="10,28 54,18 54,50 10,50" fill="#fef3c7" stroke="#92400e" stroke-width="2.2"/><rect x="10" y="36" width="44" height="5" fill="#f472b6"/><path d="M10 28l44-10v8l-44 8z" fill="#ec4899"/><circle cx="38" cy="18" r="6" fill="#dc2626"/><path d="M38 12c0-3 3-5 6-5" fill="none" stroke="#16a34a" stroke-width="2.5"/></svg>`;

const carSportSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M8 38l6-14c2-4 6-6 11-6h16c5 0 9 3 12 8l5 12v8H8z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/><path d="M18 30l4-8h18l5 8z" fill="#bae6fd"/><circle cx="20" cy="46" r="7" fill="#0f172a"/><circle cx="20" cy="46" r="3" fill="#cbd5e1"/><circle cx="46" cy="46" r="7" fill="#0f172a"/><circle cx="46" cy="46" r="3" fill="#cbd5e1"/></svg>`;

const bookOpenSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M8 16c10-2 18 0 24 6 6-6 14-8 24-6v34c-10-2-18 0-24 6-6-6-14-8-24-6z" fill="#f8fafc" stroke="#1d4ed8" stroke-width="2.5" stroke-linejoin="round"/><line x1="32" y1="22" x2="32" y2="56" stroke="#1d4ed8" stroke-width="2.5"/><line x1="14" y1="26" x2="26" y2="29" stroke="#94a3b8" stroke-width="2"/><line x1="14" y1="34" x2="26" y2="37" stroke="#94a3b8" stroke-width="2"/><line x1="50" y1="26" x2="38" y2="29" stroke="#94a3b8" stroke-width="2"/><line x1="50" y1="34" x2="38" y2="37" stroke="#94a3b8" stroke-width="2"/></svg>`;

const cameraSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M8 22h11l4-7h18l4 7h11a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V25a3 3 0 0 1 3-3z" fill="#334155"/><circle cx="32" cy="36" r="11" fill="#0f172a" stroke="#e2e8f0" stroke-width="2.5"/><circle cx="32" cy="36" r="5" fill="#38bdf8"/><circle cx="48" cy="28" r="2.5" fill="#facc15"/></svg>`;

const planeTripSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M8 38l16-4 14-20 7 2-8 18 16 2 5-6 4 2-4 12 4 4-4 2-7-4-14 2-8 10-5-1 4-11-16-2z" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

export const EXTRA_SVG_ASSETS = [
  ['gamepad_icon', 'Controle Gamer', 'Jogos', 'gamer controle videogame esports jogar joystick', 64, 64, gamepadSvg, 'Controle gamer vetorial ideal para portais de jogos e streaming.'],
  ['sun_morning', 'Sol da Manhã', 'Natureza', 'bom dia sol manha cafe energia motivacao', 64, 64, sunMorningSvg, 'Sol radiante em SVG para páginas de bom dia e clima.'],
  ['moon_night', 'Lua e Estrelas', 'Natureza', 'boa noite lua sono calma descanso estrelas', 64, 64, moonNightSvg, 'Lua crescente com estrelas para páginas de boa noite.'],
  ['dumbbell_fit', 'Haltere Fitness', 'Esportes', 'academia treino musculacao fitness saude peso', 64, 64, dumbbellSvg, 'Ícone de haltere para sites de academia e treinos.'],
  ['paw_pet', 'Patinha Pet', 'Animais', 'pet dog cachorro gato veterinario petshop patinha', 64, 64, pawPetSvg, 'Patinha vetorial para pet shops e clínicas veterinárias.'],
  ['soccer_ball', 'Bola de Futebol', 'Esportes', 'futebol bola esporte gol time campeonato', 64, 64, soccerBallSvg, 'Bola clássica em SVG para páginas esportivas.'],
  ['music_note', 'Nota Musical', 'Áudio', 'musica som playlist banda cantor podcast', 64, 64, musicNoteSvg, 'Nota musical dupla para sites de música e rádios.'],
  ['cake_slice', 'Fatia de Bolo', 'Comida', 'bolo doce confeitaria padaria aniversario festa', 64, 64, cakeSliceSvg, 'Fatia de bolo ilustrada em SVG para confeitarias e festas.'],
  ['car_sport', 'Carro Esportivo', 'Transporte', 'carro auto veiculo oficina mecanica corrida', 64, 64, carSportSvg, 'Carro esportivo em vetor SVG leve.'],
  ['book_open', 'Livro Aberto', 'Educação', 'livro escola curso leitura estudo biblioteca', 64, 64, bookOpenSvg, 'Livro aberto vetorial para educação e blogs.'],
  ['camera_lens', 'Câmera Fotográfica', 'Criativo', 'foto fotografia camera video estudio ensaio', 64, 64, cameraSvg, 'Câmera em SVG para portfólios de fotografia.'],
  ['plane_trip', 'Avião de Viagem', 'Viagens', 'viagem turismo voo ferias destino hotel', 64, 64, planeTripSvg, 'Avião vetorial para agências e roteiros de viagem.'],
].map(([key, name, cat, kw, w, h, svg, desc]) => ({
  asset_key: key,
  display_name: name,
  category: cat,
  keywords: kw,
  width: w,
  height: h,
  svg_markup: svg,
  data_uri_base64: toBase64DataUri(svg),
  description: desc,
}));
