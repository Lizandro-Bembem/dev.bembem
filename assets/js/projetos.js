/* =============================================================
   PROJETOS - monta os cards a partir de BEMBEM.projetos (config.js),
   filtro por categoria e a demonstração em vídeo (janela sobreposta).
   O vídeo é uma gravação real do projeto; "Visitar projeto" abre o site.
   ============================================================= */
(() => {
  const C = BEMBEM;
  const lista = document.getElementById("lista-projetos");
  const demo = document.getElementById("demo");
  const categorias = {
    sites: ["globe", "Site"],
    sistemas: ["database", "Sistema"],
    aplicativos: ["smartphone", "Aplicativo"],
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  lista.innerHTML = C.projetos.map((p, i) => {
    const [icone, nomeCat] = categorias[p.categoria] || categorias.sites;
    const capa = p.poster
      ? `<button class="projeto__capa${p.formato === "celular" ? " projeto__capa--celular" : ""}" type="button" data-demo="${i}" aria-label="Ver a demonstração de ${esc(p.titulo)}">
           <img src="${esc(p.poster)}" alt="" loading="lazy" decoding="async">
           <span class="projeto__play"><i data-lucide="play"></i></span>
         </button>`
      : `<div class="projeto__capa projeto__capa--vazia"><i data-lucide="hourglass"></i><strong>Em breve</strong><span>Este projeto vai aparecer aqui.</span></div>`;
    return `
      <article class="card projeto" data-cat="${esc(p.categoria)}" data-reveal="up">
        ${capa}
        <div class="projeto__info">
          <span class="projeto__cat"><i data-lucide="${icone}"></i> ${nomeCat}</span>
          <h3 class="projeto__titulo">${esc(p.titulo)}</h3>
          <p class="texto-suave">${esc(p.descricao)}</p>
          <ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <div class="botoes">
            ${p.video ? `<button class="btn" type="button" data-demo="${i}"><i data-lucide="play"></i> Ver demonstração</button>` : ""}
            ${p.url
              ? `<a class="btn btn--claro" href="${esc(p.url)}" target="_blank" rel="noopener">Visitar projeto <i data-lucide="external-link"></i></a>`
              : `<a class="btn btn--indigo" href="#contato">Quero um assim <i data-lucide="arrow-right"></i></a>`}
          </div>
        </div>
      </article>`;
  }).join("");

  /* Filtro por categoria */
  const filtros = document.querySelectorAll(".filtro");
  filtros.forEach((b) => b.addEventListener("click", () => {
    filtros.forEach((x) => x.setAttribute("aria-pressed", x === b));
    lista.querySelectorAll(".projeto").forEach((card) => {
      const mostra = b.dataset.filtro === "todos" || card.dataset.cat === b.dataset.filtro;
      card.classList.toggle("escondido", !mostra);
      card.classList.remove("filtrando");
      if (mostra) { void card.offsetWidth; card.classList.add("filtrando", "visivel"); }
    });
  }));

  /* ---------- DEMONSTRAÇÃO ----------
     <dialog> nativo: Esc fecha, o foco fica preso dentro e volta ao botão ao fechar.
     Usa o histórico para o "voltar" do celular também fechar. */
  const moldura = demo.querySelector(".demo__moldura");
  let origem = null;

  function abrir(p, botao) {
    const [icone, nomeCat] = categorias[p.categoria] || categorias.sites;
    origem = botao;
    const celular = p.formato === "celular";
    moldura.className = `demo__moldura demo__moldura--${celular ? "celular" : "tela"}`;
    moldura.innerHTML = `
      ${celular ? '<span class="demo__notch"></span>' : `<div class="janela__barra"><i></i><i></i><i></i><span class="janela__url">${esc(p.url || "")}</span></div>`}
      <video controls playsinline preload="metadata" poster="${esc(p.poster || "")}" aria-label="Demonstração gravada do projeto">
        <source src="${esc(p.video)}" type="video/mp4">
      </video>`;
    demo.querySelector(".demo__cat").innerHTML = `<i data-lucide="${icone}"></i> ${nomeCat}`;
    demo.querySelector(".demo__titulo").textContent = p.titulo;
    demo.querySelector(".demo__descricao").textContent = p.descricao;
    const visitar = demo.querySelector(".demo__visitar");
    visitar.hidden = !p.url;
    if (p.url) visitar.href = p.url;
    C.icones();
    demo.showModal();
    document.documentElement.classList.add("demo-aberta");
    history.pushState({ demo: true }, "");
    // começa sozinho, sem som (os navegadores só deixam assim); a pessoa usa os controles
    const video = moldura.querySelector("video");
    video.muted = true;
    video.play().catch(() => {});
  }

  function fechar() {
    if (!demo.open) return;
    demo.classList.add("saindo");
    setTimeout(() => {
      demo.classList.remove("saindo");
      demo.close();
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220);
  }
  // ao fechar por qualquer caminho (botão, Esc, fundo, voltar): para o vídeo e limpa
  demo.addEventListener("close", () => {
    moldura.querySelector("video")?.pause();
    moldura.innerHTML = "";
    document.documentElement.classList.remove("demo-aberta");
    if (history.state?.demo) history.back();
    origem?.focus({ preventScroll: true });
  });
  demo.addEventListener("cancel", (e) => { e.preventDefault(); fechar(); }); // Esc, com a animação de saída
  demo.querySelector(".demo__fechar").addEventListener("click", fechar);
  demo.addEventListener("click", (e) => { if (e.target === demo) fechar(); }); // clique no fundo escuro
  addEventListener("popstate", () => { if (demo.open) fechar(); });

  lista.addEventListener("click", (e) => {
    const b = e.target.closest("[data-demo]");
    if (b) abrir(C.projetos[b.dataset.demo], b);
  });
})();
