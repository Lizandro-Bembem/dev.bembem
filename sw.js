/* =============================================================
   Bembem - SERVICE WORKER (PWA: instalar e abrir sem internet)
   Ao publicar mudanças, aumente VERSAO para os visitantes
   receberem os arquivos novos.
   ============================================================= */
const VERSAO = "bembem-v30";
const CDN = "bembem-cdn-v1";

const ARQUIVOS = [
  "./",
  "index.html", "projetos.html", "servicos.html", "como-funciona.html", "depoimentos.html", "contato.html", "chat.html",
  "manifest.webmanifest",
  "assets/css/style.css",
  "assets/js/config.js", "assets/js/i18n-en.js", "assets/js/i18n.js", "assets/js/main.js", "assets/js/efeitos.js", "assets/js/projetos.js",
  "assets/js/como-funciona.js", "assets/js/depoimentos.js", "assets/js/catalogos.js", "assets/js/contato.js",
  "assets/img/logo.webp", "assets/img/simbolo.webp", "assets/img/favicon.png",
  "assets/img/icons/icon-192.png", "assets/img/icons/icon-512.png",
  "assets/img/nuvens/nuvem-1.webp", "assets/img/nuvens/nuvem-2.webp", "assets/img/nuvens/nuvem-3.webp",
  ...["boas-vindas", "apontando", "notebook", "pensativo", "joinha", "vem-ca", "bracos-cruzados",
      "cintura", "piscando", "acenando", "rindo", "comemorando"].map((p) => `assets/img/mascote/${p}.webp`),
];
// Ícones e fonte que vêm de fora (guardados quando usados)
const EXTERNOS = ["https://cdn.jsdelivr.net", "https://fonts.googleapis.com", "https://fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO && n !== CDN).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // vídeos chegam em pedaços (Range): o cache não guarda resposta parcial, então passam direto
  if (req.headers.has("range") || url.pathname.endsWith(".mp4")) return;

  // Páginas, estilos e scripts: tenta a internet primeiro (sempre atualizados e da mesma versão;
  // uma página nova com script antigo do cache deixava de criar partes da tela); sem internet, usa a cópia
  if (url.origin === location.origin && (req.mode === "navigate" || /\.(css|js|webmanifest)$/.test(url.pathname))) {
    e.respondWith(
      // "no-cache": confere com o servidor se mudou (o GitHub Pages deixa o navegador guardar por 10 min)
      fetch(req, { cache: "no-cache" })
        // só guarda páginas que vieram certas (um 404/erro não vira a cópia "sem internet")
        .then((r) => { if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(req, copia)); } return r; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
    );
    return;
  }

  // Arquivos do site e CDN: entrega a cópia na hora e atualiza em segundo plano
  // (uma edição aparece a partir da visita seguinte, mesmo sem mudar VERSAO)
  if (url.origin === location.origin) e.respondWith(copiaEAtualiza(req, VERSAO));
  else if (EXTERNOS.some((o) => req.url.startsWith(o))) e.respondWith(copiaEAtualiza(req, CDN));
  // Qualquer outra coisa (ex.: sites dentro das janelas de projeto) passa direto
});

function copiaEAtualiza(req, cache) {
  return caches.open(cache).then((c) => c.match(req).then((salvo) => {
    const rede = fetch(req)
      .then((r) => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; })
      .catch(() => salvo || Response.error());
    return salvo || rede;
  }));
}
