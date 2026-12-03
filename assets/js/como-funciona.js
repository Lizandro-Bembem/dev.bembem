/* =============================================================
   COMO FUNCIONA - desenha a linha das fases conforme o slider
   e solta confete na fase 7.
   ============================================================= */
(() => {
  const trilha = document.getElementById("trilha");
  const svg = trilha.querySelector("svg");
  const [base, linha] = svg.querySelectorAll("path");
  const slider = document.getElementById("slider");
  const parabens = document.getElementById("parabens");
  // ordem do caminho: 1,2,3,4 (em cima) e 5,6,7 (embaixo)
  const fases = [...trilha.querySelectorAll(".fase")];
  let total = 0, marcos = [], concluido = false;

  /* Monta o caminho passando pelo centro de cada ícone */
  function desenharCaminho() {
    const caixa = trilha.getBoundingClientRect();
    const c = fases.map((f) => {
      const r = f.querySelector(".fase__icone").getBoundingClientRect();
      return { x: r.left + r.width / 2 - caixa.left, y: r.top + r.height / 2 - caixa.top };
    });
    svg.setAttribute("viewBox", `0 0 ${caixa.width} ${caixa.height}`);
    // curva para baixo: sai pela direita da fase 4 e entra na fase 5
    const k = Math.min((c[4].y - c[3].y) * 0.75, (caixa.width - c[3].x - 6) / 0.75);
    const d = `M${c[0].x},${c[0].y} L${c[1].x},${c[1].y} L${c[2].x},${c[2].y} L${c[3].x},${c[3].y}
      C${c[3].x + k},${c[3].y} ${c[4].x + k},${c[4].y} ${c[4].x},${c[4].y}
      L${c[5].x},${c[5].y} L${c[6].x},${c[6].y}`;
    base.setAttribute("d", d);
    linha.setAttribute("d", d);
    total = linha.getTotalLength();
    linha.style.strokeDasharray = total;
    // onde cada fase fica ao longo do caminho (amostragem simples)
    const amostras = Array.from({ length: 401 }, (_, i) => { const l = (i / 400) * total; return [l, linha.getPointAtLength(l)]; });
    marcos = c.map((p) => amostras.reduce((m, [l, q]) => {
      const dist = Math.hypot(q.x - p.x, q.y - p.y);
      return dist < m.dist ? { l, dist } : m;
    }, { l: 0, dist: Infinity }).l);
    marcos[marcos.length - 1] = total;
    atualizar();
  }

  function atualizar() {
    const p = slider.value / slider.max;
    const desenhado = p * total;
    linha.style.strokeDashoffset = total - desenhado;
    slider.style.setProperty("--p", `${p * 100}%`);
    let acesas = 0;
    fases.forEach((f, i) => {
      const acesa = p > 0 && desenhado >= marcos[i] - 2;
      f.classList.toggle("acesa", acesa);
      if (acesa) acesas = i + 1;
    });
    slider.setAttribute("aria-valuetext", acesas ? `Fase ${acesas}: ${fases[acesas - 1].querySelector(".fase__nome").textContent}` : "Nenhuma fase");

    const final = acesas === fases.length;
    if (final && !concluido) celebrar();
    if (!final && concluido) {
      parabens.classList.remove("visivel");
      BEMBEM.mascoteVolta();
    }
    concluido = final;
  }

  /* Mini explosão de confete nas cores da marca (sem brilho) */
  function celebrar() {
    parabens.classList.add("visivel");
    BEMBEM.vibrar([80, 50, 160]);
    if (!navigator.vibrate) setTimeout(() => BEMBEM.vibrar(), 130); // iPhone: 2º toque
    BEMBEM.mascoteDiz("comemorando", BEMBEM.mascote.comemorando, 5000);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cores = ["#7B1726", "#261A66", "#F3D3AE", "#FFFFFF", "#5a0f1b"];
    const origem = fases[fases.length - 1].querySelector(".fase__icone").getBoundingClientRect();
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("span");
      c.className = "confete";
      c.style.background = cores[i % cores.length];
      c.style.left = `${origem.left + origem.width / 2}px`;
      c.style.top = `${origem.top + origem.height / 2}px`;
      if (i % 3 === 0) c.style.borderRadius = "50%";
      document.body.append(c);
      const ang = Math.random() * Math.PI * 2;
      const forca = 80 + Math.random() * 160;
      const x = Math.cos(ang) * forca, y = Math.sin(ang) * forca - 80;
      c.animate([
        { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 },
        { transform: `translate(${x}px, ${y}px) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${x * 1.2}px, ${y + 220}px) rotate(${Math.random() * 720}deg) scale(.6)`, opacity: 0 },
      ], { duration: 1400 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => c.remove();
    }
  }

  slider.addEventListener("input", atualizar);
  new ResizeObserver(desenharCaminho).observe(trilha);
  document.fonts?.ready.then(desenharCaminho);
})();
