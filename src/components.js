import { asset, defaultSkin } from "./images.js";
import { classes, featured } from "./catalog.js";
export const esc = x =>
  String(x ?? "").replace(
    /[&<>"']/g,
    c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ])
  );
const paths = {
  home: "m3 10 9-7 9 7v11h-6v-7H9v7H3Z",
  catalog: "M3 5h7v6H3z M14 5h7v6h-7z M3 15h7v6H3z M14 15h7v6h-7z",
  compare: "M3 7h15m-4-4 4 4-4 4 M21 17H6m4-4-4 4 4 4",
  fav: "M6 3h12v18l-6-4-6 4z",
  search: "M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  list: "M3 5h2m3 0h13M3 12h2m3 0h13M3 19h2m3 0h13",
  PIONEER: "M3 15 12 5l9 10-9-5z M5 20l7-6 7 6",
  WARRIOR: "m5 20 12-14 4-2-1 5L8 21M5 14l6 5",
  TANK: "m12 2 9 4-1 9-8 7-8-7-1-9z M12 6v12",
  SNIPER: "M12 2v5m0 10v5M2 12h5m10 0h5M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
  CASTER: "m12 2 8 10-8 9-8-9z M12 5v12m-5-5h10",
  MEDIC: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  SUPPORT: "m12 2 8 7-8 6-8-6z M4 14l8 6 8-6",
  SPECIAL: "m12 3 9 17H3z M12 9v5m0 2v1",
  folder: "M2 6h8l2 3h10v12H2z",
  pulse: "M2 13h5l3-8 4 14 3-7h5"
};
export const icon = (name, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[
    name
  ] || paths.folder}"/></svg>`;
export const logo =
  '<svg width="38" height="38" viewBox="0 0 42 42" aria-hidden="true"><path fill="#ff843d" d="m21 1 18 32-9-3-9-17-6 10-8 3z M4 31l17-7 16 12-16-5-18 7z"/></svg>';
export const mark = id =>
  `<button class="mark" data-fav="${esc(
    id
  )}" aria-label="Guardar en favoritos" aria-pressed="false">${icon(
    "fav",
    16
  )}</button>`;
export const stars = n =>
  `<span class="stars" aria-label="${n} estrellas">${"★".repeat(n)}</span>`;
export const opLink = id => "/operadores/" + encodeURIComponent(id);
export function card(o) {
  const idx = featured.indexOf(o.id),
    cl = classes[o.profession] || o.profession;
  const skin = defaultSkin(o),
    image = asset(skin?.avatarId, "avatars") || asset(skin?.portraitId);
  return `<article class="card"><a href="${opLink(
    o.id
  )}" class="portrait pic${idx}"><span class="emblem">${icon(
    o.profession,
    66
  )}</span>${
    image
      ? `<img width="480" height="480" loading="lazy" src="${image}" alt="">`
      : ""
  }<span class="class-icon">${icon(
    o.profession
  )}</span><span class="card-id">${esc(
    o.id.split("_")[1]
  )} / RI</span><span class="sr">${esc(o.name)}</span></a>${mark(
    o.id
  )}<div class="card-info">${stars(o.rarity)}<h3><a href="${opLink(
    o.id
  )}">${esc(o.name)}</a></h3><small>${esc(cl)} <b> / </b> ${esc(
    o.branch
  )}</small></div></article>`;
}
export const sourceName = s =>
  ({
    live: "HellaAPI en línea",
    cache: "Caché de HellaAPI",
    snapshot: "Copia local EN"
  }[s] || "");
export function layout(title, active, body, source = "") {
  const nav = [
    ["/", "Inicio", "home"],
    ["/catalogo", "Catálogo", "catalog"],
    ["/comparador", "Comparador", "compare"],
    ["/favoritos", "Favoritos", "fav"]
  ];
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(
    title
  )} · Terra Index</title><meta name="description" content="${esc(
    title
  )} en Terra Index, archivo independiente de operadores de Arknights. Consulta clases, habilidades y estadísticas."><meta name="theme-color" content="#101215"><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/style.css"><script type="module" src="/app.js"></script></head><body><a class="skip" href="#main">Saltar al contenido</a><header><div class="navwrap"><a class="brand" href="/">${logo}<span>TERRA<b>INDEX</b></span></a><nav aria-label="Principal">${nav
    .map(
      ([url, label, i]) =>
        `<a href="${url}" ${url === active ? 'aria-current="page"' : ""}>${icon(
          i,
          16
        )} ${label}</a>`
    )
    .join("")}</nav><form class="quick" action="/catalogo">${icon(
    "search",
    16
  )}<input type="search" name="q" aria-label="Buscar operador" placeholder="Buscar operador…"><kbd>/</kbd></form></div></header><main id="main">${body}</main><footer><b>TERRA INDEX</b><span>Archivo independiente de Arknights · Arte del juego © Hypergryph / Yostar</span><span>${esc(
    sourceName(source)
  )}</span></footer></body></html>`;
}
