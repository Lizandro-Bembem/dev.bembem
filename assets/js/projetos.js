/* =============================================================
   PROJETOS - monta os cards a partir de BEMBEM.projetos (config.js),
   filtro por categoria e visualização em tela cheia.
   ============================================================= */
(() => {
  const lista = document.getElementById("projetos");
  const telaCheia = document.getElementById("tela-cheia");
  const categorias = {
    sites: ["globe", "Site"],
    sistemas: ["database", "Sistema"],
    aplicativos: ["smartphone", "Aplicativo"],
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  lista.innerHTML = BEMBEM.projetos.map((p, i) => {
    const [icone, nomeCat] = categorias[p.categoria] || categorias.sites;
    const tela = p.url
      ? `<iframe src="${esc(p.url)}" title="${esc(p.titulo)}" loading="lazy"></iframe>`
      : `<div class="janela__vazia"><i data-lucide="hourglass"></i><strong>Em breve</strong><span>Este projeto vai aparecer aqui.</span></div>`;
    return `
      <article class="card projeto" data-cat="${esc(p.categoria)}" data-reveal="up">
        <div class="janela">
          <div class="janela__barra"><i></i><i></i><i></i><span class="janela__url">${esc(p.url || "em-breve.bembem")}</span></div>
          <div class="janela__tela">${tela}</div>
        </div>
        <div class="projeto__info">
          <span class="projeto__cat"><i data-lucide="${icone}"></i> ${nomeCat}</span>
          <h2 class="projeto__titulo">${esc(p.titulo)}</h2>
          <p class="texto-suave">${esc(p.descricao)}</p>
          <ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          ${p.acesso ? `<div class="acesso">
            <strong><i data-lucide="log-in"></i> Entre e teste à vontade</strong>
            <span>E-mail: <code>${esc(p.acesso.usuario)}</code></span>
            <span>Senha: <code>${esc(p.acesso.senha)}</code></span>
            <small>É só demonstração: nada fica salvo, tudo é apagado depois.</small>
          </div>` : ""}
          <div class="botoes">
            ${p.url
              ? `<button class="btn" type="button" data-cheia="${i}"><i data-lucide="maximize-2"></i> Ver em tela cheia</button>`
              : `<a class="btn btn--indigo" href="contato.html">Quero um assim <i data-lucide="arrow-right"></i></a>`}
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

  /* Tela cheia: iframe ocupando a tela + botão fixo "Voltar".
     Usa o histórico para o "voltar" do celular também fechar. */
  function abrir(p) {
    const f = document.createElement("iframe");
    f.src = p.url;
    f.title = p.titulo;
    telaCheia.append(f);
    telaCheia.classList.add("aberta");
    document.documentElement.style.overflow = "hidden";
    history.pushState({ telaCheia: true }, "");
    document.getElementById("voltar").focus();
  }
  function fechar() {
    telaCheia.classList.remove("aberta");
    document.documentElement.style.overflow = "";
    setTimeout(() => telaCheia.querySelector("iframe")?.remove(), 700);
  }
  lista.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cheia]");
    if (b) abrir(BEMBEM.projetos[b.dataset.cheia]);
  });
  document.getElementById("voltar").addEventListener("click", () => history.back());
  addEventListener("popstate", () => { if (telaCheia.classList.contains("aberta")) fechar(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && telaCheia.classList.contains("aberta")) history.back(); });
})();
