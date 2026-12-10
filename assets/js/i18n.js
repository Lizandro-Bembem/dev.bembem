/* =============================================================
   IDIOMAS (português / inglês)
   O site é escrito em português. Este script troca cada texto da
   página pela versão em inglês do dicionário (i18n-en.js), inclusive o
   que os outros scripts criam depois (menu, mascote, assistente), e
   desfaz a troca ao voltar para o português. Sem recarregar a página.
   - C.t(texto)       -> texto no idioma atual
   - C.idioma()       -> "pt" | "en"
   - C.trocarIdioma() -> alterna e salva a escolha
   ============================================================= */
(() => {
  const C = window.BEMBEM;
  const { EN = {}, PADROES = [] } = C.dicionario || {};
  const html = document.documentElement;

  /* Dicionário nos dois sentidos */
  const paraEN = new Map(Object.entries(EN));
  const paraPT = new Map(Object.entries(EN).map(([pt, en]) => [en, pt]));
  // partes variáveis com formato fixo (o resto aceita qualquer texto)
  const FORMATOS = { _hex: "#[0-9A-Fa-f]{6}", _num: "\d+", _data: "\d{2}/\d{2}/\d{4}", _ano: "\d{4}" };
  const formato = (nome) => FORMATOS[Object.keys(FORMATOS).find((k) => nome.startsWith(k))] || ".+?";

  /* Padrões com partes variáveis: {x} é traduzido também; {_x} fica como está
     (nome, número, data, cor em hex); {lista} é "a, b e c"; {itens} é "a, b, c". */
  const compilar = (modelo) => {
    const nomes = [];
    const fonte = modelo.split(/(\{[^}]+\})/).map((parte) => {
      const m = parte.match(/^\{([^}]+)\}$/);
      if (!m) return parte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      nomes.push(m[1]);
      return `(${formato(m[1])})`;
    }).join("");
    return { re: new RegExp(`^${fonte}$`), nomes, modelo };
  };
  const padroes = PADROES.map(([pt, en]) => ({ pt: compilar(pt), en: compilar(en) }));

  const LISTA = { pt: [/, | e /, (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} e ${xs.at(-1)}` : xs[0])],
                  en: [/, | and /, (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs[0])] };

  function linha(texto, para) {
    if (!texto) return texto;
    const mapa = para === "en" ? paraEN : paraPT;
    // já está no idioma pedido (ou é igual nos dois): não traduz de novo.
    // Por isso nenhuma tradução pode ser igual a outro texto em português (o autoteste confere).
    if ((para === "en" ? paraPT : paraEN).has(texto)) return texto;
    if (mapa.has(texto)) return mapa.get(texto);
    const de = para === "en" ? "pt" : "en";
    for (const p of padroes) {
      const m = texto.match(p[de].re);
      if (!m) continue;
      const valores = {};
      p[de].nomes.forEach((nome, i) => {
        const v = m[i + 1];
        valores[nome] = nome.startsWith("_") ? v
          : nome.startsWith("lista") ? LISTA[para][1](v.split(LISTA[de][0]).map((x) => traduzir(x, para)))
          : nome.startsWith("itens") ? v.split(", ").map((x) => traduzir(x, para)).join(", ")
          : traduzir(v, para);
      });
      return p[para].modelo.replace(/\{([^}]+)\}/g, (_, nome) => valores[nome]);
    }
    // "Site, Aplicativo": lista de itens conhecidos
    if (texto.includes(", ")) {
      const partes = texto.split(", ");
      if (partes.every((x) => mapa.has(x))) return partes.map((x) => mapa.get(x)).join(", ");
    }
    return texto;
  }

  // mantém os espaços das pontas e traduz linha por linha
  function traduzir(texto, para = C.idioma()) {
    if (typeof texto !== "string" || !texto.trim()) return texto;
    return texto.split("\n").map((l) => {
      const [, ini, meio, fim] = l.match(/^(\s*)([\s\S]*?)(\s*)$/);
      return ini + linha(meio, para) + fim;
    }).join("\n");
  }

  C.idioma = () => (html.lang.startsWith("en") ? "en" : "pt");
  C.t = (texto) => traduzir(texto);
  C.paraPT = (texto) => traduzir(texto, "pt");

  /* autoteste */
  if (paraEN.size) {
    const ida = (t) => traduzir(t, "en"), volta = (t) => traduzir(t, "pt");
    console.assert(volta(ida("Início")) === "Início", "i18n: ida e volta");
    console.assert(ida("  Início ") === `  ${EN["Início"]} `, "i18n: espaços das pontas");
    console.assert(ida("Texto que não existe") === "Texto que não existe", "i18n: texto desconhecido");
    const choques = [...paraEN].filter(([pt, en]) => pt !== en && paraEN.has(en) && paraEN.get(en) !== en);
    console.assert(!choques.length, "i18n: tradução igual a outro texto em português", choques);
  }

  /* ---------- PÁGINA ---------- */
  const ATRIBUTOS = ["placeholder", "aria-label", "title", "alt", "aria-valuetext"];
  // letras/palavras animadas: o script que as separa guarda o texto inteiro e remonta (C.redividir)
  const pular = (no) => no.parentElement?.closest(".ch, .palavra, script, style, [data-sem-traducao]");

  function traduzirNo(raiz, para) {
    if (raiz.nodeType === Node.TEXT_NODE) {
      if (!pular(raiz)) { const novo = traduzir(raiz.nodeValue, para); if (novo !== raiz.nodeValue) raiz.nodeValue = novo; }
      return;
    }
    if (raiz.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (pular(n)) continue;
      const novo = traduzir(n.nodeValue, para);
      if (novo !== n.nodeValue) n.nodeValue = novo;
    }
    [raiz, ...raiz.querySelectorAll("*")].forEach((el) => ATRIBUTOS.forEach((a) => {
      const v = el.getAttribute(a);
      if (v) { const novo = traduzir(v, para); if (novo !== v) el.setAttribute(a, novo); }
    }));
  }

  // título da aba e descrição (para quem compartilha o link já em inglês)
  const meta = document.querySelector('meta[name="description"]');
  const textosPT = { titulo: document.title, desc: meta?.content || "" };

  // guarda o HTML original (em português) do que vai ser separado em letras/palavras
  document.querySelectorAll("[data-letras], [data-palavras]").forEach((el) => { el.dataset.htmlPt = el.innerHTML; });

  // o elemento no topo da tela fica no mesmo lugar depois da troca (os textos mudam de tamanho)
  function ancora() {
    const y = (parseFloat(getComputedStyle(html).getPropertyValue("--header-h")) || 68) + 4;
    const el = [...document.querySelectorAll("main > *, main section > .container > *")].find((e) => {
      const r = e.getBoundingClientRect(); return r.bottom > y && r.height > 0;
    });
    const antes = el?.getBoundingClientRect().top;
    return () => { if (el) scrollBy({ top: el.getBoundingClientRect().top - antes, behavior: "instant" }); };
  }

  function aplicar(para) {
    const manter = scrollY > 0 ? ancora() : null;
    html.lang = para === "en" ? "en" : "pt-BR";
    document.title = traduzir(textosPT.titulo, para);
    if (meta) meta.content = traduzir(textosPT.desc, para);
    traduzirNo(document.body, para);
    // remonta os títulos animados a partir do original em português
    document.querySelectorAll("[data-html-pt]").forEach((el) => {
      if (!el.querySelector(".ch, .palavra")) return; // ainda não foi separado: o texto já foi traduzido acima
      el.innerHTML = el.dataset.htmlPt;
      traduzirNo(el, para);
      C.redividir?.(el);
    });
    document.querySelectorAll(".idioma__opcao").forEach((b) => b.setAttribute("aria-pressed", b.dataset.idioma === para));
    manter?.();
    document.dispatchEvent(new CustomEvent("bembem:idioma", { detail: para }));
  }

  C.trocarIdioma = (para = C.idioma() === "en" ? "pt" : "en") => {
    try { localStorage.setItem("bembem-idioma", JSON.stringify(para)); } catch {}
    (C.transicao || ((mudar) => mudar()))(() => aplicar(para)); // esmaecer curto entre os textos (main.js)
  };

  // tudo o que for criado depois (menu, balões, chat) entra já no idioma certo
  new MutationObserver((mudancas) => {
    const para = C.idioma();
    mudancas.forEach((m) => {
      if (m.type === "attributes") return traduzirNo(m.target, para);
      m.addedNodes.forEach((n) => traduzirNo(n, para));
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATRIBUTOS });

  if (C.idioma() === "en") aplicar("en");
  html.classList.remove("traduzindo");
})();
