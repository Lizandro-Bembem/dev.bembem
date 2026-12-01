/* =============================================================
   CONTATO - assistente que conversa com o visitante, monta a
   mensagem (com saudação pelo horário do aparelho) e envia para
   o WhatsApp ou copia e abre o direct do Instagram.
   Para mudar as perguntas, edite a lista PASSOS.
   ============================================================= */
(() => {
  const C = BEMBEM;

  /* ---------- PERGUNTAS ----------
     texto:     placeholder do campo (pergunta de escrever)
     opcoes:    botões de escolha (pergunta de clicar)
     sugestoes: atalhos clicáveis numa pergunta de escrever
     pular:     quando a pergunta não precisa ser feita */
  const PASSOS = [
    { chave: "nome", pergunta: () => "Qual é o seu nome?", texto: "Seu nome", pular: () => !!C.nome() },
    {
      chave: "nicho",
      pergunta: (r) => (r.nomeNovo ? `Prazer, ${primeiro(r.nome)}! Qual é o seu nicho?` : "Qual é o seu nicho?"),
      texto: "Ex.: loja de roupas",
      sugestoes: ["Manicure / salão", "Loja", "Oficina", "Escritório", "Projeto pessoal"],
    },
    { chave: "tipo", pergunta: () => "E o que você precisa?", opcoes: ["Site", "Aplicativo", "Sistema"] },
    { chave: "prazo", pergunta: () => "Para quando você precisa?", opcoes: ["O quanto antes", "Em até 1 mês", "Sem pressa"] },
    { chave: "cores", pergunta: () => "Quais cores você imagina para o seu projeto?", texto: "Ex.: rosa e dourado", sugestoes: ["Ainda não sei"] },
    { chave: "detalhes", pergunta: () => "Quer contar mais alguma coisa? (opcional)", texto: "Escreva aqui", sugestoes: ["Não, é só isso"] },
  ];
  const SEM_DETALHES = "Não, é só isso";

  /* ---------- MENSAGEM ---------- */
  // 5h-11h59 bom dia | 12h-17h59 boa tarde | 18h-4h59 boa noite
  const saudacao = (h) => (h >= 5 && h < 12 ? "bom dia" : h >= 12 && h < 18 ? "boa tarde" : "boa noite");
  const primeiro = (n) => n.split(" ")[0];
  function mensagem(r, h = new Date().getHours()) {
    const oQue = /pessoal/i.test(r.nicho) ? "o meu projeto" : "o meu negócio";
    const linhas = [
      `Oi, Lizandro, ${saudacao(h)}! Me chamo ${r.nome} e queria criar um ${r.tipo.toLowerCase()} para ${oQue}.`,
      "",
      `• Nicho: ${r.nicho}`,
      `• Prazo: ${r.prazo}`,
      `• Cores: ${r.cores}`,
    ];
    if (r.detalhes && r.detalhes !== SEM_DETALHES) linhas.push(`• Detalhes: ${r.detalhes}`);
    return linhas.join("\n");
  }

  // autoteste rápido (aparece no console se algo quebrar)
  console.assert(saudacao(4) === "boa noite" && saudacao(5) === "bom dia" && saudacao(11) === "bom dia"
    && saudacao(12) === "boa tarde" && saudacao(17) === "boa tarde" && saudacao(18) === "boa noite" && saudacao(0) === "boa noite", "saudação errada");
  console.assert(mensagem({ nome: "Ana Lima", nicho: "Loja", tipo: "Site", prazo: "Sem pressa", cores: "azul", detalhes: SEM_DETALHES }, 9)
    === "Oi, Lizandro, bom dia! Me chamo Ana Lima e queria criar um site para o meu negócio.\n\n• Nicho: Loja\n• Prazo: Sem pressa\n• Cores: azul", "mensagem errada");

  /* ---------- TELA DO CHAT ---------- */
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

  function mostrarOpcoes(lista, aoClicar) {
    opcoes.innerHTML = "";
    lista.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chat__opcao";
      b.textContent = t;
      b.addEventListener("click", () => aoClicar(t));
      opcoes.append(b);
    });
  }

  function perguntar() {
    while (passo < PASSOS.length && PASSOS[passo].pular?.()) passo++;
    if (passo >= PASSOS.length) return finalizar();
    const p = PASSOS[passo];
    opcoes.innerHTML = "";
    entrada.hidden = true;
    assistente(p.pergunta(r)).then(() => {
      if (p.opcoes) return mostrarOpcoes(p.opcoes, responder);
      mostrarOpcoes(p.sugestoes || [], responder);
      entrada.hidden = false;
      campo.placeholder = p.texto;
      campo.value = "";
      // no celular não foca sozinho, para o teclado não pular na cara da pessoa
      if (matchMedia("(pointer: fine)").matches) campo.focus({ preventScroll: true });
    });
  }

  function responder(texto) {
    const p = PASSOS[passo];
    texto = texto.trim().replace(/\s+/g, " ");
    if (!texto || (p.chave === "nome" && texto.length < 2)) {
      campo.classList.remove("erro"); void campo.offsetWidth; campo.classList.add("erro");
      campo.focus();
      return;
    }
    balao(texto, "eu");
    r[p.chave] = texto;
    if (p.chave === "nome") { C.salvarNome(texto); r.nomeNovo = true; }
    passo++;
    perguntar();
  }

  entrada.addEventListener("submit", (e) => { e.preventDefault(); responder(campo.value); });
  campo.addEventListener("input", () => campo.classList.remove("erro"));

  function finalizar() {
    entrada.hidden = true;
    const texto = mensagem(r);
    assistente("Prontinho! Olha como ficou sua mensagem:").then(() => {
      balao(texto, "resumo");
      opcoes.innerHTML = `
        <div class="chat__finais">
          <button class="btn btn--whats" type="button" data-envio="whats">${C.svg.whatsapp} Enviar no WhatsApp</button>
          <button class="btn btn--insta" type="button" data-envio="insta">${C.svg.instagram} Enviar no Instagram</button>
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
    r = { nome: C.nome() };
    passo = 0;
    msgs.innerHTML = "";
    opcoes.innerHTML = "";
    entrada.hidden = true;
    const oi = r.nome ? `Oi, ${primeiro(r.nome)}! Eu sou o assistente da BemBem Dev.` : "Oi! Eu sou o assistente da BemBem Dev.";
    assistente(oi).then(perguntar);
  }
  document.getElementById("recomecar").addEventListener("click", comecar);

  // começa quando o chat aparece na tela (e depois da janela do nome, se ela abrir)
  const iniciar = () => (document.querySelector(".boas-vindas") ? setTimeout(iniciar, 400) : comecar());
  new IntersectionObserver((itens, obs) => {
    if (itens[0].isIntersecting) { obs.disconnect(); iniciar(); }
  }).observe(document.getElementById("chat"));
})();
