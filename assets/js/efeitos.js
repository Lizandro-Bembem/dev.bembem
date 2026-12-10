/* =============================================================
   EFEITOS LIGADOS À ROLAGEM (sem prender a página)
   - Seção "valor": o título acende palavra por palavra e a nota
     sobe da carteira conforme a seção passa pela tela.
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
      const p = parado ? 1 : passagem(valor);
      // a nota sobe entre 20% e 55% da passagem; o título acende entre 15% e 50%
      valor.style.setProperty("--nota", Math.min(1, Math.max(0, (p - 0.2) / 0.35)).toFixed(3));
      const luz = Math.min(1, Math.max(0, (p - 0.15) / 0.35));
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
