// Expansão massiva do banco Forja-PT:
// - 18 domínios semânticos extras (totalizando 39 domínios reais!)
// - 6 temas extras (12 temas totais para pré-compilação de centenas de páginas HTML/CSS/JS!)
// - Milhares de formas verbais, plurais e flexões reais do português.

export const EXTRA_SITE_DOMAINS = [
  {
    domain_key: 'pizzaria',
    name: 'Pizzaria & Forno a Lenha',
    keywords: 'pizza pizzaria mussarela calabresa marguerita forno lenha delivery massa',
    theme_id: 'sunset',
    primary: '#dc2626', accent: '#f59e0b', bg: '#fff7ed', surface: '#ffffff', text: '#450a0a',
    asset_key: 'cake_slice', secondary_asset: 'star_gold',
    hero_title: 'Pizzas artesanais assadas no forno a lenha',
    hero_subtitle: 'Massa de fermentação natural 48h, molho fresco de tomate e entrega rápida quentinha.',
    cta_primary: 'Ver sabores', cta_secondary: 'Fazer pedido',
    widget_type: 'catalog', section_title: 'Sabores da Casa', list_title: 'Cardápio de Pizzas',
    features: [
      ['Fermentação 48h', 'Massa leve, borda aerada e crocância na medida certa.'],
      ['Ingredientes Frescos', 'Mussarela especial, manjericão colhido no dia e azeite extravirgem.'],
      ['Entrega Ágil', 'Embalagem térmica para chegar sempre fumegante na sua mesa.'],
    ],
    items: [
      'Marguerita Clássica · Grande · R$ 58,00',
      'Calabresa Artesanal com Cebola · R$ 54,00',
      'Quatro Queijos Especiais · R$ 64,00',
      'Frango com Catupiry Cremoso · R$ 62,00',
      'Portuguesa Completa · R$ 65,00',
      'Pizza Doce Chocolate com Morango · R$ 49,00',
    ],
    checklist: ['Escolher sabor salgado', 'Definir borda recheada', 'Adicionar bebida gelada'],
  },
  {
    domain_key: 'hamburgueria',
    name: 'Hamburgueria Artesanal',
    keywords: 'hamburguer hamburgueria burger lanche smash bacon batata frita cheddar milkshake',
    theme_id: 'dark',
    primary: '#f97316', accent: '#facc15', bg: '#111827', surface: '#1f2937', text: '#f9fafb',
    asset_key: 'star_gold', secondary_asset: 'coffee_cup',
    hero_title: 'Smash burgers suculentos feitos na hora',
    hero_subtitle: 'Blend fresco grelhado na chapa quente, pão brioche selado e molhos artesanais.',
    cta_primary: 'Ver combos', cta_secondary: 'Montar pedido',
    widget_type: 'catalog', section_title: 'Mais Pedidos', list_title: 'Burgers & Combos',
    features: [
      ['Blend Selecionado', 'Carne moída diariamente com ponto perfeito e crostinha dourada.'],
      ['Pão Brioche', 'Fofinho, amanteigado e tostado na manteiga antes de montar.'],
      ['Batata Crocante', 'Acompanhamentos sequinhos com tempero especial da casa.'],
    ],
    items: [
      'Classic Smash Duplo · Cheddar + Molho da Casa · R$ 34,00',
      'Bacon Monster · Blend 180g + Bacon Crocante · R$ 39,00',
      'Crispy Chicken · Frango Empanado + Salada · R$ 32,00',
      'Combo Smash + Batata + Refri · R$ 48,00',
      'Milkshake Chocolate Belga · 400ml · R$ 22,00',
    ],
    checklist: ['Escolher ponto da carne', 'Adicionar bacon extra', 'Incluir batata rústica'],
  },
  {
    domain_key: 'escola',
    name: 'Escola, Curso & Estudos',
    keywords: 'escola curso cursos aula aulas professor aluno estudo vestibular enem ensino',
    theme_id: 'light',
    primary: '#2563eb', accent: '#0ea5e9', bg: '#f8fafc', surface: '#ffffff', text: '#0f172a',
    asset_key: 'book_open', secondary_asset: 'trophy_cup',
    hero_title: 'Aprenda com foco e acompanhamento real',
    hero_subtitle: 'Trilhas claras, cronograma semanal, materiais de apoio e checklist de revisão.',
    cta_primary: 'Ver matérias', cta_secondary: 'Inscrever-se',
    widget_type: 'checklist', section_title: 'Plano de Estudos', list_title: 'Checklist da Semana',
    features: [
      ['Aulas Objetivas', 'Explicações diretas com exemplos práticos para fixar rápido.'],
      ['Revisão Ativa', 'Metas semanais organizadas por disciplina e prioridade.'],
      ['Simulados', 'Acompanhe evolução constante antes das provas.'],
    ],
    items: [
      'Matemática · Funções e Porcentagem',
      'Português · Interpretação e Redação',
      'Lógica de Programação · HTML, CSS e JS',
      'Inglês · Leitura e Vocabulário Técnico',
    ],
    checklist: ['Assistir aula principal', 'Resolver 10 exercícios', 'Revisar resumo de ontem', 'Marcar dúvidas'],
  },
  {
    domain_key: 'receitas',
    name: 'Receitas & Culinária',
    keywords: 'receita receitas culinaria cozinha almoco jantar prato comida tempero chef',
    theme_id: 'sunset',
    primary: '#ea580c', accent: '#16a34a', bg: '#fffbeb', surface: '#ffffff', text: '#451a03',
    asset_key: 'coffee_cup', secondary_asset: 'cake_slice',
    hero_title: 'Receitas práticas para o dia a dia',
    hero_subtitle: 'Pratos saborosos com ingredientes simples, passo a passo direto e lista de compras.',
    cta_primary: 'Explorar receitas', cta_secondary: 'Lista de mercado',
    widget_type: 'catalog', section_title: 'Sugestões do Chef', list_title: 'Caderno de Receitas',
    features: [
      ['Passo a Passo Claro', 'Tempos de preparo reais e dicas para não errar o ponto.'],
      ['Ingredientes Simples', 'Comida gostosa com itens fáceis de achar no mercado.'],
      ['Lista Salva', 'Adicione receitas próprias e marque o que já comprou.'],
    ],
    items: [
      'Macarrão ao Alho e Óleo Especial · 20 min',
      'Risoto Cremoso de Limão Siciliano · 35 min',
      'Omelete Fofinho de Queijo e Ervas · 10 min',
      'Frango Grelhado com Legumes Assados · 30 min',
      'Panqueca Fit de Banana e Aveia · 15 min',
    ],
    checklist: ['Separar ingredientes', 'Pré-aquecer o forno', 'Comprar temperos frescos'],
  },
  {
    domain_key: 'eventos',
    name: 'Eventos, Festas & Convite',
    keywords: 'evento eventos festa show ingresso convite balada formatura confraternizacao',
    theme_id: 'dark',
    primary: '#a855f7', accent: '#ec4899', bg: '#0f172a', surface: '#1e1b4b', text: '#f8fafc',
    asset_key: 'star_gold', secondary_asset: 'music_note',
    hero_title: 'Você está convidado para uma noite especial',
    hero_subtitle: 'Confira data, local, programação completa e confirme sua presença em segundos.',
    cta_primary: 'Ver programação', cta_secondary: 'Confirmar presença',
    widget_type: 'catalog', section_title: 'Programação', list_title: 'Atrações & Horários',
    features: [
      ['Local de Fácil Acesso', 'Estacionamento próximo e recepção a partir das 19h.'],
      ['Música ao Vivo', 'Repertório animado e área de convivência confortável.'],
      ['Confirmação Rápida', 'Deixe seu nome pelo formulário para garantir seu lugar.'],
    ],
    items: [
      '19h00 · Recepção e Boas-Vindas',
      '20h30 · Abertura e Homenagem',
      '21h30 · Show Principal ao Vivo',
      '23h00 · Mesa de Doces e Encerramento',
    ],
    checklist: ['Confirmar presença', 'Convidar amigos', 'Salvar endereço'],
  },
  {
    domain_key: 'podcast',
    name: 'Podcast & Áudio',
    keywords: 'podcast episodio episodios entrevista microfone audio cast programa',
    theme_id: 'dark',
    primary: '#10b981', accent: '#38bdf8', bg: '#09090b', surface: '#18181b', text: '#f4f4f5',
    asset_key: 'music_note', secondary_asset: 'robot_head',
    hero_title: 'Conversas reais sobre tecnologia e criatividade',
    hero_subtitle: 'Episódios semanais diretos ao ponto, notas completas e comunidade de ouvintes.',
    cta_primary: 'Ver episódios', cta_secondary: 'Sugerir tema',
    widget_type: 'catalog', section_title: 'Temporada Atual', list_title: 'Últimos Episódios',
    features: [
      ['Sem Enrolação', 'Episódios de 30 minutos com dicas práticas e histórias reais.'],
      ['Transcrição & Links', 'Referências organizadas para aprofundar cada assunto.'],
      ['Participação Aberta', 'Envie perguntas e sugestões de convidados.'],
    ],
    items: [
      'EP 42 · Como criar projetos offline incríveis · 32 min',
      'EP 41 · Design simples que conquista usuários · 28 min',
      'EP 40 · Erros comuns ao começar a programar · 35 min',
      'EP 39 · Produtividade sem estresse no dia a dia · 26 min',
    ],
    checklist: ['Ouvir episódio da semana', 'Anotar dica favorita', 'Enviar sugestão'],
  },
  {
    domain_key: 'dentista',
    name: 'Clínica Odontológica',
    keywords: 'dentista odontologia dente sorriso clareamento aparelho ortodontia implante',
    theme_id: 'ocean',
    primary: '#0ea5e9', accent: '#06b6d4', bg: '#f0f9ff', surface: '#ffffff', text: '#0c4a6e',
    asset_key: 'heart_icon', secondary_asset: 'star_gold',
    hero_title: 'Seu sorriso cuidado com leveza e tecnologia',
    hero_subtitle: 'Atendimento humanizado, prevenção, clareamento e ortodontia com hora marcada.',
    cta_primary: 'Ver tratamentos', cta_secondary: 'Agendar avaliação',
    widget_type: 'catalog', section_title: 'Especialidades', list_title: 'Tratamentos Odontológicos',
    features: [
      ['Prevenção', 'Limpeza periódica e avaliação digital sem desconforto.'],
      ['Estética Dental', 'Clareamento seguro e restaurações naturais.'],
      ['Ortodontia', 'Alinhadores transparentes e acompanhamento próximo.'],
    ],
    items: [
      'Avaliação Inicial Completa · Seg a Sáb',
      'Limpeza e Profilaxia · 40 min',
      'Clareamento Dental Supervisionado',
      'Ortodontia e Alinhadores Invisíveis',
    ],
    checklist: ['Confirmar horário da consulta', 'Chegar 10 min antes', 'Escovação preventiva'],
  },
  {
    domain_key: 'salao_beleza',
    name: 'Salão de Beleza & Estética',
    keywords: 'salao beleza manicure pedicure maquiagem unha unhas cabelo hidratacao estetica spa',
    theme_id: 'sunset',
    primary: '#db2777', accent: '#f472b6', bg: '#fdf2f8', surface: '#ffffff', text: '#500724',
    asset_key: 'gem_diamond', secondary_asset: 'heart_icon',
    hero_title: 'Realce sua beleza natural em um ambiente acolhedor',
    hero_subtitle: 'Cabelo, unhas, sobrancelhas, maquiagem e tratamentos de autocuidado.',
    cta_primary: 'Ver serviços', cta_secondary: 'Agendar horário',
    widget_type: 'catalog', section_title: 'Cuidados Especiais', list_title: 'Serviços de Beleza',
    features: [
      ['Produtos Profissionais', 'Tratamentos suaves que respeitam a saúde dos fios e da pele.'],
      ['Ambiente Tranquilo', 'Um momento só seu com café e atendimento atencioso.'],
      ['Agendamento Fácil', 'Escolha o melhor horário direto pelo formulário.'],
    ],
    items: [
      'Escova e Hidratação Profunda · R$ 95,00',
      'Manicure e Pedicure Completa · R$ 65,00',
      'Design de Sobrancelhas · R$ 40,00',
      'Maquiagem Social · R$ 150,00',
    ],
    checklist: ['Escolher procedimento', 'Confirmar data e hora'],
  },
  {
    domain_key: 'floricultura',
    name: 'Floricultura & Buquês',
    keywords: 'floricultura buque rosas orquidea flores presente arranjo entrega flores',
    theme_id: 'emerald',
    primary: '#16a34a', accent: '#ec4899', bg: '#f0fdf4', surface: '#ffffff', text: '#14532d',
    asset_key: 'heart_icon', secondary_asset: 'sun_morning',
    hero_title: 'Flores frescas para emocionar em qualquer ocasião',
    hero_subtitle: 'Buquês montados à mão, arranjos para casa e cartões personalizados.',
    cta_primary: 'Ver arranjos', cta_secondary: 'Encomendar',
    widget_type: 'catalog', section_title: 'Coleção do Dia', list_title: 'Buquês & Plantas',
    features: [
      ['Colheita Fresca', 'Flores selecionadas diariamente para maior durabilidade.'],
      ['Cartão Escrito', 'Envie sua mensagem junto com o presente.'],
      ['Entrega no Dia', 'Cuidado especial no transporte até o destino.'],
    ],
    items: [
      'Buquê de 12 Rosas Vermelhas · R$ 129,00',
      'Orquídea Phalaenopsis Branca · R$ 98,00',
      'Arranjo Mix do Campo · R$ 89,00',
      'Cesta Café da Manhã com Flores · R$ 169,00',
    ],
    checklist: ['Escolher flor favorita', 'Escrever bilhete', 'Informar endereço'],
  },
  {
    domain_key: 'financas_site',
    name: 'Finanças & Educação Financeira',
    keywords: 'economia investimento investimentos poupanca dinheiro renda juros acoes bolsa',
    theme_id: 'emerald',
    primary: '#059669', accent: '#0284c7', bg: '#f0fdf4', surface: '#ffffff', text: '#064e3b',
    asset_key: 'gem_diamond', secondary_asset: 'trophy_cup',
    hero_title: 'Organize seu dinheiro com clareza e metas reais',
    hero_subtitle: 'Dicas práticas de orçamento, reserva de emergência e planejamento mensal.',
    cta_primary: 'Ver metas', cta_secondary: 'Plano mensal',
    widget_type: 'checklist', section_title: 'Educação Financeira', list_title: 'Checklist do Mês',
    features: [
      ['Orçamento Simples', 'Separe gastos fixos, lazer e metas sem planilhas complicadas.'],
      ['Reserva de Paz', 'Comece aos poucos até cobrir de 3 a 6 meses de despesas.'],
      ['Metas Visuais', 'Acompanhe cada conquista financeira com disciplina.'],
    ],
    items: [
      'Regra 50/30/20 · Essenciais, desejos e reserva',
      'Cancelar assinaturas sem uso',
      'Definir meta de economia mensal',
      'Registrar todas as despesas da semana',
    ],
    checklist: ['Listar contas fixas', 'Guardar parte da renda', 'Revisar cartão de crédito'],
  },
  {
    domain_key: 'artes',
    name: 'Arte, Desenho & Portfólio Criativo',
    keywords: 'arte artes desenho ilustracao pintura quadro aquarela criativo artista',
    theme_id: 'light',
    primary: '#7c3aed', accent: '#ec4899', bg: '#faf5ff', surface: '#ffffff', text: '#2e1065',
    asset_key: 'star_gold', secondary_asset: 'camera_lens',
    hero_title: 'Ilustrações originais e projetos visuais',
    hero_subtitle: 'Vitrine criativa com encomendas personalizadas, prints e processo de criação.',
    cta_primary: 'Ver obras', cta_secondary: 'Encomendar arte',
    widget_type: 'catalog', section_title: 'Galeria Criativa', list_title: 'Obras & Encomendas',
    features: [
      ['Traço Autoral', 'Ilustrações digitais e tradicionais com identidade própria.'],
      ['Sob Medida', 'Retratos, capas, mascotes e artes para redes sociais.'],
      ['Alta Qualidade', 'Arquivos prontos para web ou impressão profissional.'],
    ],
    items: [
      'Retrato Digital Personalizado · R$ 120,00',
      'Ilustração Editorial Colorida · R$ 220,00',
      'Pack de 5 Ícones Vetoriais SVG · R$ 150,00',
      'Print Assinado Tamanho A3 · R$ 75,00',
    ],
    checklist: ['Enviar referências', 'Aprovar rascunho', 'Receber arte final'],
  },
  {
    domain_key: 'curiosidades',
    name: 'Ciência, Espaço & Curiosidades',
    keywords: 'ciencia espaco universo planeta estrela astronomia historia curiosidades fatos',
    theme_id: 'dark',
    primary: '#38bdf8', accent: '#a855f7', bg: '#020617', surface: '#0f172a', text: '#f1f5f9',
    asset_key: 'rocket_launch', secondary_asset: 'moon_night',
    hero_title: 'Explore fatos fascinantes do universo e da ciência',
    hero_subtitle: 'Curiosidades rápidas, descobertas incríveis e espaço para guardar seus temas favoritos.',
    cta_primary: 'Ler curiosidade', cta_secondary: 'Copiar fato',
    widget_type: 'quotes', section_title: 'Curiosidade do Momento', list_title: 'Temas para Pesquisar',
    features: [
      ['Direto ao Ponto', 'Explicações curtas e fáceis de entender em segundos.'],
      ['Ciência & Espaço', 'Planetas, oceano, física, corpo humano e história.'],
      ['Lista de Leitura', 'Salve assuntos que chamaram sua atenção.'],
    ],
    items: [
      'Um dia em Vênus dura mais tempo do que um ano inteiro no próprio planeta!',
      'Existem mais árvores na Terra do que estrelas na Via Láctea.',
      'O mel encontrado em tumbas antigas do Egito ainda é comestível após milhares de anos.',
      'Os polvos possuem três corações e sangue de cor azulada.',
      'A luz do Sol leva cerca de 8 minutos e 20 segundos para chegar até nós.',
    ],
    checklist: ['Pesquisar sobre buracos negros', 'Ler sobre o fundo do oceano', 'Compartilhar um fato'],
  },
  {
    domain_key: 'igreja',
    name: 'Comunidade & Fé',
    keywords: 'igreja fe oracao culto versiculo comunidade espiritual reflexao paz',
    theme_id: 'light',
    primary: '#0284c7', accent: '#eab308', bg: '#f8fafc', surface: '#ffffff', text: '#0f172a',
    asset_key: 'sun_morning', secondary_asset: 'heart_icon',
    hero_title: 'Um espaço de acolhimento, fé e comunidade',
    hero_subtitle: 'Horários de encontros, palavras de reflexão e pedidos de apoio.',
    cta_primary: 'Ler reflexão', cta_secondary: 'Copiar mensagem',
    widget_type: 'quotes', section_title: 'Mensagem do Dia', list_title: 'Agenda Comunitária',
    features: [
      ['Encontros Abertos', 'Portas abertas para famílias, jovens e visitantes.'],
      ['Ação Social', 'Campanhas mensais de solidariedade no bairro.'],
      ['Palavra de Paz', 'Mensagens curtas para fortalecer o coração.'],
    ],
    items: [
      'Que a paz e a sabedoria guiem cada escolha do seu dia.',
      'Pequenos gestos de amor transformam vidas ao nosso redor.',
      'Renove suas forças: todo recomeço traz uma nova esperança.',
    ],
    checklist: ['Confirmar encontro de domingo', 'Participar da ação solidária'],
  },
  {
    domain_key: 'oficina_bike',
    name: 'Bicicletaria & Ciclismo',
    keywords: 'bike bicicleta ciclismo pedal oficina ciclista trilha capacete mountain',
    theme_id: 'emerald',
    primary: '#16a34a', accent: '#0ea5e9', bg: '#f0fdf4', surface: '#ffffff', text: '#14532d',
    asset_key: 'trophy_cup', secondary_asset: 'sun_morning',
    hero_title: 'Pedale mais longe com segurança e revisão em dia',
    hero_subtitle: 'Manutenção completa, acessórios essenciais e rotas de pedal da região.',
    cta_primary: 'Ver serviços', cta_secondary: 'Agendar revisão',
    widget_type: 'catalog', section_title: 'Serviços Bike', list_title: 'Revisões & Acessórios',
    features: [
      ['Revisão Geral', 'Freios, câmbios, corrente e cubos regulados com precisão.'],
      ['Ajuste Fino', 'Mais conforto para pedais urbanos e trilhas longas.'],
      ['Peças Confiáveis', 'Pneus, câmaras, luzes e capacetes selecionados.'],
    ],
    items: [
      'Revisão Básica + Lubrificação · R$ 95,00',
      'Revisão Completa Desmontada · R$ 210,00',
      'Troca de Câmara e Remendo · R$ 35,00',
      'Kit Luzes LED USB Recarregáveis · R$ 69,00',
    ],
    checklist: ['Calibrar pneus', 'Lubrificar corrente', 'Testar freios antes do pedal'],
  },
  {
    domain_key: 'clima',
    name: 'Clima & Previsão do Tempo',
    keywords: 'clima tempo previsao chuva sol temperatura calor frio vento umidade',
    theme_id: 'ocean',
    primary: '#0284c7', accent: '#f59e0b', bg: '#f0f9ff', surface: '#ffffff', text: '#0c4a6e',
    asset_key: 'sun_morning', secondary_asset: 'moon_night',
    hero_title: 'Painel de Clima & Rotina do Dia',
    hero_subtitle: 'Organize roupas, passeios e alertas conforme o tempo e a estação.',
    cta_primary: 'Ver dicas', cta_secondary: 'Checklist',
    widget_type: 'checklist', section_title: 'Cuidados por Clima', list_title: 'Checklist do Tempo',
    features: [
      ['Dias de Sol', 'Protetor solar, água fresca e roupas leves respiráveis.'],
      ['Dias de Chuva', 'Guarda-chuva compacto e calçados resistentes à água.'],
      ['Dias Frios', 'Casaco confortável em camadas e bebidas quentes.'],
    ],
    items: [
      'Manhã Ensolarada · 24°C · Ótimo para caminhada',
      'Tarde Parcialmente Nublada · 27°C · Vento leve',
      'Noite Fresca · 19°C · Céu limpo',
    ],
    checklist: ['Levar garrafa de água', 'Conferir se vai chover', 'Separar casaco leve'],
  },
  {
    domain_key: 'produtividade',
    name: 'Produtividade & Rotina',
    keywords: 'produtividade rotina organizacao planejamento metas foco agenda planner',
    theme_id: 'light',
    primary: '#4f46e5', accent: '#0ea5e9', bg: '#f8fafc', surface: '#ffffff', text: '#0f172a',
    asset_key: 'rocket_launch', secondary_asset: 'trophy_cup',
    hero_title: 'Planeje o dia com clareza e sem sobrecarga',
    hero_subtitle: 'Prioridades objetivas, metas diárias e acompanhamento simples de progresso.',
    cta_primary: 'Abrir lista', cta_secondary: 'Dicas de foco',
    widget_type: 'checklist', section_title: 'Método Diário', list_title: 'Prioridades de Hoje',
    features: [
      ['Regra das 3 Tarefas', 'Conclua o que realmente importa antes de abrir novas frentes.'],
      ['Blocos de Foco', 'Trabalhe sem distrações por 25 minutos e faça pausas curtas.'],
      ['Revisão Rápida', 'Encerre o dia marcando o que avançou.'],
    ],
    items: [
      'Prioridade 1 · Entregar tarefa mais importante',
      'Prioridade 2 · Responder mensagens pendentes',
      'Prioridade 3 · Organizar metas de amanhã',
    ],
    checklist: ['Definir tarefa número 1', 'Silenciar notificações por 25 min', 'Revisar progresso ao final'],
  },
  {
    domain_key: 'farmacia',
    name: 'Farmácia & Bem-Estar',
    keywords: 'farmacia drogaria vitaminas manipulacao cuidado remedio saude higiene',
    theme_id: 'emerald',
    primary: '#059669', accent: '#0284c7', bg: '#ecfdf5', surface: '#ffffff', text: '#064e3b',
    asset_key: 'heart_icon', secondary_asset: 'star_gold',
    hero_title: 'Cuidado diário e orientação de confiança',
    hero_subtitle: 'Vitaminas, dermocosméticos, itens de higiene e lembretes organizados.',
    cta_primary: 'Ver destaques', cta_secondary: 'Falar com equipe',
    widget_type: 'catalog', section_title: 'Categorias', list_title: 'Itens em Destaque',
    features: [
      ['Atendimento Claro', 'Orientação atenciosa para dúvidas do dia a dia.'],
      ['Entrega Rápida', 'Receba itens essenciais sem sair de casa.'],
      ['Lembretes', 'Organize sua lista de reposição mensal.'],
    ],
    items: [
      'Protetor Solar FPS 60 · 200ml',
      'Vitamina D3 + C · 60 cápsulas',
      'Kit Primeiros Socorros Básico',
      'Hidratante Corporal Neutro · 400ml',
    ],
    checklist: ['Conferir validade dos itens', 'Repor protetor solar'],
  },
  {
    domain_key: 'escritorio',
    name: 'Escritório, Advocacia & Consultoria',
    keywords: 'escritorio advocacia advogado contabilidade contador consultoria empresa servicos jur',
    theme_id: 'slate',
    primary: '#1e293b', accent: '#0284c7', bg: '#f8fafc', surface: '#ffffff', text: '#0f172a',
    asset_key: 'hero_studio', secondary_asset: 'star_gold',
    hero_title: 'Consultoria estratégica com transparência',
    hero_subtitle: 'Atendimento personalizado para empresas e pessoas físicas com clareza em cada etapa.',
    cta_primary: 'Áreas de atuação', cta_secondary: 'Solicitar reunião',
    widget_type: 'catalog', section_title: 'Nosso Trabalho', list_title: 'Áreas de Atuação',
    features: [
      ['Diagnóstico Claro', 'Análise objetiva com linguagem simples e sem jargões.'],
      ['Acompanhamento Próximo', 'Atualizações frequentes sobre cada demanda.'],
      ['Confidencialidade', 'Sigilo e ética em todo atendimento.'],
    ],
    items: [
      'Consultoria Empresarial e Contratos',
      'Planejamento Financeiro e Tributário',
      'Assessoria para Pequenos Negócios',
      'Atendimento Digital por Agendamento',
    ],
    checklist: ['Separar documentos básicos', 'Agendar conversa inicial'],
  },
];

export const EXTRA_PRECOMPILED_THEMES = [
  ['light', 'Claro Minimalista', '#2563eb', '#0ea5e9', '#f8fafc', '#ffffff', '#0f172a'],
  ['dark', 'Modo Noturno', '#38bdf8', '#6366f1', '#0f172a', '#1e293b', '#f1f5f9'],
  ['emerald', 'Verde Esmeralda', '#059669', '#10b981', '#f0fdf4', '#ffffff', '#064e3b'],
  ['ocean', 'Azul Oceano', '#0284c7', '#06b6d4', '#f0f9ff', '#ffffff', '#0c4a6e'],
  ['sunset', 'Pôr do Sol', '#ea580c', '#f59e0b', '#fff7ed', '#ffffff', '#431407'],
  ['retro', 'Retrô Clássico', '#334155', '#475569', '#f1f5f9', '#ffffff', '#1e293b'],
  ['rose', 'Rosa Moderno', '#e11d48', '#f43f5e', '#fff1f2', '#ffffff', '#4c0519'],
  ['violet', 'Violeta Studio', '#7c3aed', '#a855f7', '#faf5ff', '#ffffff', '#2e1065'],
  ['amber', 'Âmbar Quente', '#d97706', '#f59e0b', '#fffbeb', '#ffffff', '#451a03'],
  ['slate', 'Grafite Executivo', '#1e293b', '#475569', '#f8fafc', '#ffffff', '#0f172a'],
  ['forest', 'Floresta Noturna', '#22c55e', '#14b8a6', '#052e16', '#064e3b', '#ecfdf5'],
  ['cyber', 'Neon Cyber', '#06b6d4', '#f43f5e', '#09090b', '#18181b', '#fafafa'],
];

// Gera formas verbais reais e coerentes do português (sem palavras inventadas!)
const VERB_CONJUGATIONS = [
  ['trocar', 'EDIT_SWAP', ['troca', 'troque', 'troco', 'trocando', 'trocou', 'troquem', 'trocamos', 'trocarem']],
  ['mudar', 'EDIT_SWAP', ['muda', 'mude', 'mudo', 'mudando', 'mudou', 'mudem', 'mudamos', 'mudar']],
  ['alterar', 'EDIT_SWAP', ['altera', 'altere', 'altero', 'alterando', 'alterou', 'alterem']],
  ['editar', 'EDIT_SWAP', ['edita', 'edite', 'edito', 'editando', 'editou', 'editem']],
  ['substituir', 'EDIT_SWAP', ['substitui', 'substitua', 'substituindo', 'substituiu']],
  ['corrigir', 'EDIT_SWAP', ['corrige', 'corrija', 'corrigindo', 'corrigiu']],
  ['ajustar', 'EDIT_SWAP', ['ajusta', 'ajuste', 'ajustando', 'ajustou']],
  ['arrumar', 'EDIT_SWAP', ['arruma', 'arrume', 'arrumando', 'arrumou']],
  ['consertar', 'EDIT_SWAP', ['conserta', 'conserte', 'consertando', 'consertou']],
  ['atualizar', 'EDIT_SWAP', ['atualiza', 'atualize', 'atualizando', 'atualizou']],
  ['adicionar', 'EDIT_ADD', ['adiciona', 'adicione', 'adiciono', 'adicionando', 'adicionou']],
  ['colocar', 'EDIT_ADD', ['coloca', 'coloque', 'coloco', 'colocando', 'colocou']],
  ['botar', 'EDIT_ADD', ['bota', 'bote', 'boto', 'botando', 'botou']],
  ['inserir', 'EDIT_ADD', ['insere', 'insira', 'inserindo', 'inseriu']],
  ['incluir', 'EDIT_ADD', ['inclui', 'inclua', 'incluindo', 'incluiu']],
  ['remover', 'EDIT_REMOVE', ['remove', 'remova', 'removendo', 'removeu']],
  ['tirar', 'EDIT_REMOVE', ['tira', 'tire', 'tiro', 'tirando', 'tirou']],
  ['apagar', 'EDIT_REMOVE', ['apaga', 'apague', 'apagando', 'apagou']],
  ['excluir', 'EDIT_REMOVE', ['exclui', 'exclua', 'excluindo', 'excluiu']],
  ['deletar', 'EDIT_REMOVE', ['deleta', 'delete', 'deletando', 'deletou']],
  ['desfazer', 'EDIT_UNDO', ['desfaz', 'desfaca', 'desfaça', 'desfez', 'volta', 'voltar']],
  ['deixar', 'EDIT_STYLE', ['deixa', 'deixe', 'deixo', 'deixando', 'deixou']],
  ['aumentar', 'EDIT_BIGGER', ['aumenta', 'aumente', 'aumentando', 'aumentou', 'maior', 'grandao', 'grandão']],
  ['diminuir', 'EDIT_SMALLER', ['diminui', 'diminua', 'diminuindo', 'diminuiu', 'menor', 'compacto']],
  ['arredondar', 'EDIT_ROUND', ['arredonda', 'arredonde', 'arredondado', 'arredondada', 'arredondados', 'redondo', 'redonda']],
  ['fazer', 'ACTION_BUILD', ['faz', 'faze', 'faca', 'faça', 'facam', 'fazendo', 'feito', 'feita', 'faria']],
  ['criar', 'ACTION_BUILD', ['cria', 'crie', 'crio', 'criando', 'criou', 'criado', 'criada']],
  ['gerar', 'ACTION_BUILD', ['gera', 'gere', 'gero', 'gerando', 'gerou', 'gerado', 'gerada']],
  ['montar', 'ACTION_BUILD', ['monta', 'monte', 'monto', 'montando', 'montou', 'montado', 'montada']],
  ['construir', 'ACTION_BUILD', ['constroi', 'constrói', 'construa', 'construindo', 'construiu']],
  ['desenvolver', 'ACTION_BUILD', ['desenvolve', 'desenvolva', 'desenvolvendo', 'desenvolveu']],
  ['programar', 'ACTION_BUILD', ['programa', 'programe', 'programando', 'programou']],
  ['separar', 'FMT_SEPARATED', ['separa', 'separe', 'separando', 'separou', 'separados', 'separadas', 'dividir', 'divide']],
  ['juntar', 'FMT_SINGLE', ['junta', 'junte', 'juntando', 'juntou', 'unir', 'une', 'unico', 'único', 'unificado']],
];

const EXTRA_DOMAIN_WORDS = {
  DOMAIN_pizzaria: ['pizza', 'pizzas', 'pizzaria', 'marguerita', 'calabresa', 'mussarela', 'portuguesa', 'forno', 'lenha', 'borda', 'fatia', 'fatias', 'rodizio'],
  DOMAIN_hamburgueria: ['hamburguer', 'hambúrguer', 'hamburgueria', 'burger', 'burgers', 'smash', 'cheddar', 'bacon', 'brioche', 'batata', 'frita', 'milkshake', 'lanche', 'lanches', 'lanchonete'],
  DOMAIN_escola: ['escola', 'escolar', 'aluno', 'alunos', 'aluna', 'professor', 'professora', 'materia', 'matéria', 'prova', 'provas', 'enem', 'vestibular', 'curso', 'cursos', 'turma', 'boletim', 'caderno', 'notas_escolar'],
  DOMAIN_receitas: ['receita', 'receitas', 'culinaria', 'culinária', 'cozinha', 'cozinhar', 'almoco', 'almoço', 'jantar', 'ingrediente', 'ingredientes', 'tempero', 'chef', 'prato', 'pratos', 'macarrao', 'risoto', 'omelete'],
  DOMAIN_eventos: ['evento', 'eventos', 'convite', 'convites', 'formatura', 'balada', 'ingresso', 'ingressos', 'programacao', 'programação', 'presenca', 'presença', 'confraternizacao', 'workshop', 'palestra', 'feira'],
  DOMAIN_podcast: ['podcast', 'podcasts', 'episodio', 'episódio', 'entrevista', 'entrevistas', 'microfone', 'ouvinte', 'ouvintes', 'temporada', 'locutor'],
  DOMAIN_dentista: ['dentista', 'dente', 'dentes', 'odontologia', 'odontologico', 'sorriso', 'clareamento', 'aparelho', 'ortodontia', 'implante', 'canal_dentario'],
  DOMAIN_salao_beleza: ['salao', 'salão', 'beleza', 'manicure', 'pedicure', 'unha', 'unhas', 'esmalte', 'maquiagem', 'make', 'escova', 'progressiva', 'chapinha', 'spa', 'depilacao'],
  DOMAIN_floricultura: ['floricultura', 'buque', 'buquê', 'rosa', 'rosas', 'margarida', 'girassol', 'tulipa', 'arranjo', 'arranjos', 'buques'],
  DOMAIN_financas_site: ['poupanca', 'poupança', 'investir', 'investimento', 'investimentos', 'juros', 'acao', 'ações', 'bolsa', 'patrimonio', 'renda', 'economizar', 'reserva'],
  DOMAIN_artes: ['arte', 'artes', 'artista', 'desenho', 'desenhos', 'ilustracao', 'ilustração', 'ilustrador', 'pintura', 'aquarela', 'quadro', 'quadros', 'esboco', 'esboço', 'graffiti'],
  DOMAIN_curiosidades: ['curiosidade', 'curiosidades', 'fato', 'fatos', 'universo', 'planeta', 'planetas', 'galaxia', 'galáxia', 'astronomia', 'espaco', 'espaço', 'ciencia', 'ciência', 'dinossauros', 'historia'],
  DOMAIN_igreja: ['igreja', 'culto', 'oracao', 'oração', 'fe', 'fé', 'biblia', 'bíblia', 'versiculo', 'versículo', 'comunidade', 'louvor', 'pastor', 'missa', 'paroquia'],
  DOMAIN_oficina_bike: ['bike', 'bikes', 'bicicleta', 'bicicletas', 'bicicletaria', 'pedal', 'pedalar', 'ciclista', 'ciclismo', 'mountain', 'aro', 'marcha'],
  DOMAIN_clima: ['clima', 'previsao', 'previsão', 'temperatura', 'graus', 'chuva', 'chovendo', 'calor', 'frio', 'vento', 'umidade', 'nuvem', 'nuvens', 'tempestade', 'solzinho'],
  DOMAIN_produtividade: ['produtividade', 'produtivo', 'planner', 'planejamento', 'prioridade', 'prioridades', 'rotina', 'foco', 'cronograma', 'agenda', 'metas'],
  DOMAIN_farmacia: ['farmacia', 'farmácia', 'drogaria', 'vitamina', 'vitaminas', 'protetor', 'dermocosmetico', 'comprimido', 'pomada', 'curativo', 'xarope'],
  DOMAIN_escritorio: ['escritorio', 'escritório', 'advocacia', 'advogado', 'advogada', 'juridico', 'jurídico', 'contabilidade', 'contador', 'consultoria', 'contrato', 'contratos', 'empresa', 'empresarial'],
};

const COLOR_WORDS = [
  ['azul', 'COLOR_BLUE'], ['azuis', 'COLOR_BLUE'], ['blue', 'COLOR_BLUE'], ['celeste', 'COLOR_BLUE'], ['marinho', 'COLOR_BLUE'], ['ciano', 'COLOR_BLUE'],
  ['verde', 'COLOR_GREEN'], ['verdes', 'COLOR_GREEN'], ['green', 'COLOR_GREEN'], ['esmeralda', 'COLOR_GREEN'], ['lima', 'COLOR_GREEN'], ['menta', 'COLOR_GREEN'],
  ['vermelho', 'COLOR_RED'], ['vermelha', 'COLOR_RED'], ['red', 'COLOR_RED'], ['vinho', 'COLOR_RED'], ['carmesim', 'COLOR_RED'], ['rubi', 'COLOR_RED'],
  ['laranja', 'COLOR_ORANGE'], ['orange', 'COLOR_ORANGE'], ['ambar', 'COLOR_ORANGE'], ['âmbar', 'COLOR_ORANGE'], ['dourado', 'COLOR_ORANGE'], ['amarelo', 'COLOR_AMBER'], ['amarela', 'COLOR_AMBER'],
  ['roxo', 'COLOR_VIOLET'], ['roxa', 'COLOR_VIOLET'], ['violeta', 'COLOR_VIOLET'], ['lilas', 'COLOR_VIOLET'], ['lilás', 'COLOR_VIOLET'], ['purple', 'COLOR_VIOLET'],
  ['rosa', 'COLOR_ROSE'], ['pink', 'COLOR_ROSE'], ['magenta', 'COLOR_ROSE'], ['coral', 'COLOR_ROSE'],
  ['preto', 'THEME_DARK'], ['preta', 'THEME_DARK'], ['escuro', 'THEME_DARK'], ['escura', 'THEME_DARK'], ['dark', 'THEME_DARK'], ['noturno', 'THEME_DARK'], ['black', 'THEME_DARK'],
  ['branco', 'THEME_LIGHT'], ['branca', 'THEME_LIGHT'], ['claro', 'THEME_LIGHT'], ['clara', 'THEME_LIGHT'], ['light', 'THEME_LIGHT'], ['clean', 'THEME_LIGHT'],
  ['cinza', 'THEME_SLATE'], ['grafite', 'THEME_SLATE'], ['prata', 'THEME_SLATE'], ['chumbo', 'THEME_SLATE'],
  ['neon', 'THEME_CYBER'], ['cyber', 'THEME_CYBER'], ['cyberpunk', 'THEME_CYBER'],
];

// Palavras cotidianas e de programação (conjugações e plurais reais)
const EXTRA_COMMON_VOCAB = [
  'texto', 'textos', 'titulo', 'título', 'titulos', 'subtitulo', 'subtítulo', 'cabecalho', 'cabeçalho',
  'rodape', 'rodapé', 'banner', 'aviso', 'alerta', 'botao', 'botão', 'botoes', 'botões', 'cartao', 'cartão',
  'cartoes', 'cartões', 'cor', 'cores', 'paleta', 'fonte', 'fontes', 'letra', 'letras', 'tamanho', 'espaco',
  'espaço', 'borda', 'bordas', 'canto', 'cantos', 'sombra', 'sombras', 'fundo', 'background', 'margem',
  'padding', 'largura', 'altura', 'layout', 'coluna', 'colunas', 'linha', 'linhas', 'icone', 'ícone',
  'icones', 'ícones', 'imagem', 'imagens', 'logo', 'logotipo', 'menu', 'barra', 'modal', 'popup',
  'tabela', 'grafico', 'gráfico', 'formulario', 'formulário', 'campo', 'campos', 'input', 'checkbox',
  'toggle', 'switch', 'aba', 'abas', 'filtro', 'filtros', 'busca', 'pesquisa', 'perfil', 'usuario',
  'usuário', 'senha', 'email', 'telefone', 'whatsapp', 'endereco', 'endereço', 'contato', 'sobre',
  'inicio', 'início', 'home', 'topo', 'imprimir', 'pdf', 'copiar', 'colar', 'baixar', 'download',
  'upload', 'exportar', 'importar', 'salvar', 'gravar', 'carregar', 'abrir', 'fechar', 'limpar',
  'reiniciar', 'resetar', 'atualizar', 'ordenar', 'classificar', 'agrupar', 'compartilhar', 'enviar',
  'receber', 'aceitar', 'cancelar', 'confirmar', 'continuar', 'avancar', 'avançar', 'voltar', 'sair',
  'entrar', 'acessar', 'cadastrar', 'registrar', 'assinar', 'comprar', 'vender', 'pagar', 'reservar',
  'agendar', 'marcar', 'desmarcar', 'checar', 'validar', 'calcular', 'somar', 'subtrair', 'multiplicar',
  'dividir', 'converter', 'traduzir', 'resumir', 'explicar', 'ensinar', 'aprender', 'praticar', 'revisar',
  'oi', 'ola', 'olá', 'eai', 'salve', 'opa', 'tudo', 'bem', 'otimo', 'ótimo', 'legal', 'massa', 'show',
  'top', 'perfeito', 'incrivel', 'incrível', 'bacana', 'daora', 'maneiro', 'bonito', 'bonita', 'lindo',
  'linda', 'feio', 'feia', 'rapido', 'rápido', 'lento', 'facil', 'fácil', 'dificil', 'difícil', 'simples',
  'avancado', 'avançado', 'moderno', 'antigo', 'velho', 'novo', 'nova', 'novos', 'novas', 'grande',
  'grandes', 'pequeno', 'pequena', 'pequenos', 'pequenas', 'alto', 'alta', 'baixo', 'baixa', 'largo',
  'estreito', 'forte', 'fraco', 'cheio', 'vazio', 'aberto', 'fechado', 'ativo', 'inativo', 'ligado',
  'desligado', 'certo', 'errado', 'verdadeiro', 'falso', 'igual', 'diferente', 'melhor', 'pior',
  'primeiro', 'segundo', 'terceiro', 'ultimo', 'último', 'proximo', 'próximo', 'anterior', 'meio',
  'centro', 'esquerda', 'direita', 'cima', 'baixo', 'dentro', 'fora', 'antes', 'depois', 'agora',
  'hoje', 'ontem', 'amanha', 'amanhã', 'sempre', 'nunca', 'talvez', 'quase', 'muito', 'pouco', 'demais',
  'obrigado', 'obrigada', 'valeu', 'vlw', 'tchau', 'adeus', 'piada', 'engracado', 'engraçado',
  'ajuda', 'duvida', 'dúvida', 'erro', 'erros', 'bug', 'bugs', 'codigo', 'código', 'codigos', 'códigos',
  'arquivo', 'arquivos', 'pasta', 'pastas', 'projeto', 'projetos', 'pagina', 'página', 'paginas', 'páginas',
  'aplicativo', 'aplicativos', 'programa', 'programas', 'sistema', 'sistemas', 'ferramenta', 'ferramentas',
  'recurso', 'recursos', 'funcao', 'função', 'funcoes', 'funções', 'versao', 'versão', 'historico', 'histórico',
  'conversa', 'conversas', 'mensagem', 'mensagens', 'resposta', 'respostas', 'pergunta', 'perguntas',
  'nome', 'nomes', 'palavra', 'palavras', 'frase', 'frases', 'idioma', 'portugues', 'português', 'ingles', 'inglês',
  'banco', 'dados', 'tabela', 'tabelas', 'registro', 'registros', 'modelo', 'modelos', 'inteligente',
  'local', 'offline', 'online', 'internet', 'navegador', 'browser', 'celular', 'mobile', 'tablet',
  'computador', 'desktop', 'notebook', 'tela', 'telas', 'monitor', 'teclado', 'mouse', 'toque',
  'som', 'sons', 'audio', 'áudio', 'volume', 'mudo', 'silencio', 'silêncio', 'musica', 'música', 'efeito',
  'animacao', 'animação', 'transicao', 'transição', 'velocidade', 'pontuacao', 'pontuação', 'pontos',
  'placar', 'recorde', 'recordes', 'fase', 'fases', 'nivel', 'nível', 'vidas', 'energia', 'tempo',
  'cronometro', 'cronômetro', 'relogio', 'relógio', 'alarme', 'contador', 'progresso', 'barra',
  'html5', 'css3', 'javascript', 'typescript', 'svg', 'base64', 'canvas', 'flexbox', 'grid',
  'localstorage', 'sqlite', 'json', 'api', 'dom', 'utf8', 'viewport', 'responsivo', 'responsiva',
  'acessibilidade', 'contraste', 'semantica', 'semântica', 'componente', 'componentes', 'estilo', 'estilos',
];

const NOUN_INFLECTIONS_BASE = [
  'casa', 'sala', 'mesa', 'porta', 'janela', 'cadeira', 'sofa', 'cama', 'espelho', 'lampada',
  'parede', 'teto', 'piso', 'tapete', 'cortina', 'quadro', 'vaso', 'prato', 'copo', 'garfo',
  'faca', 'colher', 'panela', 'fogao', 'geladeira', 'microondas', 'balcao', 'armario', 'gaveta',
  'rua', 'avenida', 'praca', 'parque', 'ponte', 'esquina', 'bairro', 'cidade', 'estado', 'pais',
  'escola', 'colegio', 'faculdade', 'biblioteca', 'museu', 'teatro', 'cinema', 'estadio', 'ginásio',
  'mercado', 'padaria', 'farmacia', 'hospital', 'clinica', 'banco', 'correio', 'restaurante', 'hotel',
  'loja', 'shopping', 'oficina', 'garagem', 'aeroporto', 'estacao', 'porto', 'praia', 'campo', 'serra',
  'sol', 'lua', 'estrela', 'planeta', 'nuvem', 'chuva', 'vento', 'neve', 'raio', 'trovao',
  'rio', 'lago', 'mar', 'oceano', 'ilha', 'montanha', 'vale', 'cachoeira', 'floresta', 'bosque',
  'arvore', 'folha', 'galho', 'raiz', 'flor', 'semente', 'fruto', 'grama', 'pedra', 'areia',
  'cachorro', 'gato', 'passaro', 'peixe', 'cavalo', 'vaca', 'porco', 'ovelha', 'galinha', 'pato',
  'coelho', 'tartaruga', 'cobra', 'sapo', 'leao', 'tigre', 'urso', 'lobo', 'raposa', 'coruja',
  'aguia', 'golfinho', 'baleia', 'tubarao', 'borboleta', 'abelha', 'formiga', 'aranha', 'macaco', 'elefante',
  'amigo', 'amiga', 'irmao', 'irma', 'filho', 'filha', 'tio', 'tia', 'primo', 'prima',
  'avo', 'vizinho', 'colega', 'chefe', 'cliente', 'aluno', 'professor', 'medico', 'enfermeiro', 'engenheiro',
  'arquiteto', 'designer', 'programador', 'motorista', 'cozinheiro', 'padeiro', 'barbeiro', 'fotografo', 'musico', 'artista',
  'carro', 'moto', 'onibus', 'caminhao', 'trem', 'metro', 'aviao', 'helicoptero', 'barco', 'navio',
  'foguete', 'bicicleta', 'patinete', 'skate', 'roda', 'pneu', 'farol', 'volante', 'banco_auto', 'motor',
  'livro', 'caderno', 'folha_papel', 'revista', 'jornal', 'carta', 'envelope', 'lapis', 'caneta', 'borracha',
  'regua', 'tesoura', 'cola', 'mochila', 'estojo', 'pasta', 'agenda', 'mapa', 'globo', 'dicionario',
  'pao', 'leite', 'cafe', 'cha', 'suco', 'agua', 'arroz', 'feijao', 'macarrao', 'carne',
  'frango', 'peixe_comida', 'ovo', 'queijo', 'manteiga', 'sal', 'acucar', 'azeite', 'pimenta', 'alho',
  'cebola', 'tomate', 'batata', 'cenoura', 'alface', 'banana', 'maca', 'laranja', 'uva', 'morango',
  'abacaxi', 'melancia', 'limao', 'manga', 'pera', 'chocolate', 'bolo', 'torta', 'biscoito', 'sorvete',
];

function makePluralPt(word) {
  const clean = word.replace(/_/g, ' ').trim();
  if (clean.includes(' ') || clean.length < 3) return null;
  if (clean.endsWith('ao')) return clean.slice(0, -2) + 'oes';
  if (clean.endsWith('r') || clean.endsWith('z')) return clean + 'es';
  if (clean.endsWith('m')) return clean.slice(0, -1) + 'ns';
  if (clean.endsWith('l') && clean.length > 3) return clean.slice(0, -1) + 'is';
  if (clean.endsWith('s')) return null;
  return clean + 's';
}

export function buildMegaExpansionLexicon() {
  const rows = [];

  for (const [base, intent, forms] of VERB_CONJUGATIONS) {
    rows.push([base, base, 'VERB', intent, 11]);
    for (const f of forms) {
      rows.push([f, base, 'VERB', intent, 11]);
    }
  }

  for (const [word, intent] of COLOR_WORDS) {
    rows.push([word, word, 'COLOR', intent, 10]);
  }

  for (const [domainIntent, words] of Object.entries(EXTRA_DOMAIN_WORDS)) {
    for (const w of words) {
      const clean = w.replace(/_/g, ' ');
      rows.push([clean, clean, 'DOMAIN', domainIntent, 14]);
      const pl = makePluralPt(clean);
      if (pl && !words.includes(pl)) {
        rows.push([pl, clean, 'DOMAIN', domainIntent, 13]);
      }
    }
  }

  for (const w of EXTRA_COMMON_VOCAB) {
    rows.push([w, w, 'PT', null, 4]);
    const pl = makePluralPt(w);
    if (pl) rows.push([pl, w, 'PT', null, 3]);
  }

  for (const w of NOUN_INFLECTIONS_BASE) {
    const clean = w.replace(/_/g, ' ');
    rows.push([clean, clean, 'NOUN', null, 3]);
    const pl = makePluralPt(clean);
    if (pl) rows.push([pl, clean, 'NOUN', null, 3]);
  }

  return rows;
}
