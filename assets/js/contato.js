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
  const primeiro = (n) => n.split(" ")[0];

  /* Serviço escolhido no botão "Quero esse" (servicos.html → contato.html?servico=...) */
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
     catalogo:  botão que abre um catálogo ("nichos" ou "cores")
     sugestoes: atalhos clicáveis junto do campo ou do catálogo
     info:      só mostra uma informação e segue
     pular:     quando a pergunta não precisa ser feita */
  const ola = () => `${r.nomeNovo ? "Prazer" : "Oi"}, ${primeiro(r.nome)}! Eu sou o assistente do Bembem Dev.`;
  const PASSOS = [
    { chave: "nome", texto: "Seu nome", pular: () => !!r.nome,
      pergunta: () => (servico ? `Oi! Vi que você escolheu o serviço "${servico.titulo}". Qual é o seu nome?` : "Oi! Qual é o seu nome?") },
    { chave: "servico", info: true, pular: () => !servico, pergunta: () => `${ola()} Já anotei o serviço que você escolheu:` },
    { chave: "nicho", catalogo: "nichos", pular: () => !!servico, pergunta: () => `${ola()} Qual é o seu nicho?` },
    { chave: "tipos", multi: ["Site", "Aplicativo", "Sistema"], pular: () => !!servico, pergunta: () => "E o que você precisa? Pode escolher mais de um." },
    { chave: "prazo", opcoes: ["O quanto antes", UM_MES, "Sem pressa"],
      pergunta: () => (servico ? "Qual prazo você deseja para o projeto?" : "Para quando você precisa?") },
    { chave: "cor", catalogo: "cores", sugestoes: [SEM_COR],
      pergunta: () => (servico ? "Quais cores você imagina para o projeto?" : "Quais cores você imagina para o seu projeto?") },
    { chave: "detalhes", texto: "Escreva aqui", sugestoes: [SEM_DETALHES], pergunta: () => "Deseja adicionar alguma sugestão ou informação?" },
  ];

  /* ---------- MENSAGEM ---------- */
  // 5h-11h59 bom dia | 12h-17h59 boa tarde | 18h-4h59 boa noite
  const saudacao = (h) => (h >= 5 && h < 12 ? "bom dia" : h >= 12 && h < 18 ? "boa tarde" : "boa noite");
  const juntar = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}` : xs[0]);
  function mensagem(r, h = new Date().getHours()) {
    const oQue = /pessoal/i.test(r.nicho || "") ? "o meu projeto" : "o meu negócio";
    const pedido = r.servico
      ? `tenho interesse no serviço "${r.servico.titulo}"`
      : `queria criar ${juntar(r.tipos.map((t) => `um ${t.toLowerCase()}`))} para ${oQue}`;
    const linhas = [`Oi, Lizandro, ${saudacao(h)}! Me chamo ${r.nome} e ${pedido}.`, ""];
    if (r.servico) {
      linhas.push(`• Serviço: ${r.servico.titulo}`);
      if (r.servico.itens.length) linhas.push(`• Inclui: ${r.servico.itens.join(", ")}`);
    } else {
      linhas.push(`• Nicho: ${r.nicho}`, `• Serviços: ${r.tipos.join(", ")}`);
    }
    linhas.push(`• Prazo: ${r.prazo}`);
    if (r.periodo) linhas.push(`• Período: ${r.periodo}`);
    linhas.push(`• Cor: ${r.cor}`);
    if (r.detalhes && r.detalhes !== SEM_DETALHES) linhas.push(`• Sugestões: ${r.detalhes}`);
    return linhas.join("\n");
  }
  const dataBR = (iso) => iso.split("-").reverse().join("/");

  // autoteste rápido (aparece no console se algo quebrar)
  console.assert(saudacao(4) === "boa noite" && saudacao(5) === "bom dia" && saudacao(11) === "bom dia"
    && saudacao(12) === "boa tarde" && saudacao(17) === "boa tarde" && saudacao(18) === "boa noite" && saudacao(0) === "boa noite", "saudação errada");
  console.assert(mensagem({ nome: "Ana Lima", nicho: "Barbearia", tipos: ["Site", "Aplicativo", "Sistema"], prazo: UM_MES, periodo: "05/12/2026 até 20/12/2026", cor: "Azul-marinho (#000080)", detalhes: SEM_DETALHES }, 9)
    === "Oi, Lizandro, bom dia! Me chamo Ana Lima e queria criar um site, um aplicativo e um sistema para o meu negócio.\n\n• Nicho: Barbearia\n• Serviços: Site, Aplicativo, Sistema\n• Prazo: Em até 1 mês\n• Período: 05/12/2026 até 20/12/2026\n• Cor: Azul-marinho (#000080)", "mensagem errada");
  console.assert(mensagem({ nome: "Bia", servico: { titulo: "Loja", itens: ["Catálogo", "Preços"] }, prazo: "Sem pressa", cor: SEM_COR, detalhes: "Quero logo" }, 14)
    === "Oi, Lizandro, boa tarde! Me chamo Bia e tenho interesse no serviço \"Loja\".\n\n• Serviço: Loja\n• Inclui: Catálogo, Preços\n• Prazo: Sem pressa\n• Cor: Ainda não sei\n• Sugestões: Quero logo", "mensagem do serviço errada");
  console.assert(dataBR("2026-12-05") === "05/12/2026", "data errada");

  /* ---------- TELA DO CHAT ---------- */
  const chat = document.getElementById("chat");
  const msgs = document.getElementById("msgs");
  const opcoes = document.getElementById("opcoes");
  const entrada = document.getElementById("entrada");
  const campo = document.getElementById("resposta");
  const lento = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let r, passo, conversa = 0;

  const rolar = () => msgs.scrollTo({ top: msgs.scrollHeight, behavior: lento ? "smooth" : "auto" });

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
      if (id !== conversa) return digitando.remove(); // recomeçou no meio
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

  const mostrarOpcoes = (lista, aoClicar) => lista.forEach((t) => botao(t, "chat__opcao", () => aoClicar(t)));
  const escolherPrazo = (t) => (t === UM_MES ? pedirDatas() : responder(t));

  function mostrarCampo(placeholder) {
    entrada.hidden = false;
    campo.placeholder = placeholder;
    campo.value = "";
    // no celular não foca sozinho, para o teclado não pular na cara da pessoa
    if (matchMedia("(pointer: fine)").matches) campo.focus({ preventScroll: true });
  }

  function limpar() {
    opcoes.innerHTML = "";
    entrada.hidden = true;
    fecharCatalogo();
  }

  function perguntar() {
    while (passo < PASSOS.length && PASSOS[passo].pular?.()) passo++;
    if (passo >= PASSOS.length) return finalizar();
    const p = PASSOS[passo];
    limpar();
    assistente(p.pergunta(r)).then(() => {
      if (p.info) {
        balao([`Serviço: ${servico.titulo}`, ...servico.itens.map((i) => `✓ ${i}`)].join("\n"), "resumo");
        passo++;
        return perguntar();
      }
      if (p.opcoes) return mostrarOpcoes(p.opcoes, escolherPrazo);
      if (p.multi) return escolherVarios(p.multi);
      if (p.catalogo) {
        const nichos = p.catalogo === "nichos";
        const b = botao(nichos ? "Ver catálogo de nichos" : "Ver catálogo de cores", "btn btn--bloco chat__catalogo-btn",
          () => (nichos ? catalogoNichos(b) : catalogoCores(b)));
        b.insertAdjacentHTML("afterbegin", `<i data-lucide="${nichos ? "layout-grid" : "palette"}"></i>`);
        C.icones();
        return mostrarOpcoes(p.sugestoes || [], responder);
      }
      mostrarOpcoes(p.sugestoes || [], responder);
      mostrarCampo(p.texto);
    });
  }

  // texto = o que aparece no balão; valor = o que fica guardado (padrão: o próprio texto)
  function responder(texto, valor = texto, cor) {
    const p = PASSOS[passo];
    texto = texto.trim().replace(/[ \t]+/g, " ");
    if (!texto || (p.chave === "nome" && texto.length < 2)) {
      campo.classList.remove("erro"); void campo.offsetWidth; campo.classList.add("erro");
      campo.focus();
      return;
    }
    const b = balao(texto, "eu");
    if (cor) b.insertAdjacentHTML("afterbegin", `<span class="chat__amostra" style="background:${cor}"></span>`);
    r[p.chave] = typeof valor === "string" ? valor.trim().replace(/\s+/g, " ") : valor;
    if (p.chave === "nome") { C.salvarNome(r.nome); r.nomeNovo = true; }
    passo++;
    perguntar();
  }

  entrada.addEventListener("submit", (e) => { e.preventDefault(); responder(campo.value); });
  campo.addEventListener("input", () => campo.classList.remove("erro"));

  /* ---------- ESCOLHA MÚLTIPLA (Site, Aplicativo, Sistema) ---------- */
  function escolherVarios(lista) {
    const marcados = new Set();
    const enviar = botao("", "btn btn--bloco chat__mandar", () => {
      const escolhidos = lista.filter((t) => marcados.has(t));
      if (escolhidos.length) responder(escolhidos.join(", "), escolhidos);
    });
    enviar.hidden = true;
    lista.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chat__opcao chat__opcao--marcar";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<i data-lucide="check"></i><span></span>';
      b.querySelector("span").textContent = t;
      b.addEventListener("click", () => {
        marcados.has(t) ? marcados.delete(t) : marcados.add(t);
        b.setAttribute("aria-pressed", marcados.has(t));
        enviar.hidden = !marcados.size;
        enviar.innerHTML = `Enviar ${marcados.size > 1 ? `${marcados.size} opções` : "opção"} <i data-lucide="send-horizontal"></i>`;
        C.icones();
      });
      opcoes.insertBefore(b, enviar);
    });
    C.icones();
  }

  /* ---------- "EM ATÉ 1 MÊS": período com duas datas ---------- */
  function pedirDatas() {
    const hoje = new Date();
    const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    opcoes.innerHTML = `
      <div class="chat__datas">
        <label>Começando de: <input type="date" id="data-ini" min="${iso(hoje)}" required></label>
        <label>Até o dia: <input type="date" id="data-fim" min="${iso(hoje)}" required></label>
        <p class="chat__aviso" aria-live="polite"></p>
        <button class="btn btn--bloco" type="button" id="datas-ok">Confirmar datas <i data-lucide="calendar-check"></i></button>
        <button class="chat__voltar" type="button" id="datas-voltar">Escolher outro prazo</button>
      </div>`;
    C.icones();
    const ini = opcoes.querySelector("#data-ini"), fim = opcoes.querySelector("#data-fim");
    const aviso = opcoes.querySelector(".chat__aviso");
    ini.addEventListener("change", () => {
      fim.min = ini.value || iso(hoje);
      if (fim.value && fim.value < ini.value) fim.value = "";
      aviso.textContent = "";
    });
    fim.addEventListener("change", () => { aviso.textContent = ""; });
    opcoes.querySelector("#datas-ok").addEventListener("click", () => {
      if (!ini.value || !fim.value) return (aviso.textContent = "Escolha as duas datas.");
      if (ini.value < iso(hoje)) return (aviso.textContent = "A data inicial não pode ser no passado.");
      if (fim.value < ini.value) return (aviso.textContent = "A data final não pode ser antes da inicial.");
      r.periodo = `${dataBR(ini.value)} até ${dataBR(fim.value)}`;
      responder(`${UM_MES}\nComeçando de: ${dataBR(ini.value)}\nAté o dia: ${dataBR(fim.value)}`, UM_MES);
    });
    opcoes.querySelector("#datas-voltar").addEventListener("click", () => {
      opcoes.innerHTML = "";
      mostrarOpcoes(PASSOS[passo].opcoes, escolherPrazo);
    });
    ini.focus({ preventScroll: true });
  }

  /* ---------- CATÁLOGO (janela dentro do chat, reutilizada por nichos e cores) ----------
     grupos: [{ nome?, itens: [{ rotulo, sub?, cor?, busca?, sempre? }] }]
     aoAbrir(item): clicar no item navega (ex.: família de cor) em vez de selecionar
     aoEscolher(item): botão de baixo, com o item selecionado (só um por vez) */
  const normalizar = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  console.assert(normalizar("Sobrancelhas Ótica") === "sobrancelhas otica", "busca sem acento quebrou");
  let catalogoAberto = null;

  function fecharCatalogo(devolverFoco) {
    if (!catalogoAberto) return;
    const { caixa, origem } = catalogoAberto;
    catalogoAberto = null;
    caixa.classList.add("saindo");
    setTimeout(() => caixa.remove(), 250);
    if (devolverFoco && origem?.isConnected) origem.focus();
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
    let escolhido = null;

    function desenhar() {
      const q = busca ? normalizar(busca.value.trim()) : "";
      lista.innerHTML = "";
      let achou = 0;
      o.grupos.forEach((g) => {
        const itens = g.itens.filter((it) => it.sempre || !q || normalizar(`${it.rotulo} ${it.busca || ""} ${g.nome || ""}`).includes(q));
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
      fecharCatalogo();
      o.aoEscolher(it);
    });
    caixa.querySelector(".catalogo__fechar").addEventListener("click", () => fecharCatalogo(true));
    caixa.querySelector(".catalogo__voltar")?.addEventListener("click", o.voltar);
    caixa.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); fecharCatalogo(true); } });

    desenhar();
    chat.append(caixa);
    catalogoAberto = { caixa, origem: o.origem };
    C.icones();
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
      grupos: [
        ...Object.entries(NICHOS).map(([nome, itens]) => ({ nome, itens: itens.map((rotulo) => ({ rotulo })) })),
        { nome: "Não encontrou?", itens: [{ rotulo: OUTRO_NICHO, sempre: true }] },
      ],
      aoEscolher: (it) => {
        if (it.rotulo !== OUTRO_NICHO) return responder(it.rotulo);
        limpar();
        assistente("Sem problema! Escreva aqui qual é o seu nicho.").then(() => mostrarCampo("Ex.: loja de bolos de pote"));
      },
    });
  }

  function catalogoCores(origem) {
    catalogo({
      origem,
      titulo: "Catálogo de cores",
      busca: "Pesquisar cor (ex.: marinho)",
      grupos: [{ itens: Object.entries(CORES).map(([familia, tons]) => ({ rotulo: familia, cor: tons[0][1], sub: `${tons.length} tons`, busca: tons.map((t) => t[0]).join(" ") })) }],
      aoAbrir: (fam) => catalogo({
        origem,
        titulo: `Tons: ${fam.rotulo}`,
        voltar: () => catalogoCores(origem),
        botao: "Escolher cor",
        grupos: [{ itens: CORES[fam.rotulo].map(([rotulo, hex]) => ({ rotulo, sub: hex, cor: hex })) }],
        aoEscolher: (it) => responder(`${it.rotulo} — ${it.sub}`, `${it.rotulo} (${it.sub})`, it.sub),
      }),
    });
  }

  /* ---------- FINAL ---------- */
  function finalizar() {
    limpar();
    const texto = mensagem(r);
    assistente("Confira o resumo do seu pedido:")
      .then(() => { balao(texto, "resumo"); return assistente("Pronto! Agora é só entrar em contato."); })
      .then(() => {
        opcoes.innerHTML = `
          <div class="chat__finais">
            <button class="btn btn--whats" type="button" data-envio="whats">${C.svg.whatsapp} Falar pelo WhatsApp</button>
            <button class="btn btn--insta" type="button" data-envio="insta">${C.svg.instagram} Falar pelo Instagram</button>
          </div>`;
        rolar();
        C.mascoteDiz("joinha", "Ficou top, {nome}! Agora é só enviar.", 4000);
      });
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

  opcoes.addEventListener("click", (e) => {
    const b = e.target.closest("[data-envio]");
    if (!b) return;
    const texto = mensagem(r);
    if (b.dataset.envio === "whats") {
      window.open(`https://wa.me/${C.contato.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    } else {
      // o direct do Instagram não aceita texto pronto: copiamos para a pessoa colar
      const ok = copiar(texto);
      C.aviso(ok ? "Mensagem copiada! Agora é só colar e enviar" : "Não deu para copiar. Escreva a mensagem no direct.", !ok);
      window.open(`https://ig.me/m/${C.contato.instagram}`, "_blank", "noopener");
    }
  });

  /* ---------- COMEÇO / RECOMEÇO ---------- */
  function comecar() {
    conversa++;
    r = { nome: C.nome(), servico };
    passo = 0;
    msgs.innerHTML = "";
    limpar();
    perguntar();
  }
  document.getElementById("recomecar").addEventListener("click", comecar);

  // começa quando o chat aparece na tela (e depois da janela do nome, se ela abrir)
  const iniciar = () => (document.querySelector(".boas-vindas") ? setTimeout(iniciar, 400) : comecar());
  new IntersectionObserver((itens, obs) => {
    if (itens[0].isIntersecting) { obs.disconnect(); iniciar(); }
  }).observe(chat);
})();
