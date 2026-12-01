/* =============================================================
   DEPOIMENTOS - carrossel com rolagem nativa (arrasta no celular),
   setas, pontinhos e troca automática (pausa ao interagir).
   ============================================================= */
(() => {
  const trilho = document.getElementById("trilho");
  const cards = [...trilho.children];
  const pontos = document.getElementById("pontos");
  let atual = 0, auto;

  pontos.innerHTML = cards.map((_, i) => `<button type="button" aria-label="Ir para o depoimento ${i + 1}"></button>`).join("");
  const botoes = [...pontos.children];

  function ir(i) {
    atual = (i + cards.length) % cards.length;
    const c = cards[atual];
    trilho.scrollTo({ left: c.offsetLeft - (trilho.clientWidth - c.clientWidth) / 2, behavior: "smooth" });
  }
  // marca o ponto do card mais centralizado
  trilho.addEventListener("scroll", () => {
    const meio = trilho.scrollLeft + trilho.clientWidth / 2;
    atual = cards.reduce((m, c, i) => Math.abs(c.offsetLeft + c.clientWidth / 2 - meio) < Math.abs(cards[m].offsetLeft + cards[m].clientWidth / 2 - meio) ? i : m, 0);
    botoes.forEach((b, i) => b.setAttribute("aria-current", i === atual));
  }, { passive: true });
  trilho.dispatchEvent(new Event("scroll"));

  botoes.forEach((b, i) => b.addEventListener("click", () => ir(i)));
  document.getElementById("anterior").addEventListener("click", () => ir(atual - 1));
  document.getElementById("proximo").addEventListener("click", () => ir(atual + 1));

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
