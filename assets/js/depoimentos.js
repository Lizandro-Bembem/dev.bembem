/* =============================================================
   DEPOIMENTOS - carrossel com rolagem nativa (arrasta no celular),
   setas, bolinhas e troca automática (pausa ao interagir).
   Uma bolinha por "página" visível: no PC cabem ~3 caixinhas por vez,
   então 4 depoimentos = 2 bolinhas; no celular, 1 por vez = 4 bolinhas.
   ============================================================= */
(() => {
  const trilho = document.getElementById("trilho");
  const cards = [...trilho.children];
  const pontos = document.getElementById("pontos");
  let paginas = [], atual = 0, auto;

  /* Posições de rolagem de cada página (recalcula ao mudar o tamanho da tela) */
  function montar() {
    const max = trilho.scrollWidth - trilho.clientWidth;
    const porPagina = Math.max(1, Math.floor((trilho.clientWidth + 20) / (cards[0].offsetWidth + 20)));
    const total = Math.ceil(cards.length / porPagina);
    paginas = Array.from({ length: total }, (_, i) =>
      Math.min(max, cards[i * porPagina].offsetLeft - cards[0].offsetLeft));
    pontos.innerHTML = paginas.map((_, i) => `<button type="button" aria-label="Ir para a parte ${i + 1}"></button>`).join("");
    [...pontos.children].forEach((b, i) => b.addEventListener("click", () => ir(i)));
    marcar();
  }

  function ir(i) {
    atual = (i + paginas.length) % paginas.length;
    trilho.scrollTo({ left: paginas[atual], behavior: "smooth" });
  }

  // a bolinha acesa é a página mais perto da rolagem atual
  function marcar() {
    const x = trilho.scrollLeft;
    atual = paginas.reduce((m, p, i) => (Math.abs(p - x) < Math.abs(paginas[m] - x) ? i : m), 0);
    [...pontos.children].forEach((b, i) => b.setAttribute("aria-current", i === atual));
  }

  trilho.addEventListener("scroll", marcar, { passive: true });
  new ResizeObserver(montar).observe(trilho);
  document.getElementById("dep-anterior").addEventListener("click", () => ir(atual - 1));
  document.getElementById("dep-proximo").addEventListener("click", () => ir(atual + 1));

  const iniciar = () => { clearInterval(auto); auto = setInterval(() => ir(atual + 1), 5000); };
  const parar = () => clearInterval(auto);
  ["pointerenter", "touchstart", "focusin"].forEach((ev) => trilho.addEventListener(ev, parar, { passive: true }));
  ["pointerleave", "focusout"].forEach((ev) => trilho.addEventListener(ev, iniciar));
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) iniciar();

  // entrada em cascata das caixinhas
  cards.forEach((c, i) => c.animate(
    [{ opacity: 0, transform: "translateY(40px) rotate(-2deg)" }, { opacity: 1, transform: "none" }],
    { duration: 800, delay: 300 + i * 120, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
})();
