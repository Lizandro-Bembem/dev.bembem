/* =============================================================
   CONTATO - monta a mensagem com saudação pelo horário do aparelho
   e abre WhatsApp ou Instagram (copiando a mensagem).
   ============================================================= */
(() => {
  const C = BEMBEM;

  // 5h-11h59 bom dia | 12h-17h59 boa tarde | 18h-4h59 boa noite
  const saudacao = (h) => (h >= 5 && h < 12 ? "bom dia" : h >= 12 && h < 18 ? "boa tarde" : "boa noite");
  const mensagem = (nome, h = new Date().getHours()) =>
    `Oi, Lizandro, ${saudacao(h)}! Me chamo ${nome} e queria criar um site para o meu negócio.`;

  // autoteste rápido (aparece no console se algo quebrar)
  console.assert(saudacao(4) === "boa noite" && saudacao(5) === "bom dia" && saudacao(11) === "bom dia"
    && saudacao(12) === "boa tarde" && saudacao(17) === "boa tarde" && saudacao(18) === "boa noite" && saudacao(0) === "boa noite", "saudação errada");

  const campo = document.getElementById("nome");
  const dica = document.getElementById("dica");
  const previa = document.getElementById("previa");
  document.getElementById("ico-whats").innerHTML = C.svg.whatsapp;
  document.getElementById("ico-insta").innerHTML = C.svg.instagram;

  const nome = () => campo.value.trim().replace(/\s+/g, " ");
  const atualizarPrevia = () => { previa.textContent = mensagem(nome() || "[seu nome]"); };
  campo.addEventListener("input", () => { campo.parentElement.classList.remove("erro"); dica.textContent = ""; atualizarPrevia(); });
  atualizarPrevia();

  function validar() {
    if (nome().length >= 2) return true;
    const box = campo.parentElement;
    box.classList.remove("erro"); void box.offsetWidth; box.classList.add("erro");
    dica.textContent = "Escreva seu nome para eu saber com quem estou falando.";
    campo.focus();
    return false;
  }

  /* WhatsApp: abre direto com a mensagem pronta */
  document.getElementById("btn-whats").addEventListener("click", () => {
    if (!validar()) return;
    window.open(`https://wa.me/${C.contato.whatsapp}?text=${encodeURIComponent(mensagem(nome()))}`, "_blank", "noopener");
    C.mascoteDiz("joinha", "Boa! Te respondo rapidinho.", 4000);
  });

  /* Instagram: o direct não aceita texto pronto, então copiamos a mensagem */
  function copiar(texto) {
    // execCommand roda na hora (dentro do clique), antes de abrir a nova aba
    const t = document.createElement("textarea");
    t.value = texto;
    t.setAttribute("readonly", "");
    t.style.cssText = "position:fixed;opacity:0;top:0";
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    t.remove();
    if (!ok && navigator.clipboard) { navigator.clipboard.writeText(texto).catch(() => {}); ok = true; }
    return ok;
  }
  document.getElementById("btn-insta").addEventListener("click", () => {
    if (!validar()) return;
    const ok = copiar(mensagem(nome()));
    C.aviso(ok ? "Mensagem copiada! Agora é só colar e enviar" : "Não deu para copiar. Escreva a mensagem no direct.", !ok);
    window.open(`https://ig.me/m/${C.contato.instagram}`, "_blank", "noopener");
  });

  document.getElementById("form-contato").addEventListener("submit", (e) => { e.preventDefault(); document.getElementById("btn-whats").click(); });
})();
