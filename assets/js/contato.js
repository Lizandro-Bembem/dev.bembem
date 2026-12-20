/* =============================================================
   CONTATO - assistente que conversa com o visitante, monta a
   mensagem (com saudação pelo horário do aparelho) e envia para
   o WhatsApp ou copia e abre o direct do Instagram.
   Para mudar as perguntas, edite a lista PASSOS.
   Catálogos de nichos e cores: assets/js/catalogos.js
   ============================================================= */
(() => {
  const C = BEMBEM;
  const { NICHOS, CORES } = C.catalogos;
  const SEM_DETALHES = "Não, é só isso";
  const SEM_COR = "Ainda não sei";
  const UM_MES = "Em até 1 mês";
  const OUTRO_NICHO = "Outro nicho";
  const PROGRESSO = "bembem-chat2"; // conversa guardada na aba (sessionStorage)
  const primeiro = (n) => n.split(" ")[0];

  /* Serviço escolhido no botão "Quero esse" (na seção Serviços), que abre chat.html?servico=...
     (links antigos contato.html?servico=... e index.html?servico=... também chegam aqui) */
  const servico = (() => {
    const titulo = new URLSearchParams(location.search).get("servico");
    if (!titulo) return null;
    let salvo = null;
    try { salvo = JSON.parse(sessionStorage.getItem("bembem-servico")); } catch {}
    return salvo && salvo.titulo === titulo && Array.isArray(salvo.itens) ? salvo : { titulo, itens: [] };
  })();

  /* ---------- PERGUNTAS ----------
     texto:     placeholder do campo (pergunta de escrever)
     opcoes:    botões de escolha única
     multi:     botões de escolha múltipla + botão "Enviar"
     catalogo:  botão que abre o catálogo de nichos
     paleta:    escolha de 3 cores principais + 1 opcional
     sugestoes: atalhos clicáveis junto do campo, do catálogo ou da paleta
     info:      só mostra uma informação e segue
     pular:     quando a pergunta não precisa ser feita */
  const ola = () => (r.nome ? `${r.nomeNovo ? "Prazer" : "Oi"}, ${primeiro(r.nome)}!` : "Oi!") + " Eu sou o assistente do Bembem Dev.";
  const PASSOS = [
    { chave: "servico", info: true, pular: () => !servico, pergunta: () => `${ola()} Já anotei o serviço que você escolheu:` },
    { chave: "nicho", catalogo: true, pular: () => !!servico, pergunta: () => `${ola()} Qual é o seu nicho?` },
    { chave: "tipos", multi: ["Site", "Aplicativo", "Sistema"], pergunta: () => "E o que você precisa? Pode escolher mais de um." },
    { chave: "prazo", opcoes: ["O quanto antes", UM_MES, "Sem pressa"],
      pergunta: () => (servico ? "Qual prazo você deseja para o projeto?" : "Para quando você precisa?") },
    { chave: "cor", paleta: true, sugestoes: [SEM_COR],
      pergunta: () => `Quais cores você imagina para ${servico ? "o" : "o seu"} projeto? Escolha 3 cores principais e, se quiser, mais 1 opcional.` },
    { chave: "detalhes", texto: "Escreva aqui", sugestoes: [SEM_DETALHES], pergunta: () => "Deseja adicionar alguma sugestão ou informação?",
      aviso: "Antes de você escrever, um pedido: use palavras com respeito e honestidade. Assim a gente conversa melhor!" },
    // sem nome não há contato: quem pulou a janela de boas-vindas informa o nome aqui, no fim
    { chave: "nome", texto: "Seu nome", pular: () => !!r.nome, pergunta: () => "Coloque aqui o seu nome para finalizarmos o atendimento." },
  ];

  /* ---------- MENSAGEM ---------- */
  // 5h-11h59 bom dia | 12h-17h59 boa tarde | 18h-4h59 boa noite
  const saudacao = (h) => (h >= 5 && h < 12 ? "bom dia" : h >= 12 && h < 18 ? "boa tarde" : "boa noite");
  const juntar = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}` : xs[0]);
  const nomeCor = (c) => `${c.nome} (${c.hex})`;
  function mensagem(r, h = new Date().getHours()) {
    const oQue = /pessoal/i.test(r.nicho || "") ? "o meu projeto" : "o meu negócio";
    const pedido = r.servico
      ? `tenho interesse no serviço "${r.servico.titulo}"`
      : `queria criar ${juntar(r.tipos.map((t) => `um ${t.toLowerCase()}`))} para ${oQue}`;
    const linhas = [`Olá Bembem Dev, ${saudacao(h)}! Me chamo ${r.nome} e ${pedido}.`, ""];
    if (r.servico) {
      linhas.push(`• Serviço: ${r.servico.titulo}`);
      if (r.servico.itens.length) linhas.push(`• Inclui: ${r.servico.itens.join(", ")}`);
      if (r.tipos) linhas.push(`• Serviços: ${r.tipos.join(", ")}`);
    } else {
      linhas.push(`• Nicho: ${r.nicho}`, `• Serviços: ${r.tipos.join(", ")}`);
    }
    linhas.push(`• Prazo: ${r.prazo}`);
    if (r.prazo === UM_MES && r.periodo) linhas.push(`• Período: ${r.periodo}`);
    if (r.cor === SEM_COR || !r.paleta) linhas.push(`• Cores: ${SEM_COR}`);
    else {
      linhas.push(`• Cores principais: ${r.paleta.slice(0, 3).map(nomeCor).join(", ")}`);
      if (r.paleta[3]) linhas.push(`• Cor opcional: ${nomeCor(r.paleta[3])}`);
    }
    if (r.detalhes && r.detalhes !== SEM_DETALHES) linhas.push(`• Sugestões: ${r.detalhes}`);
    return linhas.join("\n");
  }
  const dataBR = (iso) => iso.split("-").reverse().join("/");
  // mesma data 1 mês depois; se o mês seguinte não tem esse dia, vai para o último dia dele (31/01 → 28/02)
  function maisUmMes(iso) {
    const [a, m, d] = iso.split("-").map(Number); // m: 1-12; Date.UTC(a, m, ...) já é o mês seguinte
    const ultimo = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(a, m, Math.min(d, ultimo))).toISOString().slice(0, 10);
  }

  // autoteste rápido (aparece no console se algo quebrar)
  const azul = { nome: "Azul-marinho", hex: "#000080" }, branco = { nome: "Branco", hex: "#FFFFFF" }, laranja = { nome: "Laranja", hex: "#FFA500" };
  console.assert(saudacao(4) === "boa noite" && saudacao(5) === "bom dia" && saudacao(11) === "bom dia"
    && saudacao(12) === "boa tarde" && saudacao(17) === "boa tarde" && saudacao(18) === "boa noite" && saudacao(0) === "boa noite", "saudação errada");
  console.assert(mensagem({ nome: "Ana Lima", nicho: "Barbearia", tipos: ["Site", "Aplicativo", "Sistema"], prazo: UM_MES, periodo: "05/12/2026 até 20/12/2026", cor: "paleta", paleta: [azul, branco, laranja, null], detalhes: SEM_DETALHES }, 9)
    === "Olá Bembem Dev, bom dia! Me chamo Ana Lima e queria criar um site, um aplicativo e um sistema para o meu negócio.\n\n• Nicho: Barbearia\n• Serviços: Site, Aplicativo, Sistema\n• Prazo: Em até 1 mês\n• Período: 05/12/2026 até 20/12/2026\n• Cores principais: Azul-marinho (#000080), Branco (#FFFFFF), Laranja (#FFA500)", "mensagem errada");
  console.assert(mensagem({ nome: "Bia", servico: { titulo: "Loja", itens: ["Catálogo", "Preços"] }, tipos: ["Site"], prazo: "Sem pressa", periodo: "antigo", cor: SEM_COR, paleta: [azul, branco, laranja, azul], detalhes: "Quero logo" }, 14)
    === "Olá Bembem Dev, boa tarde! Me chamo Bia e tenho interesse no serviço \"Loja\".\n\n• Serviço: Loja\n• Inclui: Catálogo, Preços\n• Serviços: Site\n• Prazo: Sem pressa\n• Cores: Ainda não sei\n• Sugestões: Quero logo", "mensagem do serviço errada");
  console.assert(mensagem({ nome: "Cai", nicho: "Blog", tipos: ["Site"], prazo: "Sem pressa", cor: "paleta", paleta: [azul, branco, laranja, azul] }, 20).endsWith("• Cor opcional: Azul-marinho (#000080)"), "cor opcional errada");
  console.assert(dataBR("2026-12-05") === "05/12/2026", "data errada");
  console.assert(maisUmMes("2026-12-06") === "2027-01-06" && maisUmMes("2026-12-31") === "2027-01-31"
    && maisUmMes("2027-01-31") === "2027-02-28" && maisUmMes("2028-01-31") === "2028-02-29"
    && maisUmMes("2026-03-31") === "2026-04-30" && maisUmMes("2026-02-28") === "2026-03-28", "1 mês errado");

  /* ---------- TELA DO CHAT ---------- */
  const chat = document.getElementById("chat");
  const msgs = document.getElementById("msgs");
  const opcoes = document.getElementById("opcoes");
  const entrada = document.getElementById("entrada");
  const campo = document.getElementById("resposta");
  const anteriorBtn = document.getElementById("anterior");
  const lento = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  // historico: perguntas já feitas, com quantas mensagens havia antes de cada uma (para o "Anterior")
  let r, passo, historico = [], conversa = 0;

  const rolar = () => msgs.scrollTo({ top: msgs.scrollHeight, behavior: lento ? "smooth" : "auto" });
  // as opções e o campo aparecem depois da mensagem (e o teclado do celular encolhe a tela):
  // a conversa encolhe junto, então desce de novo para a última mensagem não ficar escondida
  if ("ResizeObserver" in window) new ResizeObserver(() => msgs.scrollTo({ top: msgs.scrollHeight })).observe(msgs);

  function balao(texto, quem) {
    const b = document.createElement("div");
    b.className = `chat__msg chat__msg--${quem}`;
    b.textContent = texto;
    msgs.append(b);
    rolar();
    return b;
  }

  // mostra "digitando..." e depois a fala do assistente
  function assistente(texto) {
    const id = conversa;
    const digitando = balao("", "bot");
    digitando.classList.add("chat__msg--digitando");
    digitando.innerHTML = "<i></i><i></i><i></i>";
    digitando.setAttribute("aria-label", "Digitando");
    return new Promise((ok) => setTimeout(() => {
      if (id !== conversa) return digitando.remove(); // recomeçou ou voltou no meio
      digitando.classList.remove("chat__msg--digitando");
      digitando.removeAttribute("aria-label");
      digitando.textContent = texto;
      rolar();
      ok();
    }, lento ? 700 : 0));
  }

  function botao(texto, classe, aoClicar) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = classe;
    b.textContent = texto;
    b.addEventListener("click", aoClicar);
    opcoes.append(b);
    return b;
  }

  // a resposta dada antes (ao voltar com "Anterior") fica marcada
  const mostrarOpcoes = (lista, aoClicar, atual) =>
    lista.forEach((t) => botao(t, `chat__opcao${t === atual ? " chat__opcao--atual" : ""}`, () => aoClicar(t)));
  const escolherPrazo = (t) => (t === UM_MES ? pedirDatas() : responder(t));

  function mostrarCampo(placeholder, valor = "") {
    entrada.hidden = false;
    campo.placeholder = placeholder;
    campo.value = valor;
    // no celular não foca sozinho, para o teclado não pular na cara da pessoa
    if (matchMedia("(pointer: fine)").matches) campo.focus({ preventScroll: true });
  }

  function limpar() {
    opcoes.innerHTML = "";
    entrada.hidden = true;
    fecharCatalogo();
  }

  /* ---------- PROGRESSO (Anterior + guardar ao trocar de página) ---------- */
  function marcarEtapa(extra) {
    historico.push({ passo, marca: msgs.children.length, ...extra });
    anteriorBtn.disabled = historico.length < 2;
    try {
      sessionStorage.setItem(PROGRESSO, JSON.stringify({ servico: servico?.titulo || "", r: { ...r, servico: null }, historico, html: msgs.innerHTML }));
    } catch {}
  }

  // volta para a etapa marcada no topo do histórico, apagando as mensagens depois dela
  function reabrirUltima() {
    const { passo: alvo, marca, outro } = historico.pop();
    conversa++; // cancela falas que ainda estavam "digitando"
    while (msgs.children.length > marca) msgs.lastChild.remove();
    passo = alvo;
    outro ? pedirOutroNicho() : perguntar(true);
  }

  // "Outro nicho": a pessoa escreve o nicho no campo
  function pedirOutroNicho() {
    limpar();
    marcarEtapa({ outro: true }); // "Anterior" daqui volta para o catálogo
    assistente("Sem problema! Escreva aqui qual é o seu nicho.").then(() => mostrarCampo("Ex.: loja de bolos de pote", r.nicho || ""));
  }

  function voltar() {
    if (historico.length < 2) return;
    historico.pop();
    reabrirUltima();
  }
  anteriorBtn.addEventListener("click", voltar);

  function perguntar(forcar) {
    if (!forcar) while (passo < PASSOS.length && PASSOS[passo].pular?.()) passo++;
    if (passo >= PASSOS.length) return finalizar();
    const p = PASSOS[passo];
    limpar();
    if (!p.info) marcarEtapa();
    const antes = typeof r[p.chave] === "string" && !(p.sugestoes || []).includes(r[p.chave]) ? r[p.chave] : "";
    assistente(p.pergunta(r)).then(() => (p.aviso ? assistente(p.aviso) : null)).then(() => {
      if (p.info) {
        balao([`Serviço: ${servico.titulo}`, ...servico.itens.map((i) => `✓ ${i}`)].join("\n"), "resumo");
        passo++;
        return perguntar();
      }
      if (p.opcoes) return mostrarOpcoes(p.opcoes, escolherPrazo, r[p.chave]);
      if (p.multi) return escolherVarios(p.multi);
      if (p.paleta) { // "Ainda não sei" em destaque, logo acima da paleta
        montarPaleta();
        p.sugestoes.forEach((t) => opcoes.prepend(botao(t, `btn btn--bloco btn--claro chat__nao-sei${t === r[p.chave] ? " chat__opcao--atual" : ""}`, () => responder(t))));
        return C.icones();
      }
      if (p.catalogo) {
        const b = botao("Ver catálogo de nichos", "btn btn--bloco chat__catalogo-btn", () => catalogoNichos(b));
        b.insertAdjacentHTML("afterbegin", '<i data-lucide="layout-grid"></i>');
        C.icones();
        return;
      }
      mostrarOpcoes(p.sugestoes || [], responder, r[p.chave]);
      mostrarCampo(p.texto, antes);
    });
  }

  // texto = o que aparece no balão; valor = o que fica guardado (padrão: o próprio texto)
  // cores = amostras mostradas no balão
  function responder(texto, valor = texto, cores = []) {
    const p = PASSOS[passo];
    texto = texto.trim().replace(/[ \t]+/g, " ");
    if (!texto || (p.chave === "nome" && texto.length < 2)) {
      campo.classList.remove("erro"); void campo.offsetWidth; campo.classList.add("erro");
      campo.focus();
      return;
    }
    const b = balao(texto, "eu");
    if (cores.length) b.insertAdjacentHTML("afterbegin", `<span class="chat__amostras">${cores.map((hex) => `<span class="chat__amostra" style="background:${hex}"></span>`).join("")}</span>`);
    r[p.chave] = typeof valor === "string" ? valor.trim().replace(/\s+/g, " ") : valor;
    if (p.chave === "nome") { C.salvarNome(r.nome); r.nomeNovo = true; }
    passo++;
    // veio do "Rever serviços" do orçamento: as outras respostas continuam valendo, volta direto ao resumo
    if (p.chave === "tipos" && r.revendo) { delete r.revendo; passo = PASSOS.length; }
    perguntar();
  }

  entrada.addEventListener("submit", (e) => { e.preventDefault(); responder(campo.value); });
  campo.addEventListener("input", () => campo.classList.remove("erro"));

  /* ---------- ESCOLHA MÚLTIPLA (Site, Aplicativo, Sistema) ---------- */
  function escolherVarios(lista) {
    const marcados = new Set(Array.isArray(r.tipos) ? r.tipos : []);
    const enviar = botao("", "btn btn--bloco chat__mandar", () => {
      const escolhidos = lista.filter((t) => marcados.has(t));
      if (escolhidos.length) responder(escolhidos.join(", "), escolhidos);
    });
    const atualizar = () => {
      enviar.hidden = !marcados.size;
      enviar.innerHTML = `Enviar ${marcados.size > 1 ? `${marcados.size} opções` : "opção"} <i data-lucide="send-horizontal"></i>`;
      C.icones();
    };
    lista.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chat__opcao chat__opcao--marcar";
      b.setAttribute("aria-pressed", marcados.has(t));
      b.innerHTML = '<i data-lucide="check"></i><span></span>';
      b.querySelector("span").textContent = t;
      b.addEventListener("click", () => {
        marcados.has(t) ? marcados.delete(t) : marcados.add(t);
        b.setAttribute("aria-pressed", marcados.has(t));
        atualizar();
      });
      opcoes.insertBefore(b, enviar);
    });
    atualizar();
  }

  /* ---------- "EM ATÉ 1 MÊS": período com duas datas ---------- */
  function pedirDatas() {
    const hoje = new Date();
    const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    opcoes.innerHTML = `
      <div class="chat__datas">
        <label>Começando de: <input type="date" id="data-ini" min="${iso(hoje)}" required></label>
        <label>Até o dia: <input type="date" id="data-fim" min="${maisUmMes(iso(hoje))}" required></label>
        <p class="chat__aviso" aria-live="polite"></p>
        <button class="btn btn--bloco" type="button" id="datas-ok">Confirmar datas <i data-lucide="calendar-check"></i></button>
        <button class="chat__voltar" type="button" id="datas-voltar">Escolher outro prazo</button>
      </div>`;
    C.icones();
    const ini = opcoes.querySelector("#data-ini"), fim = opcoes.querySelector("#data-fim");
    const aviso = opcoes.querySelector(".chat__aviso");
    // prazo mínimo de 1 mês: a data final vai de (inicial + 1 mês) em diante
    const minimo = () => maisUmMes(ini.value || iso(hoje));
    const regra = () => `A data final deve ser ${dataBR(minimo())} ou depois (prazo mínimo de 1 mês).`;
    if (r.datas) { ini.value = r.datas[0]; fim.value = r.datas[1]; fim.min = minimo(); } // escolhidas antes
    ini.addEventListener("change", () => {
      fim.min = minimo();
      if (fim.value && fim.value < fim.min) fim.value = ""; // ficou menor que 1 mês: escolher de novo
      aviso.textContent = ini.value ? regra() : "";
    });
    fim.addEventListener("change", () => { aviso.textContent = fim.value && fim.value < minimo() ? regra() : ""; });
    opcoes.querySelector("#datas-ok").addEventListener("click", () => {
      if (!ini.value || !fim.value) return (aviso.textContent = "Escolha as duas datas.");
      if (ini.value < iso(hoje)) return (aviso.textContent = "A data inicial não pode ser no passado.");
      if (fim.value < minimo()) return (aviso.textContent = regra());
      r.datas = [ini.value, fim.value];
      r.periodo = `${dataBR(ini.value)} até ${dataBR(fim.value)}`;
      responder(`${UM_MES}\nComeçando de: ${dataBR(ini.value)}\nAté o dia: ${dataBR(fim.value)}`, UM_MES);
    });
    opcoes.querySelector("#datas-voltar").addEventListener("click", () => {
      opcoes.innerHTML = "";
      mostrarOpcoes(PASSOS[passo].opcoes, escolherPrazo, r.prazo);
    });
    ini.focus({ preventScroll: true });
  }

  /* ---------- PALETA: 3 cores principais + 1 opcional ----------
     Cada espaço abre o catálogo de cores; a pré-visualização mostra a
     combinação num mini site. Dá para trocar qualquer cor antes de enviar. */
  const ROTULOS = ["Cor 1", "Cor 2", "Cor 3", "Opcional"];
  function montarPaleta() {
    const paleta = Array.isArray(r.paleta) ? r.paleta.slice() : [null, null, null, null];
    const caixa = document.createElement("div");
    caixa.className = "paleta";
    caixa.innerHTML = `
      <div class="paleta__espacos"></div>
      <div class="paleta__previa" aria-hidden="true">
        <span class="paleta__barra"><i></i><i></i></span>
        <span class="paleta__titulo"></span>
        <span class="paleta__linha"></span><span class="paleta__linha paleta__linha--curta"></span>
        <span class="paleta__botao"></span>
        <span class="paleta__extra"></span>
      </div>
      <p class="paleta__dica" aria-live="polite"></p>
      <button class="btn btn--bloco" type="button" disabled>Enviar cores <i data-lucide="send-horizontal"></i></button>`;
    opcoes.prepend(caixa);
    const espacos = caixa.querySelector(".paleta__espacos");
    const previa = caixa.querySelector(".paleta__previa");
    const dica = caixa.querySelector(".paleta__dica");
    const enviar = caixa.querySelector(".btn");

    function desenhar() {
      espacos.innerHTML = "";
      paleta.forEach((c, i) => {
        const vaga = document.createElement("div");
        vaga.className = `paleta__vaga${c ? " paleta__vaga--cheia" : ""}${i === 3 ? " paleta__vaga--opcional" : ""}`;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "paleta__espaco";
        b.setAttribute("aria-label", c ? `${ROTULOS[i]}: ${c.nome} ${c.hex}. Toque para trocar` : `Escolher ${ROTULOS[i].toLowerCase()}`);
        b.innerHTML = `<span class="paleta__cor"${c ? ` style="background:${c.hex}"` : ""}>${c ? "" : '<i data-lucide="plus"></i>'}</span><small></small><span class="paleta__nome"></span>`;
        b.querySelector("small").textContent = ROTULOS[i];
        b.querySelector(".paleta__nome").textContent = c ? c.hex : "Escolher";
        b.addEventListener("click", () => catalogoCores(b, (it) => { paleta[i] = { nome: it.rotulo, hex: it.sub }; desenhar(); }, c?.nome));
        vaga.append(b);
        if (c && i === 3) { // a opcional pode ser tirada
          const tirar = document.createElement("button");
          tirar.type = "button";
          tirar.className = "paleta__tirar";
          tirar.setAttribute("aria-label", "Remover a cor opcional");
          tirar.innerHTML = '<i data-lucide="x"></i>';
          tirar.addEventListener("click", () => { paleta[3] = null; desenhar(); });
          vaga.append(tirar);
        }
        espacos.append(vaga);
      });
      paleta.forEach((c, i) => previa.style.setProperty(`--c${i + 1}`, c ? c.hex : ""));
      previa.classList.toggle("paleta__previa--extra", !!paleta[3]);
      const faltam = paleta.slice(0, 3).filter((c) => !c).length;
      enviar.disabled = !!faltam;
      dica.textContent = faltam ? `Escolha mais ${faltam} cor${faltam > 1 ? "es" : ""} principa${faltam > 1 ? "is" : "l"}. A 4ª é opcional.` : "Tudo certo! Toque numa cor para trocar ou envie.";
      C.icones();
    }

    enviar.addEventListener("click", () => {
      if (paleta.slice(0, 3).some((c) => !c)) return;
      r.paleta = paleta.slice();
      const usadas = paleta.filter(Boolean);
      const texto = paleta.map((c, i) => (c ? `${ROTULOS[i]}: ${c.nome} — ${c.hex}` : "")).filter(Boolean).join("\n");
      responder(texto, usadas.map(nomeCor).join(", "), usadas.map((c) => c.hex));
    });
    desenhar();
  }

  /* ---------- CATÁLOGO (janela dentro do chat, reutilizada por nichos e cores) ----------
     grupos: [{ nome?, itens: [{ rotulo, sub?, cor?, busca?, sempre? }] }]
     aoAbrir(item): clicar no item navega (ex.: família de cor) em vez de selecionar
     aoEscolher(item): botão de baixo, com o item selecionado (só um por vez)
     selecionado: rótulo que já vem marcado (resposta dada antes) */
  const normalizar = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  console.assert(normalizar("Sobrancelhas Ótica") === "sobrancelhas otica", "busca sem acento quebrou");
  let catalogoAberto = null;

  /* Barra de rolagem lateral: o catálogo pode cobrir quase a tela toda e prender o dedo
     nele; enquanto estiver aberto, esta barra deixa a pessoa rolar a página. */
  const barra = document.createElement("div");
  barra.className = "rolagem";
  barra.setAttribute("aria-hidden", "true"); // a página continua rolando normalmente pelo teclado/leitor
  barra.innerHTML = "<i></i>";
  document.body.append(barra);
  const alca = barra.firstChild;
  const pagina = document.documentElement;
  // medidas guardadas (ler o layout a cada movimento do dedo deixava a barra travando)
  let g = { topo: 0, curso: 1, max: 0 };
  function medir() {
    const caixa = barra.getBoundingClientRect(), total = pagina.scrollHeight;
    const h = Math.min(56, Math.max(32, (caixa.height * innerHeight) / total));
    alca.style.height = `${h}px`;
    g = { topo: caixa.top, curso: Math.max(1, caixa.height - h), max: Math.max(0, total - innerHeight) };
  }
  // alvo = posição da página para onde ela está deslizando (null = parada, só acompanha)
  let alvo = null, arrastando = false, pega = 0, quadro = 0;
  const alvoDoDedo = (y) => (Math.min(1, Math.max(0, (y - pega - g.topo) / g.curso))) * g.max;
  // um único passo por quadro: a página desliza até o alvo e a alça acompanha
  function acompanhar() {
    if (alvo !== null) {
      const d = alvo - scrollY;
      if (Math.abs(d) < 1 || !lento) { scrollTo(0, alvo); if (!arrastando) alvo = null; }
      else scrollTo(0, scrollY + d * (arrastando ? 0.45 : 0.2));
    }
    // arrastando, a alça fica colada no dedo; senão, segue a página (inclusive rolagem feita com o dedo na tela)
    const pos = arrastando && alvo !== null ? alvo : scrollY;
    alca.style.transform = `translateY(${g.max ? (Math.min(pos, g.max) / g.max) * g.curso : 0}px)`;
    quadro = requestAnimationFrame(acompanhar);
  }
  barra.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    barra.setPointerCapture(e.pointerId);
    medir();
    const a = alca.getBoundingClientRect();
    // agarrou a alça: arrasta de onde pegou; tocou no trilho: a alça vai até o dedo
    pega = e.clientY >= a.top - 8 && e.clientY <= a.bottom + 8 ? e.clientY - a.top : a.height / 2;
    arrastando = true;
    alvo = alvoDoDedo(e.clientY);
    barra.classList.add("arrastando");
  });
  // o iPhone às vezes ignora o touch-action:none e rola a página junto com o dedo,
  // no sentido contrário ao da barra (a tela fica indo e voltando): aqui ele é barrado
  const travar = (e) => e.preventDefault();
  barra.addEventListener("touchstart", travar, { passive: false });
  barra.addEventListener("touchmove", travar, { passive: false });
  barra.addEventListener("pointermove", (e) => { if (arrastando) alvo = alvoDoDedo(e.clientY); });
  const soltar = () => { arrastando = false; barra.classList.remove("arrastando"); };
  barra.addEventListener("pointerup", soltar);
  barra.addEventListener("pointercancel", soltar);
  addEventListener("resize", () => { if (barra.classList.contains("visivel")) medir(); });
  const mostrarBarra = (sim) => {
    cancelAnimationFrame(quadro);
    alvo = null; soltar();
    // o <html> rola suave pelo CSS; com a barra, quem anima a rolagem é o passo acima
    pagina.style.scrollBehavior = sim ? "auto" : "";
    if (sim) { medir(); acompanhar(); }
    barra.classList.toggle("visivel", sim);
  };

  function fecharCatalogo(devolverFoco) {
    if (!catalogoAberto) return;
    const { caixa, origem } = catalogoAberto;
    catalogoAberto = null;
    mostrarBarra(false);
    caixa.classList.add("saindo");
    setTimeout(() => caixa.remove(), 250);
    if (devolverFoco && origem?.isConnected) origem.focus({ preventScroll: true });
  }

  function catalogo(o) {
    if (catalogoAberto) { catalogoAberto.caixa.remove(); catalogoAberto = null; }
    const caixa = document.createElement("div");
    caixa.className = "catalogo";
    caixa.setAttribute("role", "dialog");
    caixa.setAttribute("aria-label", o.titulo);
    caixa.innerHTML = `
      <div class="catalogo__topo">
        ${o.voltar ? '<button class="icone-btn catalogo__voltar" type="button" aria-label="Voltar para as famílias"><i data-lucide="arrow-left"></i></button>' : ""}
        <strong></strong>
        <button class="icone-btn catalogo__fechar" type="button" aria-label="Fechar catálogo"><i data-lucide="x"></i></button>
      </div>
      ${o.busca ? `<label class="catalogo__busca"><i data-lucide="search"></i><span class="sr-only">Pesquisar</span><input type="search" placeholder="${o.busca}" autocomplete="off" enterkeyhint="search"></label>` : ""}
      <div class="catalogo__lista"></div>
      ${o.botao ? `<div class="catalogo__base"><button class="btn btn--bloco" type="button" disabled>${o.botao}</button></div>` : ""}`;
    caixa.querySelector("strong").textContent = o.titulo;
    const lista = caixa.querySelector(".catalogo__lista");
    const confirmar = caixa.querySelector(".catalogo__base .btn");
    const busca = caixa.querySelector(".catalogo__busca input");
    let escolhido = o.selecionado ? o.grupos.flatMap((g) => g.itens).find((it) => it.rotulo === o.selecionado) || null : null;
    if (escolhido && confirmar) { confirmar.disabled = false; confirmar.textContent = `${o.botao}: ${escolhido.rotulo}`; }

    function desenhar() {
      const q = busca ? normalizar(busca.value.trim()) : "";
      lista.innerHTML = "";
      let achou = 0;
      o.grupos.forEach((g) => {
        // busca pelo nome em português e pelo nome no idioma da tela
        const itens = g.itens.filter((it) => it.sempre || !q || normalizar(`${it.rotulo} ${C.t(it.rotulo)} ${it.busca || ""} ${g.nome || ""} ${C.t(g.nome || "")}`).includes(q));
        if (!itens.length) return;
        achou += itens.filter((it) => !it.sempre).length;
        if (g.nome) {
          const h = document.createElement("p");
          h.className = "catalogo__grupo";
          h.textContent = g.nome;
          lista.append(h);
        }
        const grade = document.createElement("div");
        grade.className = "catalogo__grade";
        itens.forEach((it) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "catalogo__item";
          if (!o.aoAbrir) b.setAttribute("aria-pressed", it === escolhido);
          if (it.cor) b.innerHTML = `<span class="catalogo__cor" style="background:${it.cor}"></span>`;
          b.insertAdjacentHTML("beforeend", `<span class="catalogo__nome"></span>${it.sub ? "<small></small>" : ""}`);
          b.querySelector(".catalogo__nome").textContent = it.rotulo;
          if (it.sub) b.querySelector("small").textContent = it.sub;
          b.addEventListener("click", () => {
            if (o.aoAbrir) return o.aoAbrir(it);
            escolhido = it;
            lista.querySelectorAll("[aria-pressed]").forEach((x) => x.setAttribute("aria-pressed", x === b));
            confirmar.disabled = false;
            confirmar.textContent = `${o.botao}: ${it.rotulo}`;
          });
          grade.append(b);
        });
        lista.append(grade);
      });
      if (q && !achou) {
        const v = document.createElement("p");
        v.className = "catalogo__vazio";
        v.textContent = o.vazio || "Nada encontrado. Tente outra palavra.";
        lista.prepend(v);
      }
    }

    busca?.addEventListener("input", () => { desenhar(); lista.scrollTop = 0; });
    confirmar?.addEventListener("click", () => {
      if (!escolhido) return;
      const it = escolhido;
      fecharCatalogo(true);
      o.aoEscolher(it);
    });
    caixa.querySelector(".catalogo__fechar").addEventListener("click", () => fecharCatalogo(true));
    caixa.querySelector(".catalogo__voltar")?.addEventListener("click", o.voltar);
    caixa.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); fecharCatalogo(true); } });

    desenhar();
    chat.append(caixa);
    catalogoAberto = { caixa, origem: o.origem };
    mostrarBarra(chat.offsetHeight > innerHeight * 0.7); // só quando o catálogo ocupa quase a tela
    C.icones();
    // centraliza o item já escolhido só dentro da lista (scrollIntoView rolaria a página inteira)
    const marcado = caixa.querySelector('[aria-pressed="true"]');
    if (marcado) lista.scrollTop = marcado.offsetTop - lista.offsetTop - (lista.clientHeight - marcado.offsetHeight) / 2;
    // no celular não foca a busca (o teclado cobriria o catálogo)
    const foco = matchMedia("(pointer: fine)").matches && busca ? busca : caixa.querySelector(".catalogo__fechar");
    foco.focus({ preventScroll: true });
  }

  function catalogoNichos(origem) {
    catalogo({
      origem,
      titulo: "Catálogo de nichos",
      busca: "Pesquisar nicho (ex.: barbearia)",
      vazio: `Nada encontrado. Escolha "${OUTRO_NICHO}" e escreva o seu.`,
      botao: "Escolher Nicho",
      selecionado: r.nicho,
      grupos: [
        ...Object.entries(NICHOS).map(([nome, itens]) => ({ nome, itens: itens.map((rotulo) => ({ rotulo })) })),
        { nome: "Não encontrou?", itens: [{ rotulo: OUTRO_NICHO, sempre: true }] },
      ],
      aoEscolher: (it) => {
        if (it.rotulo !== OUTRO_NICHO) return responder(it.rotulo);
        pedirOutroNicho();
      },
    });
  }

  // aoEscolher(item) recebe o tom escolhido; selecionado = nome do tom que já estava no espaço
  function catalogoCores(origem, aoEscolher, selecionado) {
    const familiaAtual = selecionado && Object.keys(CORES).find((f) => CORES[f].some(([n]) => n === selecionado));
    const tons = (fam) => catalogo({
      origem,
      titulo: `Tons: ${fam}`,
      voltar: () => catalogoCores(origem, aoEscolher),
      botao: "Escolher cor",
      selecionado,
      grupos: [{ itens: CORES[fam].map(([rotulo, hex]) => ({ rotulo, sub: hex, cor: hex })) }],
      aoEscolher,
    });
    if (familiaAtual) return tons(familiaAtual); // trocar uma cor já escolhida abre direto na família dela
    catalogo({
      origem,
      titulo: "Catálogo de cores",
      busca: "Pesquisar cor (ex.: marinho)",
      grupos: [{ itens: Object.entries(CORES).map(([familia, t]) => ({ rotulo: familia, cor: t[0][1], sub: `${t.length} tons`, busca: t.map((x) => x[0]).join(" ") })) }],
      aoAbrir: (fam) => tons(fam.rotulo),
    });
  }

  /* ---------- FINAL ---------- */
  function finalizar() {
    limpar();
    marcarEtapa();
    const texto = C.t(mensagem(r)); // no idioma em que a pessoa está conversando
    assistente("Confira o resumo do seu pedido:")
      .then(() => { balao(texto, "resumo"); return assistente("Pronto! Agora é só entrar em contato."); })
      .then(() => {
        mostrarFinais();
        C.mascoteDiz("joinha", "Ficou top, {nome}! Agora é só enviar.", 4000);
      });
  }

  function mostrarFinais() {
    opcoes.innerHTML = `
      <div class="chat__finais">
        <button class="btn btn--whats" type="button" data-envio="whats">${C.svg.whatsapp} Falar pelo WhatsApp</button>
        <button class="btn btn--insta" type="button" data-envio="insta">${C.svg.instagram} Falar pelo Instagram</button>
      </div>`;
    rolar();
  }

  /* ---------- ORÇAMENTO: pergunta antes de abrir o WhatsApp ou o Instagram ----------
     Valores e mínimos ficam em BEMBEM.orcamento (config.js). */
  const ORC = C.orcamento;
  let canal = "whats"; // para onde a mensagem vai quando o valor for aceito
  const qtdServicos = (r) => (r.tipos || []).length;
  const cabe = (qtd, valor) => qtd > 0 && valor >= (qtd > 1 ? ORC.minimo.variosServicos : ORC.minimo.umServico);
  const seus = (r) => juntar(["Site", "Sistema", "Aplicativo"].filter((t) => r.tipos.includes(t)).map((t) => `o seu ${t.toLowerCase()}`));
  const bloqueio = (r) => `Agradecemos muito o seu interesse! 😊
Para entregar ${seus(r)} com a qualidade que o seu negócio merece, o investimento indicado ainda não cobre o desenvolvimento.
Talvez este ainda não seja o momento ideal, e está tudo bem! Quando você estiver pronto, vamos adorar tirar esse projeto do papel com você.`;

  // autoteste das regras (os 9 casos combinados)
  const V = Object.fromEntries(ORC.opcoes.map((o) => [o.rotulo, o.valor]));
  const caso = (tipos, rotulo) => cabe(tipos.length, V[rotulo]);
  console.assert(!caso(["Site"], "Até R$ 500") && caso(["Site"], "R$ 1.500") && caso(["Sistema"], "R$ 3.000+")
    && !caso(["Site", "Sistema"], "R$ 1.500") && !caso(["Aplicativo", "Sistema"], "Até R$ 500") && caso(["Site", "Aplicativo"], "R$ 2.500")
    && !caso(["Site", "Aplicativo", "Sistema"], "R$ 1.500") && caso(["Site", "Aplicativo", "Sistema"], "R$ 3.000+") && !cabe(0, 3000), "orçamento errado");
  console.assert(seus({ tipos: ["Sistema", "Site"] }) === "o seu site e o seu sistema"
    && seus({ tipos: ["Site", "Aplicativo", "Sistema"] }) === "o seu site, o seu sistema e o seu aplicativo", "nomes do bloqueio errados");

  function perguntarOrcamento() {
    limpar();
    assistente("Para direcionarmos a melhor solução para o seu negócio, qual é o investimento previsto para este projeto?").then(() => {
      const grade = document.createElement("div");
      grade.className = "chat__orcamento";
      opcoes.append(grade);
      ORC.opcoes.forEach((o) => grade.append(botao(o.rotulo, `chat__opcao${o.rotulo === r.investimento ? " chat__opcao--atual" : ""}`, () => escolherOrcamento(o))));
    });
  }

  function escolherOrcamento(o) {
    limpar();
    balao(o.rotulo, "eu");
    r.investimento = o.rotulo;
    if (cabe(qtdServicos(r), o.valor)) {
      // copia/abre ainda dentro do clique (senão o navegador bloqueia a nova aba e a cópia)
      const texto = C.t(`${mensagem(r)}\n• Investimento previsto: ${o.rotulo}`);
      if (canal === "whats") {
        const txt = encodeURIComponent(texto), num = C.contato.whatsapp;
        abrir(`https://wa.me/${num}?text=${txt}`, `whatsapp://send?phone=${num}&text=${txt}`);
        return assistente("Perfeito! Abri o WhatsApp com a sua mensagem.").then(mostrarFinais);
      }
      // o direct do Instagram não aceita texto pronto: copiamos para a pessoa só colar e enviar
      const ok = copiar(texto);
      C.aviso(ok ? "Mensagem copiada! Agora é só colar e enviar" : "Não deu para copiar. Escreva a mensagem no direct.", !ok);
      abrir(`https://ig.me/m/${C.contato.instagram}`);
      return assistente(ok ? "Perfeito! Copiei a sua mensagem e abri o Instagram. É só colar e enviar." : "Abri o Instagram. Não deu para copiar a mensagem, então escreva no direct.").then(mostrarFinais);
    }
    assistente(bloqueio(r)).then(() => {
      opcoes.innerHTML = '<div class="chat__finais"></div>';
      const caixa = opcoes.firstChild;
      caixa.append(botao("Escolher outro valor", "btn btn--bloco", perguntarOrcamento));
      caixa.append(botao("Rever serviços", "btn btn--bloco btn--claro", reverServicos));
      rolar();
    });
  }

  // volta para a escolha de Site / Sistema / Aplicativo
  function reverServicos() {
    const i = historico.findIndex((h) => PASSOS[h.passo]?.chave === "tipos" && !h.outro);
    if (i < 0) return;
    historico.length = i + 1;
    r.revendo = true;
    reabrirUltima();
  }

  /* ---------- ENVIO ---------- */
  function copiar(texto) {
    // execCommand roda na hora (dentro do clique), antes de abrir a nova aba
    const t = document.createElement("textarea");
    t.value = texto;
    t.setAttribute("readonly", "");
    t.style.cssText = "position:fixed;opacity:0;top:0";
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    t.remove();
    if (!ok && navigator.clipboard) { navigator.clipboard.writeText(texto).catch(() => {}); ok = true; }
    return ok;
  }

  const noApp = () => document.documentElement.classList.contains("app") && matchMedia("(pointer: coarse)").matches;

  // No app instalado (iPhone), abrir um link https deixa uma janela branca com "X" por cima
  // quando a pessoa volta. Por isso: abre direto pelo link do aplicativo, quando existe,
  // e fecha a janela extra assim que a pessoa volta para o app.
  function abrir(web, app) {
    if (!noApp()) return window.open(web, "_blank", "noopener");
    if (app) {
      location.href = app;
      // sem o aplicativo instalado a página continua visível: usa o link normal
      return setTimeout(() => { if (!document.hidden) location.href = web; }, 1500);
    }
    const janela = window.open(web, "_blank");
    const aoVoltar = () => {
      if (document.hidden) return;
      try { janela?.close(); } catch {}
      document.removeEventListener("visibilitychange", aoVoltar);
    };
    document.addEventListener("visibilitychange", aoVoltar);
  }

  opcoes.addEventListener("click", (e) => {
    const b = e.target.closest("[data-envio]");
    if (!b) return;
    canal = b.dataset.envio;
    balao(canal === "whats" ? "Falar pelo WhatsApp" : "Falar pelo Instagram", "eu");
    perguntarOrcamento();
  });

  /* ---------- COMEÇO / RECOMEÇO / RETOMADA ---------- */
  function comecar() {
    try { sessionStorage.removeItem(PROGRESSO); } catch {}
    conversa++;
    r = { nome: C.nome(), servico };
    passo = 0;
    historico = [];
    anteriorBtn.disabled = true;
    msgs.innerHTML = "";
    limpar();
    perguntar();
  }
  document.getElementById("recomecar").addEventListener("click", comecar);

  // voltou ao contato na mesma aba: a conversa continua de onde parou (mesmo serviço)
  function retomar() {
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem(PROGRESSO)); } catch {}
    if (!s || s.servico !== (servico?.titulo || "") || !Array.isArray(s.historico) || !s.historico.length) return false;
    r = { ...s.r, servico };
    historico = s.historico;
    msgs.innerHTML = s.html;
    reabrirUltima();
    return true;
  }

  // começa quando o chat aparece na tela (e depois da janela do nome, se ela abrir)
  const iniciar = () => {
    if (document.querySelector(".boas-vindas")) return setTimeout(iniciar, 400);
    retomar() || comecar();
  };
  new IntersectionObserver((itens, obs) => {
    if (itens[0].isIntersecting) { obs.disconnect(); iniciar(); }
  }).observe(chat);
})();
