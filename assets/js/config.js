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

  /* Menu: [seção da página (id), texto, ícone Lucide (https://lucide.dev/icons)]
     O site é uma página só: cada item rola até a seção com esse id. */
  menu: [
    ["#inicio", "Início", "house"],
    ["#servicos", "Serviços", "briefcase"],
    ["#projetos", "Projetos", "layout-grid"],
    ["#como-funciona", "Como funciona", "route"],
    ["#depoimentos", "Depoimentos", "message-square-quote"],
    ["#contato", "Contato", "send"],
  ],

  /* ---------- MASCOTE ----------
     Imagens em assets/img/mascote/<pose>.webp
     Para trocar uma pose, substitua o arquivo com o mesmo nome.

     {nome} = primeiro nome que o visitante informou na janela de boas-vindas.
     Se ele não informar, o trecho ", {nome}" some sozinho.
     Por isso escreva sempre ", {nome}" (com vírgula antes), nunca no começo da frase. */
  mascote: {
    // 1ª vez que o visitante chega a cada seção (chave = data-mascote da seção)
    paginas: {
      inicio:        ["boas-vindas", "Rapaz, tu já tá aqui, {nome}! Seja bem-vindo!"],
      projetos:      ["apontando", "Aqui é onde você vai conhecer meus projetos, {nome}. Se divirta!"],
      servicos:      ["notebook", "E aí, {nome}, tá gostando?"],
      "como-funciona": ["pensativo", "Rola aí, {nome}, e vê como é fácil!"],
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

  /* ---------- ORÇAMENTO (chat, antes de abrir o WhatsApp) ----------
     opcoes: botões mostrados (valor em reais, usado na regra).
     minimo: menor investimento aceito com 1 serviço e com 2 ou mais. */
  orcamento: {
    opcoes: [
      { rotulo: "Até R$ 500", valor: 500 },
      { rotulo: "R$ 1.500", valor: 1500 },
      { rotulo: "R$ 2.500", valor: 2500 },
      { rotulo: "R$ 3.000+", valor: 3000 },
    ],
    minimo: { umServico: 1500, variosServicos: 2500 },
  },

  /* ---------- PROJETOS ----------
     categoria: "sites" | "sistemas" | "aplicativos"
     url: endereço do projeto (só aparece como texto na barra da janela; não vira link).
     video/poster: gravação real do projeto (assets/video) e a imagem de capa.
     Sem poster, a capa mostra "Em breve".
     formato: "tela" (janela de navegador) ou "celular" (moldura de celular).
     Para adicionar, copie um bloco { ... } e edite. */
  projetos: [
    {
      categoria: "sites",
      titulo: "Studio Rebeca Cristina",
      descricao: "Site para manicure em Salvador: serviços, preços, galeria e agendamento pelo WhatsApp.",
      tags: ["Manicure", "Salvador", "Agendamento"],
      url: "https://studio-rebeca-cristina.vercel.app/",
      video: "assets/video/studio-rebeca.mp4", poster: "assets/video/studio-rebeca.webp", formato: "tela",
    },
    {
      categoria: "sites",
      titulo: "Assembleia de Deus Boca da Mata",
      descricao: "Site oficial da igreja: dias de culto, localização, fotos, pastores, departamentos com seus líderes e página de doações.",
      tags: ["Igreja", "Cultos", "Doações"],
      url: "https://adbocadamata.netlify.app/",
      video: "assets/video/assembleia-de-deus.mp4", poster: "assets/video/assembleia-de-deus.webp", formato: "tela",
    },
    {
      categoria: "sistemas",
      titulo: "Sistema de Gestão",
      descricao: "Central de chamados para a sua empresa: a equipe abre pedidos com foto, o técnico assume e acompanha até resolver. Tem painel com resumo do dia, controle de equipamentos por patrimônio, base de conhecimento com checklists. Pode testar à vontade: o que você fizer fica salvo só no seu navegador.",
      tags: ["Chamados", "Equipamentos", "Equipe"],
      url: "https://chamadosti-seven.vercel.app/",
      video: "assets/video/chamados.mp4", poster: "assets/video/chamados.webp", formato: "tela",
    },
    {
      categoria: "aplicativos",
      titulo: "Nota Up",
      descricao: "App para organizar a vida de estudante: notas e médias, atividades, projetos e calendário em um só lugar, com assistente de voz. Ótimo para escola, cursos e faculdade!",
      tags: ["Estudos", "Notas", "Calendário"],
      url: "https://nota-up.vercel.app/",
      video: "assets/video/nota-up.mp4", poster: "assets/video/nota-up.webp", formato: "tela",
    },
  ],
};
