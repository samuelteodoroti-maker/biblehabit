/*
 * Service worker do Bible Habit.
 * Regras:
 *  - Cacheia SOMENTE arquivos estáticos públicos e seguros (ícones, manifest, offline).
 *  - Cacheia o texto bíblico baixado, os arquivos versionados do app e a página do leitor.
 *  - NUNCA cacheia respostas de API, Supabase ou qualquer dado do usuário.
 *  - Versão no nome do cache garante que versões antigas sejam removidas na ativação.
 */
const VERSION = "bible-habit-v6";
const STATIC_CACHE = `${VERSION}-static`;
const OFFLINE_URL = "/offline.html";
// Livros baixados pela pessoa (texto bíblico público). Não leva a versão no nome para
// não perder os downloads a cada atualização.
const BIBLE_CACHE = "bible-habit-bible";
// Arquivos do app (com nome versionado) e a página do leitor, para ler sem internet.
const READER_CACHE = `${VERSION}-reader`;

const STATIC_ASSETS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/favicon.png",
  "/favicon.svg",
  "/logo-full.svg",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== STATIC_CACHE && k !== BIBLE_CACHE && k !== READER_CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

function isCacheableStatic(url) {
  if (url.origin !== self.location.origin) return false;
  return STATIC_ASSETS.includes(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Texto bíblico: o que foi baixado vem do aparelho; o resto, da rede.
  if (url.origin === self.location.origin && url.pathname.startsWith("/bible/")) {
    event.respondWith(caches.open(BIBLE_CACHE).then((c) => c.match(request)).then((hit) => hit || fetch(request)));
    return;
  }

  // Leitor: rede primeiro; sem internet, usa a última página do leitor guardada.
  // A página do leitor não traz dados da pessoa (eles são buscados depois, no aparelho).
  if (request.mode === "navigate" && url.pathname.startsWith("/ler")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(READER_CACHE).then((c) => c.put("/ler-shell", clone));
          }
          return response;
        })
        .catch(async () => (await caches.match("/ler-shell")) || (await caches.match(OFFLINE_URL)) || Response.error()),
    );
    return;
  }

  // Arquivos do app com nome versionado: guardados ao usar, para o leitor abrir sem internet.
  if (url.origin === self.location.origin && url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.open(READER_CACHE).then(async (c) => {
        const hit = await c.match(request);
        if (hit) return hit;
        const response = await fetch(request);
        if (response && response.ok) c.put(request, response.clone());
        return response;
      }),
    );
    return;
  }

  // Outras navegações: sempre rede (nunca cache de HTML) com fallback offline amigável.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(OFFLINE_URL);
        return (
          cached ||
          new Response("Você está sem conexão.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }),
    );
    return;
  }

  // Estáticos seguros: cache primeiro, atualizando em segundo plano.
  if (isCacheableStatic(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const clone = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
  }
  // Todo o resto (APIs, Supabase, assets versionados) passa direto pela rede.
});
