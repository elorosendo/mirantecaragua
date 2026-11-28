/* ==========================================================================
   CONFIGURAÇÃO CENTRAL DO LANÇAMENTO
   --------------------------------------------------------------------------
   Tudo o que muda entre empreendimentos vive aqui. Para um próximo
   lançamento, duplique o projeto e edite apenas este arquivo + /assets.

   Regra de ouro: campo vazio ("" ou null) = o site esconde aquele elemento.
   Nunca preencha com dados não confirmados.
   ========================================================================== */

window.SITE = {
  /* ---------- Marca ---------- */
  brand: {
    name: "Estância Mirante",          // nome de trabalho (confirmar)
    tagline: "Uma casa. Infinitas possibilidades.",
    city: "Caraguatatuba",
    state: "SP",
  },

  /* ---------- Contato comercial ----------
     whatsapp: apenas dígitos, com DDI + DDD. Ex.: "5512999999999".
     Enquanto estiver vazio, todos os botões de WhatsApp ficam ocultos
     e o bloco de contato mostra a mensagem "canal em configuração". */
  contact: {
    whatsapp: "",
    message: "Olá! Vi o site da Estância Mirante e quero conhecer a casa.",
    visitMessage: "Olá! Gostaria de agendar uma visita à casa da Estância Mirante.",
    agentName: "",       // ex.: "Nome do corretor"
    creci: "",           // ex.: "CRECI 000000-F"
    phoneDisplay: "",    // ex.: "(12) 99999-9999"
    email: "",
    instagram: "",       // URL completa
  },

  /* ---------- Download do book / apresentação ---------- */
  downloads: {
    book: "",            // ex.: "assets/docs/apresentacao.pdf"
  },

  /* ---------- Imagens ----------
     Cada imagem usa dois tamanhos: <base>-800.webp e <base>-1600.webp.
     `optional: true` = arquivo ainda não enviado. O site testa se ele
     existe; se não existir, simplesmente não aparece (sem quebrar layout).
     Para incluir uma imagem nova, basta salvar os arquivos com o nome
     indicado em assets/img/. */
  images: {
    facadeDay:   { base: "assets/img/a01-fachada-dia",     alt: "Fachada frontal da casa ao entardecer, com a janela da sala, jardim, faixas de piso no estacionamento e a passagem lateral gramada" },
    living:      { base: "assets/img/a02-sala-cozinha",    alt: "Sala de estar vista do balcão da cozinha, com sofá, mesa de centro, rack de madeira e janela" },
    livingWide:  { base: "assets/img/a02-sala-vista-sofa",  alt: "Sala de estar vista do sofá, com a cozinha integrada, a porta de serviço e o corredor dos quartos ao fundo" },
    kitchen:     { base: "assets/img/a02-cozinha",         alt: "Cozinha com armários verde-oliva, geladeira, balcão com pia e banquetas; ao fundo, o corredor dos quartos" },
    suite:       { base: "assets/img/a03-suite",           alt: "Suíte com cama de casal, criados-mudos, guarda-roupa verde-oliva e janela com cortina" },
    kids:        { base: "assets/img/a04-quarto-infantil", alt: "Segundo quarto ambientado como quarto infantil, com cama de solteiro, armário e escrivaninha" },
    flex:        { base: "assets/img/a05-quarto-flexivel", alt: "Terceiro quarto ambientado como home office e quarto de hóspedes" },
    suiteBath:   { base: "assets/img/a06-banheiro-suite",  alt: "Banheiro da suíte com bancada escura, vaso, box de vidro e janela preta dentro do box" },
    socialBath:  { base: "assets/img/a07-banheiro-social", alt: "Banheiro social com bancada escura, vaso, box de vidro com ducha e janela alta" },
    laundry:     { base: "assets/img/a08-lavanderia",      alt: "Lavanderia externa aberta com máquina, tanque e prateleira" },
    corridor:    { base: "assets/img/a09-corredor",        alt: "Passagem lateral gramada ao longo da casa, com a lavanderia aberta e o quintal ao fundo" },
    backyard:    { base: "assets/img/a11-quintal",         alt: "Quintal com gramado, piso e mesa de jardim ao fim da tarde" },
    filmPoster:  { base: "assets/img/filme-capa",          alt: "Capa do filme: fachada da casa com o título Um novo lugar para chamar de seu" },
    garage:      { base: "assets/img/a10-garagem",         alt: "Garagem descoberta com faixas de concreto no gramado, muros bege e portão preto de lâminas horizontais" },
    facadeNight: { base: "assets/img/a12-fachada-noite",   alt: "Fachada da casa ao anoitecer, com a janela iluminada, jardim frontal e a passagem lateral com arandelas acesas" },
  },

  /* Slideshow do hero, na ordem. Imagens ausentes são puladas.
     label: legenda discreta exibida junto ao aviso de imagem ilustrativa. */
  heroSlides: [
    { key: "facadeNight", label: "Fachada ao anoitecer", pos: "36% 50%" },
    { key: "backyard",    label: "Quintal", pos: "38% 55%" },
    { key: "laundry",     label: "Lavanderia externa", pos: "50% 55%" },
  ],
  heroInterval: 6000,      // ms por imagem

  /* ---------- Galeria (ordem = narrativa) ---------- */
  gallery: [
    { key: "facadeDay",  room: "Fachada",           note: "Chegar em casa" },
    { key: "living",     room: "Sala de estar",     note: "3,70 × 4,50 m, integrada à cozinha" },
    { key: "livingWide", room: "Sala e cozinha",    note: "6,70 m integrados" },
    { key: "kitchen",    room: "Cozinha",           note: "3,70 × 2,20 m, com balcão e pia" },
    { key: "suite",      room: "Suíte",             note: "3,70 × 3,20 m, com banheiro próprio" },
    { key: "suiteBath",  room: "Banheiro da suíte", note: "Com janela no box" },
    { key: "kids",       room: "Quarto 2",          note: "2,65 × 3,20 m · hoje infantil, amanhã estudos" },
    { key: "flex",       room: "Quarto 3",          note: "2,65 × 3,20 m · home office ou hóspedes" },
    { key: "socialBath", room: "Banheiro social",   note: "Para a família e as visitas" },
    { key: "laundry",    room: "Lavanderia",        note: "Externa e aberta" },
    { key: "corridor",   room: "Passagem lateral",  note: "1,95 m até o quintal" },
    { key: "backyard",   room: "Quintal",           note: "6,00 × 4,50 m, privativo" },
    { key: "garage",     room: "Garagem",           note: "Descoberta, 6,00 × 5,40 m" },
    { key: "facadeNight",room: "Ao anoitecer",      note: "A casa acesa" },
  ],

  /* ---------- Filme ----------
     src: MP4 web (1080p, H.264). Deixe vazio enquanto não houver versão
     aprovada: o bloco vira uma sequência cinematográfica de imagens. */
  film: {
    src: "assets/filme_final_leve.mp4",
    poster: "filmPoster",    // chave de imagem; se não existir usa o hero
    duration: "55 s",
    portrait: true,          // vídeo vertical (974 × 1682): o quadro segue essa proporção
  },

  /* Clipes curtos (6 s) para momentos pontuais. Opcional. */
  clips: {
    backyard: "",            // ex.: "assets/video/v02-quintal.mp4"
  },

  /* ---------- Visitas 360° ----------
     Cada visita é uma página HTML autocontida em /tours.
     poster: base de imagem (<base>-800.webp e <base>-1600.webp).
     A primeira da lista é a visita em destaque. Lista vazia = seção oculta. */
  tours: [
    { id: "sala-cozinha",    room: "Sala e cozinha",     src: "tours/sala-cozinha.html",    poster: "assets/img/tour-sala-cozinha",    alt: "Vista 3D da sala e cozinha integradas, vazias, com o balcão de granito e frente verde",  note: "Demonstração ilustrativa" },
    { id: "corredor",        room: "Corredor",           src: "tours/corredor.html",        poster: "assets/img/tour-corredor",        alt: "Vista 3D do corredor interno com as portas de madeira dos quartos e do banheiro social", note: "Demonstração ilustrativa" },
    { id: "banheiro-social", room: "Banheiro social",    src: "tours/banheiro-social.html", poster: "assets/img/tour-banheiro-social", alt: "Vista 3D do banheiro social com bancada de granito, vaso e janela alta preta",          note: "Demonstração ilustrativa" },
    { id: "suite",           room: "Suíte",              src: "tours/suite.html",           poster: "assets/img/tour-suite",           alt: "Vista 3D da suíte vazia, com janela preta",                                               note: "Demonstração ilustrativa" },
    { id: "banheiro-suite",  room: "Banheiro da suíte",  src: "tours/banheiro-suite.html",  poster: "assets/img/tour-banheiro-suite",  alt: "Vista 3D do banheiro da suíte com bancada de granito e vaso",                             note: "Demonstração ilustrativa" },
    { id: "quarto-solteiro", room: "Quarto de solteiro", src: "tours/quarto-solteiro.html", poster: "assets/img/tour-quarto-solteiro", alt: "Vista 3D do quarto de solteiro vazio, com janela preta",                                   note: "Demonstração ilustrativa" },
    { id: "lavanderia",      room: "Lavanderia",         src: "tours/lavanderia.html",      poster: "assets/img/tour-lavanderia",      alt: "Vista 3D da lavanderia externa aberta, com tanque e a porta de serviço da cozinha",      note: "Demonstração ilustrativa" },
    { id: "quintal",         room: "Quintal",            src: "tours/quintal.html",         poster: "assets/img/tour-quintal",         alt: "Vista 3D do quintal gramado, sem móveis",                                                 note: "Demonstração ilustrativa" },
    { id: "garagem",         room: "Garagem",            src: "tours/garagem.html",         poster: "assets/img/tour-garagem",         alt: "Vista 3D da garagem descoberta com portão preto e faixas de concreto no gramado",         note: "Demonstração ilustrativa" },
  ],

  /* Planta simplificada aberta pelo botão "Ver planta" das visitas 360°.
     Retângulos em metros (x a partir da divisa esquerda, y a partir da rua),
     conforme a planta cotada. `tour` liga o cômodo à visita; sem `tour`, só o nome aparece. */
  planRooms: [
    { label: "Garagem",           tour: "garagem",         r: [0, 0, 6, 5.4], open: true },
    { label: "Sala e cozinha",    tour: "sala-cozinha",    r: [0.175, 5.55, 3.875, 12.25] },
    { label: "Banheiro social",   tour: "banheiro-social", r: [1.225, 12.39, 2.725, 14.7] },
    { label: "Lavanderia",        tour: "lavanderia",      r: [2.725, 12.39, 3.875, 14.7], open: true },
    { label: "Quarto 3",                                   r: [1.225, 14.85, 3.875, 18.05] },
    { label: "Quarto 2",          tour: "quarto-solteiro", r: [1.225, 18.2, 3.875, 21.4] },
    { label: "Banheiro da suíte", tour: "banheiro-suite",  r: [1.225, 21.55, 3.875, 23.1] },
    { label: "Suíte",             tour: "suite",           r: [0.175, 23.25, 3.875, 26.45] },
    { label: "Corredor",          tour: "corredor",        r: [0.175, 12.39, 1.075, 21.52] },
    { label: "Passagem lateral", r: [3.95, 5.4, 6, 26.6], vertical: true, open: true },
    { label: "Quintal",           tour: "quintal",         r: [0, 26.6, 6, 31.1], open: true },
  ],

  /* ---------- Plantas ---------- */
  /* src: versão para a página (1000 px de largura); zoom: versão para ampliar (2000 px).
     Planta vazia = não aparece. Com duas ou mais, surge o seletor. */
  plans: [
    {
      id: "cotada", label: "Cotada",
      src: "assets/plantas/planta-cotada-1000.webp",
      zoom: "assets/plantas/planta-cotada-2000.webp",
      alt: "Planta baixa cotada da residência térrea em terreno de 6,00 × 31,10 m: da rua para os fundos, estacionamento descoberto, sala de estar, cozinha, banheiro social e lavanderia externa, quarto 3, quarto 2, banheiro da suíte, suíte e quintal; corredor interno de 0,90 m e passagem lateral externa de 1,95 m.",
    },
    { id: "mobiliada", label: "Mobiliada", src: "", zoom: "", alt: "Planta baixa mobiliada e cotada" }, // ex.: "assets/plantas/planta-mobiliada-1000.webp"
  ],
  planDownload: "assets/plantas/planta-baixa-cotada.pdf",

  /* ---------- Localização ----------
     Preencher SOMENTE após confirmação. Campos vazios = ocultos. */
  /* ---------- Áreas ----------
     builtArea: área construída OFICIAL em m² (número, ex.: 86.5).
     Enquanto vazia, a seção Arquitetura destaca a área do terreno. */
  areas: {
    builtArea: null,
    lot: 180,            // área do terreno exibida na seção Arquitetura
  },

  location: {
    confirmed: false,
    neighborhood: "",        // ex.: "Estância Mirante"
    address: "",
    mapsEmbed: "",           // URL de embed do Google Maps
    mapsLink: "",
    nearby: [
      // { place: "Praia ...", time: "5 min de carro" },
    ],
  },

  /* ---------- Textos legais ---------- */
  legal:
    "Imagens ilustrativas geradas digitalmente. Mobiliário, decoração, paisagismo e acessórios não estão incluídos. Acabamentos sujeitos ao memorial descritivo.",
};
