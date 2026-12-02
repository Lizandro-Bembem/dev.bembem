/* =============================================================
   Bembem - SCRIPT PRINCIPAL (todas as páginas)
   Monta cabeçalho, rodapé, botão do WhatsApp e mascote a partir
   de config.js, e cuida de tema, menu, animações e transições.
   ============================================================= */
(() => {
  const C = window.BEMBEM;
  const pagina = document.body.dataset.page;               // ex.: "inicio"
  const arquivoAtual = location.pathname.split("/").pop() || "index.html";
  const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* localStorage pode falhar (aba anônima, bloqueio): nunca quebra o site */
  const guardar = {
    ler(k, padrao) { try { const v = localStorage.getItem(k); return v === null ? padrao : JSON.parse(v); } catch { return padrao; } },
    salvar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  /* Ícones de marca (não existem no Lucide) */
  const SVG = {
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.48-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.35-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.7C5.79.7.7 5.79.7 12.04c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.33 11.33 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.09 11.34-11.34 0-3.03-1.18-5.88-3.32-8.02"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r=".6" fill="currentColor"/></svg>',
  };
  C.svg = SVG;

  /* ---------- APP INSTALADO (PWA) → visual Liquid Glass ----------
     "?app" na URL força o visual para testar no navegador. */
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone || new URLSearchParams(location.search).has("app")) {
    document.documentElement.classList.add("app");
  }

  /* ---------- NOME DO VISITANTE ----------
     Guardado na 1ª visita (janela "Posso saber seu nome?").
     C.fala() troca {nome} pelo primeiro nome, ou remove ", {nome}" se não houver. */
  C.nome = () => guardar.ler("bembem-nome", "") || "";
  C.salvarNome = (n) => guardar.salvar("bembem-nome", n);
  C.fala = (texto, nome = C.nome().split(" ")[0]) =>
    nome ? texto.replaceAll("{nome}", nome) : texto.replace(/,?\s*\{nome\}/g, "");
  console.assert(
    C.fala("Ei, {nome}, isso faz cócegas!", "Ana") === "Ei, Ana, isso faz cócegas!" &&
    C.fala("Ei, {nome}, isso faz cócegas!", "") === "Ei, isso faz cócegas!" &&
    C.fala("Rapaz, tu já tá aqui, {nome}! Seja bem-vindo!", "") === "Rapaz, tu já tá aqui! Seja bem-vindo!", "C.fala com problema");

  /* ---------- TEMA CLARO / ESCURO ---------- */
  // (o tema inicial já foi aplicado pelo script curto no <head>, sem "piscar")
  function alternarTema() {
    const novo = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = novo;
    guardar.salvar("bembem-tema", novo);
  }

  /* ---------- CABEÇALHO ---------- */
  const cabecalho = document.createElement("header");
  cabecalho.className = "cabecalho";
  cabecalho.innerHTML = `
    <div class="container">
      <button class="icone-btn voltar-btn" type="button" aria-label="Voltar para a página anterior" hidden>
        <i data-lucide="arrow-left"></i><span>Voltar</span>
      </button>
      <a class="marca" href="index.html" aria-label="${C.marca} Dev - início">
        <span class="marca__simbolo"><img src="assets/img/simbolo.webp" alt="" width="34" height="33"></span>
        <span><b>${C.marca}</b> <b>Dev</b></span>
      </a>
      <nav class="menu" id="menu" aria-label="Menu principal">
        <ul>${C.menu.map(([href, texto, icone], i) => `
          <li style="--i:${i}"><a href="${href}"${href === arquivoAtual ? ' aria-current="page"' : ""}>
            <i data-lucide="${icone}"></i>${texto}</a></li>`).join("")}
        </ul>
      </nav>
      <button class="icone-btn tema-btn" type="button" aria-label="Alternar modo claro e escuro">
        <i data-lucide="moon" class="lua"></i><i data-lucide="sun" class="sol"></i>
      </button>
      <button class="icone-btn menu-btn" type="button" aria-label="Abrir menu" aria-controls="menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>`;
  document.body.prepend(cabecalho);

  cabecalho.querySelector(".tema-btn").addEventListener("click", alternarTema);

  /* ---------- VOLTAR (página anterior do site) ----------
     Aparece quando o visitante chegou por outra página do site. Usa o
     histórico do navegador, que devolve a página como estava (cache). */
  const paginaAnterior = (() => {
    try {
      const u = new URL(document.referrer);
      return u.origin === location.origin && u.pathname !== location.pathname ? u.href : "";
    } catch { return ""; }
  })();
  const voltarBtn = cabecalho.querySelector(".voltar-btn");
  if (paginaAnterior) {
    voltarBtn.hidden = false;
    voltarBtn.addEventListener("click", () => {
      document.body.classList.add("saindo");
      // aba aberta direto nesta página (sem histórico): vai pelo endereço
      setTimeout(() => (history.length > 1 ? history.back() : location.assign(paginaAnterior)), reduzMovimento ? 0 : 300);
    });
  }
  const menuBtn = cabecalho.querySelector(".menu-btn");
  menuBtn.addEventListener("click", () => {
    const aberto = document.body.classList.toggle("menu-aberto");
    menuBtn.setAttribute("aria-expanded", aberto);
    menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    acordarMascote();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("menu-aberto")) menuBtn.click(); });
  addEventListener("scroll", () => cabecalho.classList.toggle("rolou", scrollY > 10), { passive: true });

  /* ---------- RODAPÉ ---------- */
  const wa = `https://wa.me/${C.contato.whatsapp}`;
  const ig = `https://instagram.com/${C.contato.instagram}`;
  const rodape = document.createElement("footer");
  rodape.className = "rodape";
  rodape.innerHTML = `
    <div class="marquee marquee--indigo" data-marquee="${C.slogan}|Sites|Sistemas|Aplicativos|Tecnologia • Inovação"></div>
    <div class="container rodape__conteudo">
      <div class="rodape__grid">
        <div class="rodape__marca">
          <img class="rodape__logo" src="assets/img/simbolo.webp" alt="Bembem" width="64" height="64" loading="lazy">
          <p class="rodape__slogan">${C.slogan}</p>
        </div>
        <div>
          <h4>Páginas</h4>
          <ul class="rodape__duplas">${C.menu.map(([href, texto]) => `<li><a href="${href}">${texto}</a></li>`).join("")}</ul>
        </div>
        <div>
          <h4>Fale comigo</h4>
          <ul class="rodape__duplas">
            <li><a href="${wa}" target="_blank" rel="noopener" aria-label="WhatsApp ${C.contato.whatsappTexto}">${SVG.whatsapp.replace("<svg", '<svg width="18" height="18"')} WhatsApp</a></li>
            <li><a href="${ig}" target="_blank" rel="noopener" aria-label="Instagram @${C.contato.instagram}">${SVG.instagram.replace("<svg", '<svg width="18" height="18"')} Instagram</a></li>
          </ul>
        </div>
      </div>
      <div class="rodape__base">© ${new Date().getFullYear()} ${C.marca} Dev · Lizandro · Sites, sistemas e aplicativos</div>
    </div>`;
  document.body.append(rodape);

  /* ---------- BOTÕES FLUTUANTES ----------
     WhatsApp leva ao assistente (contato) e o Instagram abre o perfil. */
  const flutuantes = document.createElement("div");
  flutuantes.className = "flutuantes";
  flutuantes.innerHTML = `
    <a class="flutuante flutuante--insta" href="${ig}" target="_blank" rel="noopener" aria-label="Abrir o Instagram @${C.contato.instagram}">${SVG.instagram}</a>
    <a class="flutuante whats-flutuante" href="contato.html#chat" aria-label="Falar com o assistente e depois no WhatsApp">${SVG.whatsapp}</a>`;
  document.body.append(flutuantes);

  /* ---------- SERVIÇOS: "Quero esse" leva o serviço escolhido ao assistente ---------- */
  document.querySelectorAll(".servico").forEach((card) => {
    const titulo = card.querySelector("h3").textContent.trim();
    const botao = card.querySelector(".btn");
    botao.href = `contato.html?servico=${encodeURIComponent(titulo)}#chat`;
    botao.addEventListener("click", () => {
      const itens = [...card.querySelectorAll("li")].map((li) => li.textContent.trim());
      try { sessionStorage.setItem("bembem-servico", JSON.stringify({ titulo, itens })); } catch {}
    });
  });

  /* ---------- TOAST (aviso rápido) ---------- */
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.append(toast);
  let toastTimer;
  C.aviso = (texto, erro = false) => {
    toast.innerHTML = `<i data-lucide="${erro ? "circle-alert" : "circle-check"}"></i><span></span>`;
    toast.querySelector("span").textContent = texto;
    toast.classList.toggle("toast--erro", erro);
    C.icones();
    toast.classList.add("visivel");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visivel"), 3200);
  };

  /* ---------- ÍCONES LUCIDE ---------- */
  C.icones = () => window.lucide && lucide.createIcons();

  /* ---------- ANIMAÇÃO AO ROLAR ---------- */
  // Filhos de [data-stagger] entram em sequência
  document.querySelectorAll("[data-stagger]").forEach((pai) =>
    [...pai.querySelectorAll("[data-reveal]")].forEach((el, i) => el.style.setProperty("--d", `${i * 90}ms`)));
  const observador = "IntersectionObserver" in window && new IntersectionObserver((itens) => {
    itens.forEach((it) => { if (it.isIntersecting) { it.target.classList.add("visivel"); observador.unobserve(it.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  C.revelar = (raiz = document) => raiz.querySelectorAll("[data-reveal]:not(.visivel)").forEach((el) =>
    observador ? observador.observe(el) : el.classList.add("visivel"));

  /* ---------- LETRAS QUE SOBEM (estilo Ohana) ----------
     Cada [data-letras] vira uma letra por <span>; a contagem continua
     entre os [data-letras] do mesmo título, para a onda seguir em sequência. */
  document.querySelectorAll("h1, h2").forEach((titulo) => {
    let i = 0;
    titulo.querySelectorAll("[data-letras]").forEach((el) => {
      el.setAttribute("aria-label", el.textContent);
      // cada palavra fica inteira (não quebra no meio); as letras animam dentro dela
      el.innerHTML = el.textContent.split(" ").map((palavra) =>
        `<span aria-hidden="true" style="display:inline-block;white-space:nowrap">${[...palavra].map((c) =>
          `<span class="ch" style="--i:${i++}">${c}</span>`).join("")}</span>`).join(" ");
    });
  });

  /* ---------- FAIXA DE PALAVRAS (marquee) ----------
     <div class="marquee" data-marquee="Palavra|Outra|..."></div>
     O conteúdo é duplicado para o loop não ter emenda. */
  C.marquee = (el) => {
    const palavras = el.dataset.marquee.split("|");
    const um = [...palavras, ...palavras].map((p) => `<span>${p} <i data-lucide="code-xml"></i></span>`).join("");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<div class="marquee__trilho">${um}${um}</div>`;
  };
  document.querySelectorAll("[data-marquee]").forEach(C.marquee);

  /* ---------- INCLINAÇÃO 3D (mouse) ---------- */
  C.inclinar = (raiz = document) => {
    if (reduzMovimento) return;
    raiz.querySelectorAll(".tilt:not([data-tilt-ok])").forEach((el) => {
      el.dataset.tiltOk = "";
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add("ativo");
        el.style.setProperty("--ry", `${x * 10}deg`);
        el.style.setProperty("--rx", `${-y * 10}deg`);
      });
      el.addEventListener("pointerleave", () => {
        el.classList.remove("ativo");
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });
  };

  /* ---------- TRANSIÇÃO ENTRE PÁGINAS ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.endsWith(".html") && !url.pathname.endsWith("/")) return;
    if (url.pathname === location.pathname && url.hash) return; // âncora na mesma página
    e.preventDefault();
    document.body.classList.add("saindo");
    setTimeout(() => { location.href = url.href; }, reduzMovimento ? 0 : 340);
  });
  // Ao voltar pelo botão "voltar" do navegador, a página pode vir do cache
  addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("saindo", "menu-aberto"); });

  /* =============================================================
     MASCOTE
     ============================================================= */
  const M = C.mascote;
  const img = (pose) => `assets/img/mascote/${pose}.webp`;
  const visitas = guardar.ler("bembem-visitas", {});
  let [poseBase, falaBase] = M.paginas[pagina] || M.paginas.inicio;
  if (visitas[pagina]) {
    // Voltou à página: sorteia outra pose/frase, sem repetir a última
    const ultima = guardar.ler("bembem-ultima-pose", "");
    const opcoes = M.retorno.filter(([p]) => p !== ultima);
    [poseBase, falaBase] = opcoes[Math.floor(Math.random() * opcoes.length)];
  }
  visitas[pagina] = true;
  guardar.salvar("bembem-visitas", visitas);
  guardar.salvar("bembem-ultima-pose", poseBase);

  const mascote = document.createElement("div");
  mascote.className = "mascote";
  mascote.innerHTML = `
    <div class="mascote__balao" role="status" aria-live="polite"></div>
    <button class="mascote__min" type="button" aria-label="Minimizar mascote"><i data-lucide="minus"></i></button>
    <button class="mascote__corpo" type="button" aria-label="Mascote do Lizandro (toque nele)">
      <img class="mascote__img" src="${img(poseBase)}" alt="" height="250" decoding="async">
    </button>`;
  const abrir = document.createElement("button");
  abrir.className = "mascote__abrir";
  abrir.type = "button";
  abrir.innerHTML = `<span><img src="${img("acenando")}" alt="" loading="lazy"></span> Mostrar o Lizandro`;
  document.body.append(mascote, abrir);

  const balao = mascote.querySelector(".mascote__balao");
  const foto = mascote.querySelector(".mascote__img");
  let timerBalao, timerVolta, poseAtual = poseBase;

  function trocarPose(pose) {
    if (pose === poseAtual) return;
    poseAtual = pose;
    const nova = new Image();
    nova.src = img(pose);
    foto.classList.add("trocando");
    // espera a saída (escala + fade) e a imagem carregar, depois entra
    Promise.all([nova.decode().catch(() => {}), new Promise((r) => setTimeout(r, 260))]).then(() => {
      if (poseAtual !== pose) return;
      foto.src = nova.src;
      foto.classList.remove("trocando");
    });
  }

  function falar(texto, ms = 6500) {
    clearTimeout(timerBalao);
    balao.classList.remove("visivel");
    setTimeout(() => {
      balao.textContent = C.fala(texto);
      balao.classList.add("visivel");
    }, 120);
    timerBalao = setTimeout(() => balao.classList.remove("visivel"), ms);
  }

  /* API usada pelas páginas: BEMBEM.mascoteDiz("comemorando", "texto") */
  C.mascoteDiz = (pose, texto, ms) => {
    clearTimeout(timerVolta);
    trocarPose(pose);
    if (texto) falar(texto, ms);
  };
  C.mascoteVolta = () => trocarPose(poseBase);

  mascote.querySelector(".mascote__corpo").addEventListener("click", () => {
    const frase = M.cocegas[Math.floor(Math.random() * M.cocegas.length)];
    C.mascoteDiz("rindo", frase, 2800);
    timerVolta = setTimeout(() => trocarPose(poseBase), 2800);
  });
  balao.addEventListener("click", () => balao.classList.remove("visivel"));

  /* ---------- MASCOTE: APRESENTAÇÃO E CANTO FIXO ----------
     Ele fica parado no canto inferior esquerdo. Só se move uma vez:
     na abertura do site, sai do lado do título e volta ao canto com suavidade. */
  const limite = (v, a, b) => Math.min(Math.max(v, a), b);
  let pos = null, animando = false, apresentando = false;

  function alvoMascote() {
    const largura = document.documentElement.clientWidth;
    const margem = parseFloat(getComputedStyle(mascote).left);
    const w = foto.offsetWidth, h = foto.offsetHeight;
    const topo = cabecalho.getBoundingClientRect().bottom + 12;
    if (apresentando) {
      // ao lado de "Bem-vindo ao Bembem Dev"
      const titulo = document.querySelector(".hero h1");
      const r = titulo.getBoundingClientRect();
      let direita = 0;
      titulo.querySelectorAll(".titulo-linha > span, .ch").forEach((el) => { direita = Math.max(direita, el.getBoundingClientRect().right); });
      const s = limite((largura - direita - 16 - margem) / w, .55, 1);
      const x = Math.min(direita + 16, largura - margem - w * s);
      const base = Math.max(r.top + r.height / 2 + (h * s) / 2, topo + h * s);
      return { x: x - margem, y: base - innerHeight, s };
    }
    return { x: 0, y: 0, s: 1 }; // canto de sempre
  }

  function moverMascote() {
    const alvo = alvoMascote();
    pos = pos || { ...alvo };
    const dx = alvo.x - pos.x;
    pos.x += dx * .085;
    pos.y += (alvo.y - pos.y) * .085;
    pos.s += (alvo.s - pos.s) * .085;
    mascote.style.translate = `${pos.x.toFixed(1)}px ${pos.y.toFixed(1)}px`;
    mascote.style.scale = pos.s.toFixed(3);
    mascote.style.rotate = `${limite(dx * .03, -9, 9).toFixed(2)}deg`; // inclina na direção em que anda
    const meio = pos.x + parseFloat(getComputedStyle(mascote).left) + (foto.offsetWidth * pos.s) / 2;
    mascote.classList.toggle("mascote--direita", meio > document.documentElement.clientWidth / 2);
    if (apresentando || Math.abs(dx) + Math.abs(alvo.y - pos.y) + Math.abs(alvo.s - pos.s) * 100 > .4) requestAnimationFrame(moverMascote);
    else animando = false;
  }
  const acordarMascote = () => { if (!reduzMovimento && !animando) { animando = true; requestAnimationFrame(moverMascote); } };
  addEventListener("resize", acordarMascote);

  function minimizar(sim) {
    document.body.classList.toggle("mascote-min", sim);
    guardar.salvar("bembem-mascote-min", sim);
    acordarMascote();
  }
  mascote.querySelector(".mascote__min").addEventListener("click", () => minimizar(true));
  abrir.addEventListener("click", () => { minimizar(false); falar(M.voltar, 3500); });

  function iniciarMascote() {
    if (guardar.ler("bembem-mascote-min", false)) { document.body.classList.add("mascote-min"); return; }
    // na abertura do site ele se apresenta ao lado do título e depois volta ao canto
    let apresentou = true;
    try { apresentou = sessionStorage.getItem("bembem-apresentou"); sessionStorage.setItem("bembem-apresentou", "1"); } catch {}
    if (pagina === "inicio" && !apresentou && !reduzMovimento && scrollY < 120 && document.querySelector(".hero h1")) {
      apresentando = true;
      pos = null;
      setTimeout(() => { apresentando = false; }, 4600);
    }
    acordarMascote();
    mascote.classList.add("entrando");
    setTimeout(() => falar(falaBase), reduzMovimento ? 0 : 900);
  }

  /* ---------- JANELA "POSSO SABER SEU NOME?" (só na 1ª visita) ---------- */
  function perguntarNome(depois) {
    if (guardar.ler("bembem-nome", null) !== null) return depois(); // já respondeu (ou pulou)
    const janela = document.createElement("div");
    janela.className = "boas-vindas";
    janela.innerHTML = `
      <form class="boas-vindas__caixa" role="dialog" aria-modal="true" aria-labelledby="janela-titulo" novalidate>
        <img class="boas-vindas__mascote" src="${img("acenando")}" alt="" width="96" height="140">
        <h2 id="janela-titulo">Posso saber seu nome?</h2>
        <p>Assim eu te chamo pelo nome por aqui.</p>
        <label class="sr-only" for="janela-nome">Seu nome</label>
        <input id="janela-nome" type="text" placeholder="Informe aqui" autocomplete="given-name" maxlength="40" required>
        <p class="boas-vindas__erro" aria-live="polite"></p>
        <button class="btn btn--bloco" type="submit">Continuar <i data-lucide="arrow-right"></i></button>
        <button class="boas-vindas__pular" type="button">Agora não</button>
      </form>`;
    document.body.append(janela);
    C.icones();
    const campo = janela.querySelector("input");
    const fechar = (nome) => {
      C.salvarNome(nome);
      janela.classList.add("saindo");
      setTimeout(() => { janela.remove(); depois(); }, 400);
    };
    janela.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = campo.value.trim().replace(/\s+/g, " ");
      if (nome.length < 2) {
        janela.querySelector(".boas-vindas__erro").textContent = "Escreve seu nome aí, rapidinho.";
        campo.focus();
        return;
      }
      fechar(nome);
    });
    janela.querySelector(".boas-vindas__pular").addEventListener("click", () => fechar(""));
    janela.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(""); });
    setTimeout(() => campo.focus(), 350);
  }

  /* ---------- ABERTURA (só na página inicial, 1x por sessão) ---------- */
  function abertura() {
    let viu = false;
    try { viu = sessionStorage.getItem("bembem-abertura"); sessionStorage.setItem("bembem-abertura", "1"); } catch {}
    const seguir = () => perguntarNome(iniciarMascote);
    if (pagina !== "inicio" || viu || reduzMovimento) return seguir();
    const splash = document.createElement("div");
    splash.className = "splash";
    splash.setAttribute("aria-hidden", "true");
    splash.innerHTML = `
      <img class="splash__logo" src="assets/img/logo.webp" alt="">
      <p class="splash__titulo">Bem-vindo ao Bembem Dev</p>
      <p class="splash__slogan">${C.slogan}</p>
      <div class="splash__barra"></div>`;
    document.body.append(splash);
    document.documentElement.style.overflow = "hidden";
    const fechar = () => {
      if (splash.classList.contains("saindo")) return;
      splash.classList.add("saindo");
      document.documentElement.style.overflow = "";
      setTimeout(() => { splash.remove(); seguir(); }, 700);
    };
    splash.addEventListener("click", fechar);
    setTimeout(fechar, 3000);
  }

  /* ---------- PWA: registra o service worker (precisa de http/https) ---------- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch((e) => console.warn("Service worker:", e)));
  }

  /* ---------- NADA FLUTUANTE POR CIMA DO RODAPÉ OU DO CHAT ----------
     Com o rodapé (ou o assistente, no contato) na tela, os botões flutuantes
     e o mascote saem de cena; o CSS decide em que telas isso vale. */
  if ("IntersectionObserver" in window) {
    [[rodape, "rodape-visivel"], [document.getElementById("chat"), "chat-visivel"]].forEach(([el, classe]) => {
      if (!el) return;
      new IntersectionObserver(([it]) => {
        document.body.classList.toggle(classe, it.isIntersecting);
        acordarMascote();
      }).observe(el);
    });
  }

  /* ---------- INICIAR ---------- */
  C.icones();
  C.revelar();
  C.inclinar();
  abertura();
  // pré-carrega a pose "rindo" para o toque responder rápido
  setTimeout(() => { new Image().src = img("rindo"); }, 2500);
})();
