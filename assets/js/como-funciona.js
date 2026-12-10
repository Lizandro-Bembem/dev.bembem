/* =============================================================
   COMO FUNCIONA - a linha das fases se desenha conforme a página
   rola (e recua ao voltar). No fim, a mensagem "Pronto!" aparece e
   o mascote comemora.
   Quando o conteúdo cabe inteiro na tela, a seção fica "presa"
   (classe .fixa + position: sticky no CSS): a página para nela enquanto
   a rolagem completa as fases e depois segue normalmente. É a própria
   rolagem da página: mouse, teclado e toque continuam funcionando.
   Com "reduzir movimento", nada fica preso e todas as fases aparecem.
   ============================================================= */
(() => {
  const secao = document.getElementById("como-funciona");
  const palco = secao.querySelector(".container");
  const trilha = document.getElementById("trilha");
  const svg = trilha.querySelector("svg");
  const [base, linha] = svg.querySelectorAll("path");
  const parabens = document.getElementById("parabens");
  // ordem do caminho: 1,2,3,4 (em cima) e 5,6,7 (embaixo)
  const fases = [...trilha.querySelectorAll(".fase")];
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let total = 0, marcos = [], concluido = false, pedido = 0;
  const entre = (v) => Math.min(1, Math.max(0, v));

  /* Prende só se tudo (título, linha e "Pronto!") couber na tela; senão, acompanha a rolagem sem prender */
  function decidirFixa() {
    if (parado) return;
    secao.classList.add("fixa");
    if (palco.scrollHeight > palco.clientHeight + 1) secao.classList.remove("fixa");
  }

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

  function progresso() {
    if (parado) return 1;
    if (secao.classList.contains("fixa")) {
      // presa: 0 quando o conteúdo gruda no topo; a linha fecha com 88% do curso,
      // e o resto deixa o "Pronto!" à vista antes de a página seguir
      const topo = parseFloat(getComputedStyle(palco).top) || 0; // onde o conteúdo gruda (abaixo do cabeçalho)
      const curso = secao.offsetHeight - palco.offsetHeight;    // quanto se rola com ele grudado
      return entre((topo - secao.getBoundingClientRect().top) / (curso * 0.88));
    }
    /* sem prender: começa quando o topo da trilha passa de 80% da tela
       e termina quando a base dela chega a 55% (sempre visível enquanto desenha) */
    const r = trilha.getBoundingClientRect(), h = innerHeight;
    const ini = h * 0.8, fim = h * 0.55 - r.height;
    return entre((ini - r.top) / (ini - fim));
  }

  function atualizar() {
    pedido = 0;
    if (!total) return;
    const desenhado = progresso() * total;
    linha.style.strokeDashoffset = total - desenhado;
    let acesas = 0;
    fases.forEach((f, i) => {
      const acesa = desenhado > 0 && desenhado >= marcos[i] - 2;
      f.classList.toggle("acesa", acesa);
      if (acesa) acesas = i + 1;
    });
    const final = acesas === fases.length;
    if (final && !concluido) {
      parabens.classList.add("visivel");
      BEMBEM.mascoteDiz?.("comemorando", BEMBEM.mascote.comemorando, 5000);
    }
    if (!final && concluido) {
      parabens.classList.remove("visivel");
      BEMBEM.mascoteVolta?.();
    }
    concluido = final;
  }

  // um cálculo por quadro, no máximo (rolagem leve)
  addEventListener("scroll", () => { pedido ||= requestAnimationFrame(atualizar); }, { passive: true });
  let medida = 0;
  addEventListener("resize", () => { cancelAnimationFrame(medida); medida = requestAnimationFrame(() => { decidirFixa(); atualizar(); }); });
  decidirFixa();
  new ResizeObserver(desenharCaminho).observe(trilha);
  document.fonts?.ready.then(() => { decidirFixa(); desenharCaminho(); });
})();
