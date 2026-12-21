// Busca resumos reais da Wikipédia PT-BR para enriquecer offline o modelo kali-chat-100m.db
// Inclui: Ciências, Matemática, História Antiga e Atual, Famosos, Cantores, Atletas,
// Comunidades, Redes Sociais, Subculturas, Cinema, Séries, Animes, Games e Cultura Pop.
// Uso: node scripts/fetch_kali_wikipedia_pack.mjs

import fs from 'node:fs';
import path from 'node:path';

const TOPICS = [
  // ===================== EXPANSÃO 3: CANTORES, BANDAS & MÚSICOS (BRASIL — ANTIGOS & ATUAIS) =====================
  'Anitta', 'Marília Mendonça', 'Gusttavo Lima', 'Ivete Sangalo', 'Roberto Carlos (cantor)',
  'Rita Lee', 'Cazuza', 'Renato Russo', 'Legião Urbana', 'Charlie Brown Jr.', 'Chorão (cantor)',
  'Racionais MC\'s', 'Mano Brown', 'Emicida', 'Djonga', 'Sabotage (rapper)', 'Criolo (cantor)',
  'Ludmilla', 'Pabllo Vittar', 'Luísa Sonza', 'Iza (cantora)', 'Gloria Groove', 'Jão',
  'Zeca Pagodinho', 'Martinho da Vila', 'Beth Carvalho', 'Alcione (cantora)', 'Péricles (cantor)',
  'Thiaguinho', 'Djavan', 'Milton Nascimento', 'Marisa Monte', 'Seu Jorge', 'Alceu Valença',
  'Zé Ramalho', 'Fagner', 'Dominguinhos', 'Wesley Safadão', 'Luan Santana', 'Jorge & Mateus',
  'Henrique & Juliano', 'Zé Neto & Cristiano', 'Chitãozinho & Xororó', 'Zezé Di Camargo & Luciano',
  'Bruno & Marrone', 'Sérgio Reis', 'Almir Sater', 'Raul Seixas', 'Tim Maia', 'Cássia Eller',
  'Nando Reis', 'Jorge Ben Jor', 'Ney Matogrosso', 'Gal Costa', 'Maria Bethânia', 'Nara Leão',
  'João Gilberto', 'Pixinguinha', 'Heitor Villa-Lobos', 'Chiquinha Gonzaga', 'Noel Rosa',
  'Clara Nunes', 'Belchior', 'Mamonas Assassinas', 'Skank', 'Capital Inicial', 'Titãs (banda)',
  'Os Paralamas do Sucesso', 'Barão Vermelho', 'Engenheiros do Hawaii', 'Sepultura', 'Angra (banda)',
  'O Rappa', 'Natiruts', 'Pitty', 'Alok', 'Vintage Culture', 'Ana Castela', 'Simone Mendes',
  'Maiara & Maraisa', 'João Gomes', 'Matuê', 'MC Kevinho', 'MC Livinho', 'MC Poze do Rodo',
  'Tati Quebra Barraco', 'Claudinho & Buchecha', 'Reginaldo Rossi', 'Odair José', 'Wando',
  'Davi Sacer', 'Aline Barros', 'Fernandinho (cantor)', 'Gabriela Rocha', 'Banda Calypso', 'Joelma',

  // ===================== CANTORES & BANDAS (MUNDO — ANTIGOS & ATUAIS) =====================
  'Taylor Swift', 'Beyoncé', 'Rihanna', 'Lady Gaga', 'Madonna', 'Adele', 'Ariana Grande',
  'Billie Eilish', 'Dua Lipa', 'Katy Perry', 'Miley Cyrus', 'Selena Gomez', 'Britney Spears',
  'Justin Bieber', 'Bruno Mars', 'The Weeknd', 'Ed Sheeran', 'Drake (rapper)', 'Kendrick Lamar',
  'Eminem', 'Kanye West', 'Travis Scott', 'Tupac Shakur', 'The Notorious B.I.G.', 'Snoop Dogg',
  'Jay-Z', '50 Cent', 'Post Malone', 'Bad Bunny', 'Shakira', 'Rosalía', 'J Balvin',
  'Daddy Yankee', 'Karol G', 'BTS', 'Blackpink', 'Stray Kids', 'Psy', 'Lisa (rapper)',
  'Frank Sinatra', 'Elvis Presley', 'Whitney Houston', 'Mariah Carey', 'Celine Dion',
  'Amy Winehouse', 'David Bowie', 'Prince (músico)', 'Elton John', 'Stevie Wonder',
  'Aretha Franklin', 'Bob Dylan', 'John Lennon', 'Paul McCartney', 'George Harrison',
  'Ringo Starr', 'Kurt Cobain', 'Nirvana (banda)', 'Pink Floyd', 'Led Zeppelin', 'AC/DC',
  'Metallica', 'Iron Maiden', 'Guns N\' Roses', 'Bon Jovi', 'Aerosmith', 'The Rolling Stones',
  'The Who', 'Black Sabbath', 'Ozzy Osbourne', 'System of a Down', 'Linkin Park', 'Green Day',
  'Blink-182', 'Red Hot Chili Peppers', 'Foo Fighters', 'Radiohead', 'Coldplay', 'Imagine Dragons',
  'U2', 'Gorillaz', 'Daft Punk', 'Avicii', 'Marshmello', 'Calvin Harris', 'David Guetta',
  'Lana Del Rey', 'Olivia Rodrigo', 'Sabrina Carpenter', 'Harry Styles', 'Doja Cat', 'Nicki Minaj',
  'Cardi B', 'SZA', 'Frank Ocean', 'Tyler, the Creator', 'Mac Miller', 'XXXTentacion', 'Juice WRLD',
  'Antonio Vivaldi', 'Frédéric Chopin', 'Pyotr Ilyich Tchaikovsky', 'Richard Wagner', 'Niccolò Paganini',

  // ===================== FAMOSOS, ATORES, TV, DIRETORES & CRIADORES (BRASIL) =====================
  'Silvio Santos', 'Faustão', 'Xuxa', 'Ana Maria Braga', 'Luciano Huck', 'Celso Portiolli',
  'Gugu Liberato', 'Hebe Camargo', 'Jô Soares', 'Chacrinha', 'Renato Aragão', 'Mussum',
  'Dede Santana', 'Chico Anysio', 'Paulo Gustavo', 'Whindersson Nunes', 'Felipe Neto',
  'Casimiro (streamer)', 'Alanzoka', 'Cellbit', 'AuthenticGames', 'Luva de Pedreiro',
  'Boca Rosa', 'Virginia Fonseca', 'Tatá Werneck', 'Danilo Gentili', 'Fábio Porchat',
  'Marcos Mion', 'Tiago Leifert', 'Galvão Bueno', 'William Bonner', 'Fernanda Montenegro',
  'Fernanda Torres', 'Wagner Moura', 'Rodrigo Santoro', 'Selton Mello', 'Lázaro Ramos',
  'Taís Araújo', 'Bruna Marquezine', 'Paolla Oliveira', 'Juliana Paes', 'Sônia Braga',
  'Grande Otelo', 'Mazzaropi', 'Lima Duarte', 'Tony Ramos', 'Antonio Fagundes', 'Glória Pires',
  'Susana Vieira', 'Laura Cardoso', 'Cauã Reymond', 'Matheus Nachtergaele', 'Seu Jorge',
  'José Padilha', 'Fernando Meirelles', 'Glauber Rocha', 'Walter Salles', 'Kleber Mendonça Filho',
  'Ziraldo', 'Mauricio de Sousa', 'Romero Britto', 'Vik Muniz', 'Gisele Bündchen', 'Adriana Lima',
  'Chico Mendes', 'Irmã Dulce', 'Cândido Rondon', 'Darcy Ribeiro', 'Gilberto Freyre',

  // ===================== FAMOSOS, ATORES, DIRETORES & CRIADORES (MUNDO) =====================
  'Keanu Reeves', 'Leonardo DiCaprio', 'Tom Cruise', 'Brad Pitt', 'Robert Downey Jr.',
  'Johnny Depp', 'Will Smith', 'Morgan Freeman', 'Denzel Washington', 'Samuel L. Jackson',
  'Scarlett Johansson', 'Zendaya', 'Tom Holland', 'Chris Evans', 'Chris Hemsworth',
  'Mark Ruffalo', 'Ryan Reynolds', 'Hugh Jackman', 'Margot Robbie', 'Emma Stone',
  'Emma Watson', 'Daniel Radcliffe', 'Jenna Ortega', 'Millie Bobby Brown', 'Pedro Pascal',
  'Cillian Murphy', 'Joaquin Phoenix', 'Heath Ledger', 'Christian Bale', 'Al Pacino',
  'Robert De Niro', 'Meryl Streep', 'Natalie Portman', 'Anne Hathaway', 'Sandra Bullock',
  'Jackie Chan', 'Bruce Lee', 'Arnold Schwarzenegger', 'Sylvester Stallone', 'Dwayne Johnson',
  'Vin Diesel', 'Jason Statham', 'Jim Carrey', 'Adam Sandler', 'Eddie Murphy', 'Robin Williams',
  'Rowan Atkinson', 'Roberto Gómez Bolaños', 'Marilyn Monroe', 'Audrey Hepburn', 'Charlie Chaplin',
  'Elvis Presley', 'Walt Disney', 'Stan Lee', 'Jack Kirby', 'Hayao Miyazaki', 'Akira Toriyama',
  'Eiichiro Oda', 'Masashi Kishimoto', 'Steven Spielberg', 'Christopher Nolan', 'Quentin Tarantino',
  'Martin Scorsese', 'James Cameron', 'Tim Burton', 'Stanley Kubrick', 'Alfred Hitchcock',
  'George Lucas', 'Peter Jackson', 'MrBeast', 'PewDiePie', 'Markiplier', 'Ibai Llanos',
  'Oprah Winfrey', 'Kim Kardashian', 'Kylie Jenner', 'Paris Hilton', 'Elon Musk', 'Jeff Bezos',
  'Mark Zuckerberg', 'Sam Altman', 'Jensen Huang', 'Sundar Pichai', 'Satya Nadella', 'Warren Buffett',

  // ===================== ATLETAS, ESPORTES & LENDAS (ANTIGOS & ATUAIS) =====================
  'Cristiano Ronaldo', 'Lionel Messi', 'Neymar', 'Kylian Mbappé', 'Vinícius Júnior', 'Erling Haaland',
  'Ronaldinho Gaúcho', 'Ronaldo Nazário', 'Romário', 'Zico', 'Garrincha', 'Sócrates (futebolista)',
  'Kaká', 'Rivaldo', 'Roberto Carlos (futebolista)', 'Cafu', 'Taffarel', 'Rogério Ceni',
  'Marta (futebolista)', 'Formiga (futebolista)', 'Diego Maradona', 'Johan Cruyff', 'Zinedine Zidane',
  'Thierry Henry', 'Andrés Iniesta', 'Xavi', 'Luka Modrić', 'Robert Lewandowski', 'Mohamed Salah',
  'Michael Jordan', 'LeBron James', 'Kobe Bryant', 'Stephen Curry', 'Shaquille O\'Neal',
  'Magic Johnson', 'Larry Bird', 'Oscar Schmidt', 'Hortência Marcari', 'Muhammad Ali',
  'Mike Tyson', 'Floyd Mayweather Jr.', 'Anderson Silva', 'Charles Oliveira', 'José Aldo',
  'Amanda Nunes', 'Acelino Freitas', 'Conor McGregor', 'Usain Bolt', 'Michael Phelps',
  'Simone Biles', 'Rebeca Andrade', 'Rayssa Leal', 'Gabriel Medina', 'Ítalo Ferreira',
  'Gustavo Kuerten', 'Novak Djokovic', 'Roger Federer', 'Rafael Nadal', 'Serena Williams',
  'Lewis Hamilton', 'Max Verstappen', 'Michael Schumacher', 'Nelson Piquet', 'Emerson Fittipaldi',
  'Rubens Barrichello', 'Felipe Massa', 'Giba (voleibolista)', 'Bernardinho', 'Sheilla Castro',
  'César Cielo', 'Isaquias Queiroz', 'Daiane dos Santos', 'Bia Haddad Maia',

  // ===================== COMUNIDADES, REDES SOCIAIS, FANDOMS & SUBCULTURAS (ANTIGAS & ATUAIS) =====================
  'Reddit', 'Discord', 'YouTube', 'TikTok', 'Instagram', 'WhatsApp', 'Twitch',
  'Twitter', 'Facebook', 'Orkut', 'MSN Messenger', 'ICQ', 'MySpace', 'Tumblr',
  'Pinterest', 'Snapchat', 'Telegram', 'LinkedIn', 'GitHub', 'Stack Overflow', 'Wikipédia',
  'Fandom', 'Cultura pop', 'Otaku', 'Cosplay', 'Nerd', 'Geek', 'Esporte eletrônico',
  'K-pop', 'Hip-hop', 'Punk', 'Grunge', 'Emo', 'Subcultura gótica', 'Hippie', 'Beatnik',
  'Cultura skatista', 'Cultura hacker', 'Software livre', 'Movimento Maker', 'RPG de mesa',
  'Dungeons & Dragons', 'Speedrun', 'Creepypasta', 'Meme da internet', 'Viral (internet)',
  'Streaming', 'Podcast', 'Influenciador digital', 'YouTuber', 'VTuber', 'Cyberpunk',
  'Steampunk', 'Vaporwave', 'Lo-fi', 'Cosmopolitismo', 'Criptomoeda', 'Metaverso',
  'LGBT', 'Comunidade surda', 'Língua brasileira de sinais', 'Braille', 'Neurodiversidade',
  'Autismo', 'TDAH', 'Feminismo', 'Movimento negro no Brasil', 'Quilombo',
  'Povos indígenas no Brasil', 'Ianomâmi', 'Guarani', 'Tupi', 'Xavante', 'Caiçara',
  'Cultura nordestina', 'Literatura de cordel', 'Repente', 'Cultura gaúcha', 'Cultura caipira',
  'Carnaval do Brasil', 'Escolas de samba', 'Festa junina', 'Bumba meu boi', 'Círio de Nazaré',
  'Frevo', 'Maracatu', 'Forró', 'Axé', 'Pagode', 'Funk carioca', 'Sertanejo', 'Rap no Brasil',
  'Trap', 'Reggae', 'Blues', 'Soul', 'Disco (música)', 'Música eletrônica', 'House music',
  'Techno', 'Heavy metal', 'Indie rock', 'Folk', 'Música country', 'Ópera', 'Música clássica',
  'Candomblé', 'Umbanda', 'Catolicismo', 'Protestantismo', 'Espiritismo', 'Judaísmo',
  'Islamismo', 'Budismo', 'Hinduísmo', 'Xintoísmo', 'Ateísmo', 'Agnosticismo',

  // ===================== HISTÓRIA ANTIGA, ATUAL & GEOPOLÍTICA (COMPLETO) =====================
  'Civilização suméria', 'Babilônia', 'Assíria', 'Fenícia', 'Cartago', 'Hititas',
  'Dinastia Han', 'Dinastia Tang', 'Dinastia Qing', 'Xogunato Tokugawa', 'Período Meiji',
  'Guerra de Troia', 'Peste Negra', 'Grandes Navegações', 'Tratado de Tordesilhas',
  'Guerra dos Trinta Anos', 'Revolução Americana', 'Revolução Haitiana', 'Guerra do Paraguai',
  'Guerra de Canudos', 'Revolta da Vacina', 'Revolta da Chibata', 'Tenentismo',
  'Semana de Arte Moderna', 'Estado Novo (Brasil)', 'Plano Real', 'Impeachment de Fernando Collor',
  'Operação Lava Jato', 'Pandemia de COVID-19', 'Atentados de 11 de setembro de 2001',
  'Crise financeira de 2008', 'Primavera Árabe', 'Brexit', 'Invasão da Ucrânia pela Rússia',
  'Acordo de Paris', 'Objetivos de Desenvolvimento Sustentável', 'Inteligência artificial generativa',
  'ChatGPT', 'SpaceX', 'NASA', 'Organização das Nações Unidas', 'Organização Mundial da Saúde',
  'UNESCO', 'BRICS', 'Mercosul', 'União Europeia', 'OTAN', 'G20', 'Fundo Monetário Internacional',
  'Banco Mundial', 'Direitos humanos', 'Declaração Universal dos Direitos Humanos',
  'República Velha', 'Ditadura', 'Monarquia', 'Parlamentarismo', 'Presidencialismo',
  'Geopolítica', 'Globalização', 'Revolução Digital', 'Guerra de Independência do Brasil',

  // ===================== FILMES, SÉRIES, ANIMES, MANGÁS & GAMES (ANTIGOS & ATUAIS) =====================
  'Game of Thrones', 'Breaking Bad', 'Better Call Saul', 'Stranger Things', 'La Casa de Papel',
  'Round 6', 'The Last of Us (série de televisão)', 'Friends', 'The Office (Estados Unidos)',
  'El Chavo del Ocho', 'Todo Mundo Odeia o Chris', 'The Simpsons', 'Bob Esponja',
  'Adventure Time', 'Rick and Morty', 'Avatar: The Last Airbender', 'Gravity Falls',
  'Peaky Blinders', 'Black Mirror', 'The Boys', 'Arcane', 'The Walking Dead', 'Lost',
  'Kimetsu no Yaiba', 'Jujutsu Kaisen', 'One Piece', 'Attack on Titan', 'Hunter × Hunter',
  'Fullmetal Alchemist', 'Death Note', 'Bleach', 'Cowboy Bebop', 'Saint Seiya',
  'Yu-Gi-Oh!', 'Neon Genesis Evangelion', 'Studio Ghibli', 'Spirited Away', 'My Hero Academia',
  'Spy × Family', 'Chainsaw Man', 'Solo Leveling', 'Tokyo Revengers', 'JoJo\'s Bizarre Adventure',
  'Berserk', 'Sailor Moon', 'Yu Yu Hakusho', 'Inuyasha', 'Akira (filme)',
  'Marvel Comics', 'DC Comics', 'Batman', 'Superman', 'Homem-Aranha', 'Vingadores',
  'Homem de Ferro', 'Capitão América', 'Mulher-Maravilha', 'Coringa', 'X-Men',
  'The Matrix', 'Jurassic Park', 'Titanic (filme de 1997)', 'The Godfather', 'Fight Club',
  'Pulp Fiction', 'Interstellar', 'Inception', 'Avatar (filme)', 'Dune (filme)', 'Barbie (filme)',
  'Oppenheimer (filme)', 'Cidade de Deus (filme)', 'Tropa de Elite', 'O Auto da Compadecida',
  'Central do Brasil', 'Bacurau', 'Ainda Estou Aqui (filme)', 'Vingadores: Ultimato',
  'Red Dead Redemption 2', 'The Witcher 3: Wild Hunt', 'Elden Ring', 'Cyberpunk 2077',
  'Resident Evil', 'Silent Hill', 'Sonic the Hedgehog', 'Crash Bandicoot', 'Donkey Kong',
  'Street Fighter', 'Mortal Kombat', 'Tekken', 'The Legend of Zelda', 'God of War',
  'Grand Theft Auto', 'Grand Theft Auto V', 'Free Fire', 'Roblox', 'League of Legends',
  'Counter-Strike', 'Fortnite', 'Valorant', 'Dota 2', 'Overwatch', 'Call of Duty',
  'Undertale', 'Hollow Knight', 'Terraria', 'Stardew Valley', 'Among Us', 'Brawl Stars',
  'Clash Royale', 'Genshin Impact', 'Dark Souls', 'Shadow of the Colossus', 'Chrono Trigger',
  'Final Fantasy VII', 'Metal Gear Solid', 'Pac-Man', 'Tetris', 'Doom', 'World of Warcraft',
  'Baldur\'s Gate 3', 'Cuphead', 'Celeste (jogo eletrônico)', 'EA Sports FC', 'Rocket League',

  // ===================== TECNOLOGIA, IA, ECONOMIA, CULTURA & CIÊNCIA ATUAL =====================
  'OpenAI', 'Google', 'Apple', 'Microsoft', 'Amazon', 'Meta Platforms', 'Nvidia', 'Tesla, Inc.',
  'Netflix', 'Spotify', 'Nintendo', 'Sony', 'Valve Corporation', 'Epic Games', 'Nubank', 'Mercado Livre',
  'Pix', 'Ethereum', 'NFT', 'Web3', 'Realidade aumentada', 'Internet das coisas', 'Big data',
  'Deep learning', 'Processamento de linguagem natural', 'Modelo de linguagem grande', 'Robô humanoide',
  'Carro autônomo', 'Energia de fusão', 'Edição genética', 'CRISPR', 'Telemedicina', 'Vacina de RNA mensageiro',
  'Buraco de minhoca', 'Matéria escura', 'Energia escura', 'Exoplaneta', 'Multiverso',
  'Teoria das cordas', 'Bóson de Higgs', 'Grande Colisor de Hádrons', 'Paradoxo de Fermi',
  'Carl Friedrich Gauss', 'Leonhard Euler', 'Bernhard Riemann', 'Srinivasa Ramanujan',
  'Évariste Galois', 'Hypatia', 'Katherine Johnson', 'Grace Hopper', 'John von Neumann',
  'Claude Shannon', 'Sigmund Freud', 'Carl Jung', 'Jean Piaget', 'Lev Vygotsky', 'B. F. Skinner',
  'Simone de Beauvoir', 'Friedrich Nietzsche', 'Immanuel Kant', 'Karl Marx', 'Max Weber',
  'Émile Durkheim', 'Hannah Arendt', 'Michel Foucault', 'Jean-Paul Sartre', 'Confúcio', 'Lao-Tsé',
];

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function slug(s) {
  return norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function categoryOf(title, desc) {
  const txt = norm(`${title} ${desc}`);
  if (/\bcantor|\bcantora|\bbanda\b|\bmusic[oa]\b|\brapper\b|\bcompositor|\bdupla sertanej|\bdj\b|\balbum\b|\bgravador|\brock\b|\bpop\b|\bfunk\b|\bsamba\b|\bsertanej|\bpagode\b|\bhip-hop\b|\bk-pop\b|\bforro\b|\baxe\b|\bjazz\b|\bmpb\b/.test(txt)) return 'Cantores & Música';
  if (/\bator\b|\batriz\b|\bapresentador|\bcomediante|\bhumorista|\bdiretor|\bcineasta|\byoutuber\b|\bstreamer\b|\binfluenciador|\bmodelo\b|\bempreendedor|\bcelebridad|\bpersonalidade\b|\bbilionari|\bfundador/.test(txt)) return 'Famosos & Criadores';
  if (/\bfutebolist|\bjogador|\bpiloto\b|\batleta|\bcampeao|\bcampea|\bolimpic|\bbasquet|\bvolei|\btenist|\blutador|\bufc\b|\bskate|\bsurf|\bnatacao|\bformula 1\b|\bselecao\b|\bfifa\b|\bcopa do mundo\b/.test(txt)) return 'Esportes & Atletas';
  if (/\brede social\b|\baplicativo de mensag|\bcomunidade\b|\bplataforma\b|\bsubcultur|\bfandom\b|\botaku\b|\bcosplay\b|\bmeme\b|\bpodcast\b|\bstreaming\b|\bpovo indigena\b|\bmovimento social\b|\blgbt|\breligiao\b|\btradicao\b|\bcarnaval\b|\bfesta junina\b/.test(txt)) return 'Comunidades & Cultura';
  if (/\bfilme\b|\bserie\b|\btelenovela\b|\banime\b|\bmanga\b|\bquadrinhos\b|\bpersonagem\b|\bsuper-heroi\b|\bfranquia\b|\bdesenho animado\b/.test(txt)) return 'Cinema, Séries & Anime';
  if (/\bjogo eletronico\b|\bvideogame\b|\bconsole\b|\brpg\b|\bmultiplayer\b|\besport\b|\bnintendo\b|\bplaystation\b|\bxbox\b/.test(txt)) return 'Games & E-sports';
  if (/matematic|algebr|geometr|calculo|estatistic|numero|equacao|pi\b|logaritm|matriz|aritmetic|trigonometr/.test(txt)) return 'Matemática & Exatas';
  if (/fisic|quimic|molecul|element|termodinamic|optic|eletromagnet|quantum|energia|forca|velocidade|som\b/.test(txt)) return 'Física & Química';
  if (/biolog|celul|evolu|ecolog|botanic|zoolog|virus|bacter|fung|genetic|protein|vitamin|sistema |orgao|medicin|saude|psicolog|nutri/.test(txt)) return 'Biologia & Saúde';
  if (/astronom|planet|estrel|galax|sol\b|cometa|asteroid|nebulos|supernov|universo|espacial|telescop/.test(txt)) return 'Astronomia & Espaço';
  if (/pais|capital|estado |municipio|continente|oceano|deserto|monte|rio |floresta|bioma|regiao/.test(txt)) return 'Geografia';
  if (/animal|mamifero|ave|reptil|anfibio|peixe|inseto|especie|felin|canid|flor|planta|arvore|cacto|bambu/.test(txt)) return 'Animais & Natureza';
  if (/guerra|imperio|revolucao|idade |pre-historia|brasil colonia|republica|ditadura|constituicao|feudal|cruzad|iluminism|era vargas|dinastia|tratado|crise |pandemia|geopolitic|onu\b/.test(txt)) return 'História & Atualidades';
  if (/filosof|sociolog|econom|direit|democrac|etic|educac|pedagog|lingu|gramatic|literatur|poesi/.test(txt)) return 'Humanas & Estudo';
  if (/computad|algoritm|software|hardware|robot|bitcoin|blockchain|realidade virtual|internet|inteligencia artificial|empresa de tecnologia/.test(txt)) return 'Tecnologia';
  if (/cafe|chocolate|pizza|pao|arroz|feijao|queijo|mel|alimento|bebida|prato/.test(txt)) return 'Gastronomia';
  return 'Enciclopédia';
}

function buildKeywords(title, requestedTitle) {
  const cleanTitle = title.replace(/\s*\([^)]*\)\s*/g, '').trim();
  const base = norm(cleanTitle);
  const kws = new Set([base]);
  if (norm(title) !== base) kws.add(norm(title));
  if (requestedTitle) {
    const reqClean = norm(requestedTitle.replace(/\s*\([^)]*\)\s*/g, ''));
    if (reqClean.length >= 2) kws.add(reqClean);
  }
  return Array.from(kws).filter((k) => k.length >= 2);
}

async function fetchBatch(titles) {
  const url =
    `https://pt.wikipedia.org/w/api.php?action=query&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=max&redirects=1&format=json&origin=*&titles=${encodeURIComponent(titles.join('|'))}`;
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'ForjaKaliChatBuilder/1.0 (https://pt.wikipedia.org; educational-study-db)' },
    });
    if (!resp.ok) {
      console.warn('Batch status:', resp.status);
      return [];
    }
    const data = await resp.json();
    const redirectMap = new Map();
    for (const n of data?.query?.normalized || []) redirectMap.set(n.to, n.from);
    for (const r of data?.query?.redirects || []) {
      const orig = redirectMap.get(r.from) || r.from;
      redirectMap.set(r.to, orig);
    }

    const pages = Object.values(data?.query?.pages || {});
    const out = [];
    for (const p of pages) {
      if (!p || p.missing !== undefined || typeof p.extract !== 'string') continue;
      const extract = p.extract.replace(/\s+/g, ' ').trim();
      if (extract.length < 40) continue;
      // Pula páginas de desambiguação
      if (/pode referir-se a|desambiguacao/i.test(norm(extract.slice(0, 120)))) continue;
      let short = extract;
      if (short.length > 480) {
        const cut = short.slice(0, 480);
        const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.'));
        short = lastDot > 180 ? cut.slice(0, lastDot + 1) : cut.trim() + '…';
      }
      const finalTitle = String(p.title || '').trim();
      if (!finalTitle) continue;
      const requestedTitle = redirectMap.get(finalTitle) || '';
      const pageUrl = p.fullurl || `https://pt.wikipedia.org/wiki/${encodeURIComponent(finalTitle.replace(/\s+/g, '_'))}`;
      out.push({
        id: `wiki-${slug(finalTitle)}`,
        category: categoryOf(finalTitle, short.slice(0, 180)),
        title: finalTitle,
        keywords: buildKeywords(finalTitle, requestedTitle),
        summary: `**${finalTitle}**\n\n${short}\n\n*Fonte: Wikipédia em português.*`,
        url: pageUrl,
      });
    }
    return out;
  } catch (e) {
    console.warn('Batch error:', e.message);
    return [];
  }
}

async function main() {
  const uniqueTopics = Array.from(new Set(TOPICS));
  const outPath = path.resolve('api/_kaliWikiSeed.js');
  const map = new Map();

  // Reaproveita artigos já baixados em execuções anteriores
  if (fs.existsSync(outPath)) {
    try {
      const mod = await import(`file://${outPath}?t=${Date.now()}`);
      if (Array.isArray(mod.KALI_WIKI_SEED)) {
        for (const it of mod.KALI_WIKI_SEED) {
          if (it?.id) map.set(it.id, it);
        }
      }
    } catch {
      // ignora
    }
  }

  const missingTopics = uniqueTopics.filter((t) => {
    const clean = slug(t.replace(/\s*\([^)]*\)\s*/g, ''));
    const full = slug(t);
    return !map.has(`wiki-${clean}`) && !map.has(`wiki-${full}`);
  });
  console.log(`Already have ${map.size}, fetching remaining ${missingTopics.length} in batches of 20…`);

  const BATCH = 20;
  for (let i = 0; i < missingTopics.length; i += BATCH) {
    const slice = missingTopics.slice(i, i + BATCH);
    const items = await fetchBatch(slice);
    for (const it of items) {
      if (!map.has(it.id)) {
        map.set(it.id, it);
      } else {
        // Mescla keywords extras (aliases de redirecionamento)
        const prev = map.get(it.id);
        prev.keywords = Array.from(new Set([...(prev.keywords || []), ...it.keywords]));
      }
    }
    console.log(`Batch ${Math.floor(i / BATCH) + 1}/${Math.ceil(missingTopics.length / BATCH)} -> got ${items.length}/${slice.length} (total unique: ${map.size})`);
    if (i + BATCH < missingTopics.length) {
      await new Promise((r) => setTimeout(r, 450));
    }
  }

  const results = Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  const content =
    `// Gerado automaticamente de pt.wikipedia.org (resumos reais em português para kali-chat-100m.db)\n` +
    `// Total: ${results.length} artigos verificados.\n\n` +
    `export const KALI_WIKI_SEED = ${JSON.stringify(results, null, 0)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`Saved ${results.length} real Wikipedia PT-BR articles to ${outPath} (${(content.length / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
