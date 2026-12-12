import type { APIRoute } from "astro";
import { allScenarios, themes } from "../lib/scenarios";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

const urls = [
  "/",
  "/themes/",
  "/settings/",
  "/favourites/",
  "/disclaimer/",
  "/privacy/",
  "/manifest.webmanifest",
  "/icon.svg",
  "/sha256.js",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  ...themes.map((t) => `/themes/${t.slug}/`),
  ...allScenarios.map((s) => `/practice/${s.scenario.id}/`),
].map((path) => base + path);

const worker = `
const CACHE = "coach-${Date.now()}";
const URLS = ${JSON.stringify(urls)};

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(URLS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) =>
      cached ||
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
    )
  );
});
`;

export const GET: APIRoute = () =>
  new Response(worker, { headers: { "Content-Type": "application/javascript" } });
