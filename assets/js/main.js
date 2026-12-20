/* =============================================================
   Bembem - SCRIPT PRINCIPAL (todas as páginas)
   Monta cabeçalho, rodapé, botão do WhatsApp e mascote a partir
   de config.js, e cuida de tema, menu, animações e transições.
   ============================================================= */
(() => {
  const C = window.BEMBEM;
  const pagina = document.body.dataset.page;               // "inicio" (o site) ou "chat" (assistente em tela cheia)
  const base = pagina === "inicio" ? "" : "index.html";     // fora do site principal, as seções ficam no index.html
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
    // app instalado: tela presa, sem zoom de pinça (no navegador o zoom continua liberado)
    document.querySelector('meta[name="viewport"]').content = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no";
    document.addEventListener("gesturestart", (e) => e.preventDefault());
  }

  /* Vibração curta. O iPhone não tem navigator.vibrate: tocar num <input switch>
     faz o aparelho dar um toque (iOS 18+); em aparelhos sem suporte, não faz nada. */
  C.vibrar = (ms = 120) => {
    if (navigator.vibrate) return navigator.vibrate(ms);
    const l = document.createElement("label");
    l.innerHTML = '<input type="checkbox" switch>';
    l.style.display = "none";
    document.body.append(l);
    l.click();
    l.remove();
  };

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

  /* ---------- TROCA SUAVE (tema e idioma) ----------
     A página passa da versão antiga para a nova num esmaecer curto (View Transitions).
     Sem suporte ou com "reduzir movimento", troca na hora. */
  C.transicao = (mudar) => {
    if (reduzMovimento || !document.startViewTransition) return mudar();
    const html = document.documentElement;
    html.classList.add("trocando");
    document.startViewTransition(mudar).finished.finally(() => html.classList.remove("trocando"));
  };

  /* ---------- TEMA CLARO / ESCURO ---------- */
  // (o tema inicial já foi aplicado pelo script curto no <head>, sem "piscar")
  function alternarTema() {
    const novo = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    C.transicao(() => { document.documentElement.dataset.theme = novo; });
    guardar.salvar("bembem-tema", novo);
  }

  /* Bandeiras do seletor de idioma (desenho simplificado; o nome do idioma vai junto) */
  const BANDEIRA = {
    br: '<svg class="bandeira" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#009C3B"/><path d="M14 3 25 10 14 17 3 10Z" fill="#FFDF00"/><circle cx="14" cy="10" r="4.2" fill="#002776"/><path d="M10 9.2q4-1.4 8 .9" stroke="#fff" stroke-width=".9" fill="none"/></svg>',
    us: '<svg class="bandeira" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#B22234"/><path d="M0 3.1h28M0 6.2h28M0 9.3h28M0 12.4h28M0 15.5h28M0 18.6h28" stroke="#fff" stroke-width="1.55"/><rect width="12.5" height="10.8" fill="#3C3B6E"/><g fill="#fff"><circle cx="2.5" cy="2.3" r=".7"/><circle cx="6.2" cy="2.3" r=".7"/><circle cx="9.9" cy="2.3" r=".7"/><circle cx="4.3" cy="5.4" r=".7"/><circle cx="8.1" cy="5.4" r=".7"/><circle cx="2.5" cy="8.5" r=".7"/><circle cx="6.2" cy="8.5" r=".7"/><circle cx="9.9" cy="8.5" r=".7"/></g></svg>',
  };

  /* ---------- CABEÇALHO ---------- */
  const cabecalho = document.createElement("header");
  cabecalho.className = "cabecalho";
  cabecalho.innerHTML = `
    <div class="container">
      <a class="marca" href="${base}#inicio" aria-label="${C.marca} Dev - início">
        <span class="marca__simbolo"><img src="assets/img/simbolo.webp" alt="" width="34" height="33"></span>
        <span><b>${C.marca}</b> <b>Dev</b></span>
      </a>
      <button class="voltar-btn" type="button" aria-label="Voltar para a página anterior" title="Voltar" hidden>
        <i data-lucide="arrow-left"></i>
      </button>
      <nav class="menu" id="menu" aria-label="Menu principal">
        <ul>${C.menu.map(([href, texto, icone], i) => `
          <li style="--i:${i}"><a href="${base}${href}">
            <i data-lucide="${icone}"></i>${texto}</a></li>`).join("")}
        </ul>
      </nav>
      <div class="idioma" role="group" aria-label="Idioma">
        <span class="idioma__indicador" aria-hidden="true"></span>
        <button class="idioma__opcao" type="button" data-idioma="pt" lang="pt-BR" aria-pressed="true" title="Português">${BANDEIRA.br}<span>PT</span><span class="sr-only"> Português</span></button>
        <button class="idioma__opcao" type="button" data-idioma="en" lang="en" aria-pressed="false" title="English">${BANDEIRA.us}<span>EN</span><span class="sr-only"> English</span></button>
      </div>
      <button class="icone-btn tema-btn" type="button" aria-label="Alternar modo claro e escuro">
        <i data-lucide="moon" class="lua"></i><i data-lucide="sun" class="sol"></i>
      </button>
      <button class="icone-btn menu-btn" type="button" aria-label="Abrir menu" aria-controls="menu" aria-expanded="false">
        <span></span><span></span>
      </button>
    </div>`;
  document.body.prepend(cabecalho);
  // fundo desfocado atrás do menu do celular
  cabecalho.insertAdjacentHTML("afterend", '<div class="menu-fundo" aria-hidden="true"></div>');

  cabecalho.querySelector(".tema-btn").addEventListener("click", alternarTema);
  cabecalho.querySelectorAll(".idioma__opcao").forEach((b) => b.addEventListener("click", () => C.trocarIdioma?.(b.dataset.idioma)));
  cabecalho.querySelectorAll(".idioma__opcao").forEach((b) => b.setAttribute("aria-pressed", b.dataset.idioma === (C.idioma?.() || "pt")));

  /* ---------- SELETOR DE IDIOMA ARRASTÁVEL ----------
     O indicador fica sob o idioma atual e pode ser arrastado (mouse ou toque) até o outro.
     A troca só começa ao soltar mais perto do outro idioma; o clique continua valendo. */
  const seletor = cabecalho.querySelector(".idioma");
  const indicador = seletor.querySelector(".idioma__indicador");
  const opcoesIdioma = [...seletor.querySelectorAll(".idioma__opcao")];
  const idiomaAtivo = () => opcoesIdioma.find((b) => b.getAttribute("aria-pressed") === "true") || opcoesIdioma[0];
  const moverIndicador = (b, x = b.offsetLeft) => {
    indicador.style.width = `${b.offsetWidth}px`;
    indicador.style.transform = `translateX(${x}px)`;
  };
  const posicionarIndicador = () => moverIndicador(idiomaAtivo());
  let arrasto = null;
  seletor.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".idioma__opcao");
    if (!b || b !== idiomaAtivo() || (e.pointerType === "mouse" && e.button !== 0)) return; // só o indicador (idioma atual) é arrastado
    // medidas lidas uma vez só: ler o layout a cada movimento deixava o arrasto com travadinhas
    const [a, z] = [opcoesIdioma[0], opcoesIdioma.at(-1)];
    arrasto = { id: e.pointerId, x0: e.clientX, b, x: b.offsetLeft, ini: b.offsetLeft, min: a.offsetLeft,
                max: z.offsetLeft + z.offsetWidth - b.offsetWidth, moveu: false, quadro: 0 };
  });
  seletor.addEventListener("pointermove", (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.x0;
    if (!arrasto.moveu) {
      if (Math.abs(dx) < 4) return; // abaixo disso ainda é um clique
      arrasto.moveu = true;
      seletor.setPointerCapture(e.pointerId);
      seletor.classList.add("arrastando");
    }
    arrasto.x = Math.min(Math.max(arrasto.ini + dx, arrasto.min), arrasto.max);
    // no máximo uma mudança por quadro de tela (o mouse manda eventos mais rápido que isso)
    if (!arrasto.quadro) arrasto.quadro = requestAnimationFrame(() => {
      if (!arrasto) return;
      arrasto.quadro = 0;
      indicador.style.transform = `translateX(${arrasto.x}px)`;
    });
  });
  const soltarIndicador = (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const { moveu, x, b, quadro } = arrasto;
    cancelAnimationFrame(quadro);
    arrasto = null;
    seletor.classList.remove("arrastando");
    if (!moveu) return; // foi um toque: o "click" do botão cuida
    seletor.dataset.arrastou = ""; // o "click" que vem depois do arrasto não conta
    setTimeout(() => delete seletor.dataset.arrastou, 0);
    const centro = x + b.offsetWidth / 2;
    const alvo = e.type === "pointercancel" ? b : opcoesIdioma.reduce((m, o) =>
      Math.abs(o.offsetLeft + o.offsetWidth / 2 - centro) < Math.abs(m.offsetLeft + m.offsetWidth / 2 - centro) ? o : m);
    moverIndicador(alvo);
    if (alvo !== b) C.trocarIdioma?.(alvo.dataset.idioma);
  };
  seletor.addEventListener("pointerup", soltarIndicador);
  seletor.addEventListener("pointercancel", soltarIndicador);
  seletor.addEventListener("click", (e) => { if ("arrastou" in seletor.dataset) e.stopPropagation(); }, true);
  document.addEventListener("bembem:idioma", posicionarIndicador);
  addEventListener("resize", posicionarIndicador);
  document.fonts?.ready.then(posicionarIndicador);
  posicionarIndicador();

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
  if (paginaAnterior || pagina === "chat") {
    voltarBtn.hidden = false;
    voltarBtn.addEventListener("click", () => {
      document.body.classList.add("saindo");
      // aba aberta direto nesta página (sem histórico): vai pelo endereço
      setTimeout(() => (paginaAnterior && history.length > 1 ? history.back() : location.assign(paginaAnterior || "index.html#contato")), reduzMovimento ? 0 : 300);
    });
  }
  // página do assistente: sem cabeçalho, o "Sair do chat" faz a mesma volta
  document.getElementById("sair-chat")?.addEventListener("click", () => voltarBtn.click());
  const menuBtn = cabecalho.querySelector(".menu-btn");
  menuBtn.addEventListener("click", () => {
    const aberto = document.body.classList.toggle("menu-aberto");
    menuBtn.setAttribute("aria-expanded", aberto);
    menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("menu-aberto")) menuBtn.click(); });
  // tocar fora do painel do menu fecha
  document.addEventListener("click", (e) => {
    if (document.body.classList.contains("menu-aberto") && !e.target.closest(".menu, .menu-btn")) menuBtn.click();
  });
  // tocar num item do menu do celular fecha o painel (a página rola até a seção)
  cabecalho.querySelector(".menu").addEventListener("click", (e) => {
    if (e.target.closest("a") && document.body.classList.contains("menu-aberto")) menuBtn.click();
  });

  /* ---------- SEÇÃO ATUAL NO MENU ----------
     A seção que cruza o meio da tela fica marcada no menu. */
  const linksMenu = [...cabecalho.querySelectorAll(".menu a")];
  const marcarSecao = (id) => linksMenu.forEach((a) => (a.getAttribute("href") === `#${id}` ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
  if ("IntersectionObserver" in window) {
    const doMenu = new Set(C.menu.map(([href]) => href.slice(1)));
    const espia = new IntersectionObserver((itens) => itens.forEach((it) => {
      if (it.isIntersecting) marcarSecao(it.target.id);
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => doMenu.has(s.id) && espia.observe(s));
  }
  marcarSecao("inicio");
  addEventListener("scroll", () => cabecalho.classList.toggle("rolou", scrollY > 10), { passive: true });

  /* ---------- VIDRO: o reflexo dos botões acompanha o ponteiro (só com mouse) ---------- */
  if (matchMedia("(pointer: fine)").matches) {
    const vidros = ".btn, .icone-btn, .filtro, .idioma, .chat__opcao, .chat__enviar, .mascote__abrir";
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest?.(vidros); if (!el || el.classList.contains("arrastando")) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    }, { passive: true });
    document.addEventListener("pointerout", (e) => {
      const el = e.target.closest?.(vidros);
      if (el && !el.contains(e.relatedTarget)) { el.style.removeProperty("--mx"); el.style.removeProperty("--my"); }
    }, { passive: true });
  }

  /* ---------- RODAPÉ ---------- */
  const wa = `https://wa.me/${C.contato.whatsapp}`;
  const ig = `https://instagram.com/${C.contato.instagram}`;
  const rodape = document.createElement("footer");
  rodape.className = "rodape";
  rodape.innerHTML = `
    <div class="marquee marquee--indigo" data-marquee="${C.slogan.replace(/\.$/, "")}|Sites|Sistemas|Aplicativos|Tecnologia • Inovação"></div>
    <div class="container rodape__conteudo">
      <div class="rodape__grid">
        <div class="rodape__marca">
          <a class="rodape__nome" href="#inicio" aria-label="${C.marca} Dev - início">
            <img class="rodape__logo" src="assets/img/simbolo.webp" alt="" width="64" height="64" loading="lazy">
            <span><b>${C.marca}</b> <b>Dev</b></span>
          </a>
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
    <a class="flutuante whats-flutuante" href="chat.html" aria-label="Falar com o assistente e depois no WhatsApp">${SVG.whatsapp}</a>`;
  document.body.append(flutuantes);

  /* Seta para voltar ao início: aparece depois de rolar um pouco e leva suavemente ao topo
     (o html já rola suave; com "reduzir movimento" o salto é direto). */
  const topo = document.createElement("a");
  topo.className = "icone-btn topo-btn";
  topo.href = "#inicio";
  topo.setAttribute("aria-label", "Voltar ao início");
  topo.title = "Voltar ao início";
  topo.innerHTML = '<i data-lucide="arrow-up"></i>';
  document.body.append(topo);
  topo.addEventListener("click", (e) => {
    e.preventDefault(); // rolagem suave feita aqui: o Safari nem sempre anima o pulo pela âncora
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  const mostrarTopo = () => document.body.classList.toggle("topo-visivel", scrollY > 300);
  addEventListener("scroll", mostrarTopo, { passive: true }); mostrarTopo();

  /* ---------- SERVIÇOS: "Quero esse" leva o serviço escolhido ao assistente ----------
     O texto é lido do HTML original (em português), mesmo com o site em inglês:
     é o que vai na mensagem e o que o assistente reconhece. */
  document.querySelectorAll(".servico").forEach((card) => {
    const original = (el) => (C.paraPT || String)(el.textContent.trim());
    card.querySelector(".btn").addEventListener("click", () => {
      const titulo = original(card.querySelector("h3"));
      const itens = [...card.querySelectorAll("li")].map(original);
      try { sessionStorage.setItem("bembem-servico", JSON.stringify({ titulo, itens })); } catch {}
      card.querySelector(".btn").href = `chat.html?servico=${encodeURIComponent(titulo)}`; // o link segue para o assistente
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
  // Entra ao rolar para baixo; ao voltar para cima, quando o elemento sai pela parte de baixo
  // da tela, volta ao estado inicial (e entra de novo na próxima descida).
  const observador = "IntersectionObserver" in window && new IntersectionObserver((itens) => {
    itens.forEach((it) => {
      if (it.isIntersecting) it.target.classList.add("visivel");
      else if (it.boundingClientRect.top > 0) it.target.classList.remove("visivel");
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  C.revelar = (raiz = document) => raiz.querySelectorAll("[data-reveal]:not(.visivel)").forEach((el) =>
    observador ? observador.observe(el) : el.classList.add("visivel"));

  /* ---------- LETRAS QUE SOBEM (estilo Ohana) ----------
     Cada [data-letras] vira uma letra por <span>; a contagem continua
     entre os [data-letras] do mesmo título, para a onda seguir em sequência. */
  const letras = (el, i = 0) => {
    el.setAttribute("aria-label", el.textContent);
    // cada palavra fica inteira (não quebra no meio); as letras animam dentro dela
    el.innerHTML = el.textContent.split(" ").map((palavra) =>
      `<span aria-hidden="true" style="display:inline-block;white-space:nowrap">${[...palavra].map((c) =>
        `<span class="ch" style="--i:${i++}">${c}</span>`).join("")}</span>`).join(" ");
    return i;
  };
  document.querySelectorAll("h1, h2").forEach((titulo) => {
    let i = 0;
    titulo.querySelectorAll("[data-letras]").forEach((el) => { i = letras(el, i); });
  });
  // troca de idioma: o i18n devolve o texto original e pede para separar de novo
  const redividirAntes = C.redividir;
  C.redividir = (el) => (el.matches("[data-letras]") ? letras(el) : redividirAntes?.(el));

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

  /* ---------- SELO GIRANDO: o texto fecha o círculo exatamente ----------
     Mede o texto sem espaçamento (o Safari mede sempre assim) e reparte o que
     falta da volta entre as letras: sem buraco nem sobreposição, em PT e EN. */
  const seloTexto = document.querySelector(".selo-giro text");
  C.ajustarSelo = () => {
    if (!seloTexto) return;
    seloTexto.style.letterSpacing = "0px";
    const largura = seloTexto.getComputedTextLength();
    const volta = document.getElementById("circulo").getTotalLength();
    seloTexto.style.letterSpacing = largura ? `${(volta - largura) / [...seloTexto.textContent].length}px` : "";
  };
  document.fonts?.ready.then(C.ajustarSelo);
  document.addEventListener("bembem:idioma", C.ajustarSelo);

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

  let falaAtual = "";
  function falar(texto, ms = 6500) {
    falaAtual = texto;
    clearTimeout(timerBalao);
    balao.classList.remove("visivel");
    setTimeout(() => {
      balao.textContent = C.fala(C.t ? C.t(texto) : texto);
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
  document.addEventListener("bembem:idioma", () => { if (balao.classList.contains("visivel")) balao.textContent = C.fala(C.t(falaAtual)); });

  function minimizar(sim) {
    document.body.classList.toggle("mascote-min", sim);
    guardar.salvar("bembem-mascote-min", sim);
  }
  mascote.querySelector(".mascote__min").addEventListener("click", () => minimizar(true));
  abrir.addEventListener("click", () => { minimizar(false); falar(M.voltar, 3500); });

  function iniciarMascote() {
    mascotePronto = true;
    if (guardar.ler("bembem-mascote-min", false)) { document.body.classList.add("mascote-min"); return; }
    mascote.classList.add("entrando");
    setTimeout(() => falar(falaBase), reduzMovimento ? 0 : 900);
  }

  /* Cada seção tem a sua fala, dita na 1ª vez que o visitante chega nela
     (como antes era a 1ª visita a cada página). */
  let mascotePronto = false;
  if ("IntersectionObserver" in window) {
    const falouSecao = new IntersectionObserver((itens) => itens.forEach((it) => {
      const chave = it.target.dataset.mascote;
      if (!it.isIntersecting || !mascotePronto || !M.paginas[chave] || visitas[chave]) return;
      visitas[chave] = true;
      guardar.salvar("bembem-visitas", visitas);
      if (!document.body.classList.contains("mascote-min")) C.mascoteDiz(...M.paginas[chave]);
    }), { threshold: 0.35 });
    document.querySelectorAll("[data-mascote]").forEach((s) => s.dataset.mascote !== pagina && falouSecao.observe(s));
  }

  /* ---------- JANELA "POSSO SABER SEU NOME?" (só na 1ª visita) ---------- */
  function perguntarNome(depois, forcar = false) {
    if (!forcar && guardar.ler("bembem-nome", null) !== null) return depois(); // já respondeu (ou pulou)
    if (document.querySelector(".boas-vindas")) return;
    const janela = document.createElement("div");
    janela.className = "boas-vindas";
    janela.innerHTML = `
      <form class="boas-vindas__caixa" role="dialog" aria-modal="true" aria-labelledby="janela-titulo" novalidate>
        <img class="boas-vindas__mascote" src="${img("acenando")}" alt="" width="96" height="140">
        <h2 id="janela-titulo">Olá, seja muito bem-vindo ao Bembem Dev,</h2>
        <p>para nossa melhor comunicação, digite aqui o seu nome.</p>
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
      if (nome || !C.nome()) C.salvarNome(nome);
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

  /* ---------- ABRIR WHATSAPP / INSTAGRAM ----------
     No app instalado (iPhone), um link https abre uma janela extra que fica branca quando a
     pessoa volta. Por isso lá só usamos o link do próprio aplicativo, que não cria janela. */
  C.noApp = () => document.documentElement.classList.contains("app") && matchMedia("(pointer: coarse)").matches;
  C.abrir = (web) => {
    if (!C.noApp()) return window.open(web, "_blank", "noopener");
    const u = new URL(web);
    // direct: só o link ig.me abre a conversa. No iPhone ele vai pelo Safari (x-safari-https), fora do
    // app, e o Safari passa para o Instagram; no Android a janela normal já funciona
    // shortcut: x-safari-https não é documentado pela Apple (iOS 17+); se parar, voltar ao instagram://user
    if (u.hostname === "ig.me") return navigator.standalone ? (location.href = `x-safari-${web}`) : window.open(web, "_blank", "noopener");
    // perfil. shortcut: sem o Instagram instalado nada abre; o link https traria a tela branca de volta
    if (u.hostname !== "wa.me") return (location.href = `instagram://user?username=${C.contato.instagram}`);
    location.href = `whatsapp://send?phone=${u.pathname.slice(1)}&${u.search.slice(1)}`;
    // sem o WhatsApp instalado a página continua visível: usa o link normal. Se a pessoa saiu,
    // cancela: o iPhone pausa o relógio e ele dispararia na volta, abrindo a janela branca
    const reserva = setTimeout(() => { if (!document.hidden) location.href = web; }, 1500);
    document.addEventListener("visibilitychange", () => clearTimeout(reserva), { once: true });
  };

  /* Sem nome, não há contato por nenhum caminho (WhatsApp ou Instagram): a janela do nome abre de novo.
     O assistente também só mostra os botões de contato depois do nome. */
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href*="wa.me"], a[href*="whatsapp"], a[href*="instagram.com"], a[href*="ig.me"]');
    if (!link) return;
    if (C.nome()) {
      if (C.noApp()) { e.preventDefault(); C.abrir(link.href); } // no app instalado, nada de janela extra
      return;
    }
    e.preventDefault();
    C.aviso(C.t("Para entrar em contato, primeiro digite o seu nome."), true);
    perguntarNome(() => {}, true);
  }, true);

  /* ---------- ABERTURA (só na página inicial, 1x por sessão) ---------- */
  function abertura() {
    let viu = false;
    try { viu = sessionStorage.getItem("bembem-abertura"); sessionStorage.setItem("bembem-abertura", "1"); } catch {}
    const seguir = () => perguntarNome(iniciarMascote);
    const tirarCapa = () => document.documentElement.classList.remove("abrindo"); // capa branca do <head> do index
    if (pagina !== "inicio" || viu || reduzMovimento) { tirarCapa(); return seguir(); }
    const splash = document.createElement("div");
    splash.className = "splash";
    splash.setAttribute("aria-hidden", "true");
    splash.innerHTML = `
      <img class="splash__logo" src="assets/img/logo.webp" alt="">
      <p class="splash__titulo">Bem-vindo ao Bembem Dev</p>
      <p class="splash__slogan">${C.slogan}</p>
      <div class="splash__barra"></div>`;
    document.body.append(splash);
    tirarCapa(); // a abertura já cobre a tela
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

  /* ---------- ROLAGEM SUAVE DO MOUSE ----------
     Só a roda do mouse/touchpad: cada giro vira um alvo e a página desliza até ele
     (sem saltos nem aceleração). Teclado, barra de rolagem, toque e links usam a
     rolagem normal do navegador; caixas com rolagem própria (chat, catálogo, vídeo)
     e o zoom (Ctrl + roda) também. Com "reduzir movimento", fica desligada. */
  if (!reduzMovimento && matchMedia("(pointer: fine)").matches) {
    const html = document.documentElement;
    let alvo = scrollY, atual = scrollY, rodando = false, antes = 0;
    const maximo = () => html.scrollHeight - innerHeight;
    const rolaSozinho = (el, dy) => {
      for (; el && el !== document.body && el !== html; el = el.parentElement) {
        if (el.scrollHeight <= el.clientHeight + 1) continue;
        if (!/(auto|scroll)/.test(getComputedStyle(el).overflowY)) continue;
        if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
      return false;
    };
    const parar = () => { rodando = false; alvo = atual = scrollY; };
    function passo(agora) {
      if (!rodando) return;
      const dt = Math.min(64, agora - (antes || agora - 16.7)); antes = agora;
      alvo = Math.min(Math.max(alvo, 0), maximo());
      atual += (alvo - atual) * (1 - Math.pow(1 - 0.13, dt / 16.7)); // ~0,4 s até parar, igual em 60 ou 144 Hz
      if (Math.abs(alvo - atual) < 0.5) atual = alvo;
      scrollTo({ top: atual, behavior: "instant" });
      if (atual === alvo) { rodando = false; return; }
      requestAnimationFrame(passo);
    }
    addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (html.classList.contains("demo-aberta") || document.body.classList.contains("menu-aberto") || getComputedStyle(html).overflowY === "hidden") return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (rolaSozinho(e.target, dy)) return;
      e.preventDefault();
      if (!rodando) { alvo = atual = scrollY; antes = 0; rodando = true; requestAnimationFrame(passo); }
      alvo = Math.min(Math.max(alvo + dy, 0), maximo());
    }, { passive: false });
    // qualquer outra forma de rolar assume na hora
    addEventListener("keydown", parar);
    addEventListener("pointerdown", parar);
    addEventListener("touchstart", parar, { passive: true });
    addEventListener("hashchange", parar);
    addEventListener("scroll", () => { if (!rodando) alvo = atual = scrollY; }, { passive: true });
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
