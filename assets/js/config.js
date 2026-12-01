/* =============================================================
   Bembem - CONFIGURAÇÃO DO SITE
   Edite aqui: contatos, menu, projetos e falas/poses do mascote.
   (As cores ficam no topo de assets/css/style.css)
   ============================================================= */
window.BEMBEM = {
  marca: "Bembem",
  slogan: "Sua ideia ganha vida no digital.",

  contato: {
    whatsapp: "5571991155903",            // só números, com 55 + DDD
    whatsappTexto: "(71) 99115-5903",
    instagram: "lzndr010",                // sem @
  },

  /* Menu: [arquivo, texto, ícone Lucide (https://lucide.dev/icons)] */
  menu: [
    ["index.html", "Início", "house"],
    ["projetos.html", "Projetos", "layout-grid"],
    ["servicos.html", "Serviços", "briefcase"],
    ["como-funciona.html", "Como funciona", "route"],
    ["depoimentos.html", "Depoimentos", "message-square-quote"],
    ["contato.html", "Contato", "send"],
  ],

  /* ---------- MASCOTE ----------
     Imagens em assets/img/mascote/<pose>.webp
     Para trocar uma pose, substitua o arquivo com o mesmo nome.

     {nome} = primeiro nome que o visitante informou na janela de boas-vindas.
     Se ele não informar, o trecho ", {nome}" some sozinho.
     Por isso escreva sempre ", {nome}" (com vírgula antes), nunca no começo da frase. */
  mascote: {
    // 1ª visita a cada página (chave = data-page do <body>)
    paginas: {
      inicio:        ["boas-vindas", "Rapaz, tu já tá aqui, {nome}! Seja bem-vindo!"],
      projetos:      ["apontando", "Aqui é onde você vai conhecer meus projetos, {nome}. Se divirta!"],
      servicos:      ["notebook", "E aí, {nome}, tá gostando?"],
      "como-funciona": ["pensativo", "Arrasta aí, {nome}, e vê como é fácil!"],
      depoimentos:   ["joinha", "Olha só o que o pessoal tá falando, {nome}!"],
      contato:       ["vem-ca", "Bora dar vida à sua ideia, {nome}?"],
    },
    // Quando o visitante volta a uma página (sorteia sem repetir a anterior)
    retorno: [
      ["bracos-cruzados", "Voltou, foi, {nome}? Tô gostando de ver, hein!"],
      ["cintura", "De novo por aqui, {nome}? Já é de casa!"],
      ["piscando", "Eu sabia que você ia voltar, {nome}..."],
      ["acenando", "Opa, olha quem apareceu de novo, {nome}!"],
    ],
    // Ao tocar no mascote (pose rindo)
    cocegas: [
      "Ei, {nome}, isso faz cócegas!",
      "Peraí, {nome}, isso faz cócegas!",
      "Para, para! Hahaha!",
      "Assim eu não consigo trabalhar, {nome}!",
    ],
    voltar: "Voltei! Sentiu minha falta, {nome}?",
    comemorando: "Pronto! Mais um degrau que você subiu, {nome}!",
  },

  /* ---------- PROJETOS ----------
     categoria: "sites" | "sistemas" | "aplicativos"
     url: link do projeto. Deixe "" para mostrar "Em breve".
     Para adicionar, copie um bloco { ... } e edite. */
  projetos: [
    {
      categoria: "sites",
      titulo: "Studio Rebeca Cristina",
      descricao: "Site para manicure em Salvador: serviços, preços, galeria e agendamento pelo WhatsApp.",
      tags: ["Manicure", "Salvador", "Agendamento"],
      url: "", // [COLOCAR DEPOIS] ex.: "https://studiorebecacristina.com.br"
    },
    {
      categoria: "sites",
      titulo: "Seu negócio aqui",
      descricao: "Espaço reservado para o próximo site. Pode ser o seu!",
      tags: ["Em breve"],
      url: "",
    },
    {
      categoria: "sistemas",
      titulo: "Sistema de gestão",
      descricao: "Controle de clientes, agendamentos e estoque em um só lugar.",
      tags: ["Em breve"],
      url: "",
    },
    {
      categoria: "aplicativos",
      titulo: "Aplicativo sob medida",
      descricao: "App feito para o seu negócio ou projeto pessoal.",
      tags: ["Em breve"],
      url: "",
    },
  ],
};
