/* =============================================================
   EFEITOS LIGADOS À ROLAGEM (sem prender a página)
   - Seção "valor": o título acende palavra por palavra (todas acesas
     antes de o título chegar ao meio da tela), o conjunto carteira + toco
     sobe junto e a nota sai da carteira conforme a seção passa pela tela.
   - Céu: camadas de nuvens andam em velocidades diferentes (profundidade).
   Tudo com transform/opacity, calculado no máximo 1x por quadro e só
   enquanto a parte está perto da tela. Com "reduzir movimento", fica parado.
   ============================================================= */
(() => {
  const C = window.BEMBEM;
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Palavras que acendem ([data-palavras]) ---------- */
  function palavras(el) {
    const andar = (no) => [...no.childNodes].forEach((filho) => {
      if (filho.nodeType === Node.TEXT_NODE) {
        const pedacos = filho.nodeValue.split(/(\s+)/).filter(Boolean).map((p) => {
          if (/^\s+$/.test(p)) return document.createTextNode(p);
          const s = document.createElement("span");
          s.className = "palavra";
          s.textContent = p;
          return s;
        });
        filho.replaceWith(...pedacos);
      } else if (filho.nodeType === Node.ELEMENT_NODE) andar(filho);
    });
    andar(el);
    el._palavras = [...el.querySelectorAll(".palavra")];
  }
  document.querySelectorAll("[data-palavras]").forEach(palavras);
  const redividirAntes = C.redividir;
  C.redividir = (el) => (el.matches("[data-palavras]") ? (palavras(el), atualizar()) : redividirAntes?.(el));

  /* ---------- Quanto cada parte já passou pela tela (0 a 1) ---------- */
  const valor = document.querySelector(".valor");
  const titulo = valor?.querySelector("[data-palavras]");
  const carteira = valor?.querySelector(".carteira");
  const entre = (v) => Math.min(1, Math.max(0, v));
  const ceu = document.querySelector(".ceu");
  const camadas = ceu ? [...ceu.querySelectorAll("[data-nuvem]")] : [];
  // 0 quando o topo do elemento entra por baixo da tela; 1 quando a base sai por cima
  const passagem = (el) => {
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
  };
  const perto = new Set();
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((itens) => {
      itens.forEach((it) => (it.isIntersecting ? perto.add(it.target) : perto.delete(it.target)));
      atualizar();
    }, { rootMargin: "25% 0px" });
    [valor, ceu].forEach((el) => el && obs.observe(el));
  }

  let pedido = 0;
  function atualizar() {
    pedido = 0;
    if (valor && (perto.has(valor) || parado)) {
      const h = innerHeight;
      // o título acende enquanto sobe de baixo da tela até 60% da altura dela: todas as palavras
      // ficam acesas com o título ainda inteiro à vista
      const luz = parado || !titulo ? 1 : entre((h - titulo.getBoundingClientRect().top) / (h * 0.4));
      // carteira e toco (uma imagem só) entram juntos: prontos quando 55% deles já está na tela
      if (carteira) {
        const r = carteira.getBoundingClientRect();
        carteira.style.setProperty("--entrada", parado ? 1 : entre((h - r.top) / (r.height * 0.55)).toFixed(3));
        // a nota começa encaixada e é puxada para fora enquanto a carteira sobe pela tela:
        // começa quando o topo da carteira passa de 80% da altura da tela e termina em 35%
        carteira.style.setProperty("--nota", parado ? 1 : entre((h * 0.8 - r.top) / (h * 0.45)).toFixed(3));
      }
      const lista = titulo?._palavras || [];
      lista.forEach((w, i) => {
        const a = Math.min(1, Math.max(0, luz * lista.length - i));
        w.style.opacity = (0.16 + a * 0.84).toFixed(3);
      });
    }
    if (ceu && perto.has(ceu) && !parado) {
      const p = passagem(ceu) - 0.5; // -0.5 (entrando) a 0.5 (saindo)
      camadas.forEach((c) => { c.style.transform = `translate3d(0, ${(-p * 160 * +c.dataset.nuvem).toFixed(1)}px, 0)`; });
    }
  }
  addEventListener("scroll", () => { pedido ||= requestAnimationFrame(atualizar); }, { passive: true });
  addEventListener("resize", atualizar);
  atualizar();
})();
