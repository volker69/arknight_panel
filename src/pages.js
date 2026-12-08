import { asset, defaultSkin } from "./images.js";
import { classes, positions, featured, labels, select } from "./catalog.js";
import {
  layout,
  card,
  esc,
  icon,
  sourceName,
  stars,
  mark,
  opLink
} from "./components.js";
import { statKeys } from "./api.js";
const section = (code, title, side = "") =>
  `<div class="section-head"><div><div class="eyebrow"><i></i>${code}</div><h2>${title}</h2></div>${side}</div>`;
const btn = (href, text, i = "arrow", style = "primary") =>
  `<a class="btn ${style}" href="${href}">${text} ${icon(i, 16)}</a>`;
const heading = (small, title) =>
  `<div class="page-heading"><div class="eyebrow"><i></i>${small}</div><h1>${esc(
    title
  )}</h1></div>`;
const empty = text =>
  `<div class="empty">${icon("folder", 28)}<p>${text}</p></div>`;
const valueLabel = (k, v) =>
  k === "profession"
    ? classes[v] || v
    : k === "position"
    ? positions[v] || v
    : k === "rarity"
    ? v + " ★"
    : v;
export function home({ data, source }) {
  const ops = featured.map(id => data.find(o => o.id === id)).filter(Boolean);
  const spotlight = ops.find(o => o.id === "char_102_texas") || ops[0];
  const heroImage = asset(
    (
      spotlight?.images?.find(i => i.skinId === spotlight.id + "#2") ||
      defaultSkin(spotlight)
    )?.portraitId
  );
  const counts = Object.fromEntries(
    Object.keys(classes).map(k => [
      k,
      data.filter(o => o.profession === k).length
    ])
  );
  return layout(
    "Archivo de operadores",
    "/",
    `<section class="hero"><picture><source media="(max-width:520px)" srcset="${asset(
      defaultSkin(spotlight)?.avatarId,
      "avatars"
    )}"><img class="hero-art" src="${heroImage}" width="1400" height="933" fetchpriority="high" alt=""></picture><div class="hero-shade"></div><div class="hero-content"><div class="eyebrow"><i></i> ARKNIGHTS <em>/</em> ENCICLOPEDIA TÁCTICA</div><h1>Archivo de<br><strong>operadores<span>.</span></strong></h1><p>Explora los expedientes de Terra. Consulta habilidades,<br class="wide"> compara estadísticas y reúne a tus operadores favoritos.</p><div class="actions">${btn(
      "/catalogo",
      "Explorar catálogo"
    )}${btn(
      "/comparador",
      "Comparar operadores",
      "compare",
      "secondary"
    )}</div></div><span class="hero-coordinate">${esc(
      spotlight?.name
    )} &nbsp; // &nbsp; ILUSTRACIÓN DEL JUEGO</span></section>
  <div class="telemetry"><span><b>${icon("folder", 16)} ${
      data.length
    }</b> operadores</span><span><b>${icon("catalog", 15)} ${
      Object.values(counts).filter(Boolean).length
    }</b> clases</span><span class="status"><i></i>${sourceName(
      source
    )}</span></div>
  <section>${section(
    "SELECCIÓN DEL ARCHIVO",
    "Operadores destacados",
    btn("/catalogo", "Ver catálogo", "arrow", "text")
  )}<div class="cards">${ops.map(card).join("")}</div></section>
  <section>${section(
    "ÍNDICE TÁCTICO",
    "Explorar por clase"
  )}<div class="class-grid">${Object.entries(classes)
      .map(
        ([k, v]) =>
          `<a href="/catalogo?profession=${k}">${icon(k, 26)}<span>${v}<small>${
            counts[k]
          } operadores</small></span>↗</a>`
      )
      .join("")}</div></section>`,
    source
  );
}
const options = (vals, selected, label) =>
  `<option value="">${label}</option>` +
  vals
    .map(
      ([v, l]) =>
        `<option value="${esc(v)}" ${
          String(v) === selected ? "selected" : ""
        }>${esc(l)}</option>`
    )
    .join("");
export function catalog(result, p, favorites = false) {
  const { data, source } = result;
  const ids = new Set((p.get("ids") || "").split(","));
  const rows = select(favorites ? data.filter(o => ids.has(o.id)) : data, p);
  const pages = Math.max(1, Math.ceil(rows.length / 24)),
    page = Math.min(pages, Math.max(1, parseInt(p.get("page")) || 1));
  const path = favorites ? "/favoritos" : "/catalogo";
  const query = (key, v) => {
    let next = new URLSearchParams(p);
    next.set(key, v);
    return path + "?" + esc(next.toString());
  };
  const list = p.get("vista") === "lista";
  const filters = Object.entries(labels)
    .map(
      ([k, label]) =>
        `<label>${label}<select name="${k}">${options(
          [...new Set(data.flatMap(o => [].concat(o[k] || [])))]
            .sort()
            .map(v => [v, valueLabel(k, v)]),
          p.get(k),
          "Todas las opciones"
        )}</select></label>`
    )
    .join("");
  return layout(
    favorites ? "Favoritos" : "Catálogo de operadores",
    path,
    heading(
      "ARCHIVO / CONSULTA",
      favorites ? "Favoritos" : "Catálogo de operadores"
    ) +
      `<form id="filters" action="${path}"><div class="filterbar"><label class="field-search">${icon(
        "search"
      )}<input type="search" placeholder="Nombre del operador" aria-label="Nombre del operador" name="q" value="${esc(
        p.get("q")
      )}"></label><label>Orden<select name="sort">${options(
        [
          ["rarity", "Rareza descendente"],
          ["ascending", "Rareza ascendente"]
        ],
        p.get("sort"),
        "Nombre A–Z"
      )}</select></label><button class="btn secondary" type="submit">Aplicar</button></div><details ${
        Object.keys(labels).some(k => p.get(k)) ? "open" : ""
      }><summary>Filtros del catálogo</summary><div class="filters">${filters}</div></details><input type="hidden" name="vista" value="${
        list ? "lista" : "tarjetas"
      }">${
        favorites
          ? `<input type="hidden" name="ids" value="${esc(p.get("ids"))}">`
          : ""
      }</form><div id="results" aria-live="polite"><div class="resultbar"><span>${
        rows.length
      } operadores</span><div><a class="toggle ${
        !list ? "on" : ""
      }" aria-label="Vista de tarjetas" href="${query(
        "vista",
        "tarjetas"
      )}">${icon("catalog")}</a><a class="toggle ${
        list ? "on" : ""
      }" aria-label="Vista de lista" href="${query("vista", "lista")}">${icon(
        "list"
      )}</a></div></div>${
        rows.length
          ? `<div class="cards ${list ? "list" : ""}">${rows
              .slice((page - 1) * 24, page * 24)
              .map(card)
              .join("")}</div>`
          : empty(
              favorites
                ? "Guarda operadores con el marcador de cada ficha."
                : "Sin coincidencias. Prueba con otro nombre o cambia los filtros."
            )
      }<div class="pager">${
        page > 1
          ? btn(query("page", page - 1), "Anterior", "arrow", "secondary")
          : ""
      }${pages > 1 ? `Página ${page} de ${pages}` : ""}${
        page < pages
          ? btn(query("page", page + 1), "Siguiente", "arrow", "secondary")
          : ""
      }</div></div>`,
    source
  );
}
const listOf = xs =>
  xs?.length
    ? `<ul>${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`
    : "<p>Sin datos disponibles.</p>";
const mat = xs =>
  xs?.length ? xs.map(([id, n]) => id + " × " + n).join(" · ") : "—";
const safeText = s => String(s || "").replace(/<[^>]*>/g, "");
const panel = (title, body) =>
  `<section class="panel"><h3>${title}</h3>${body}</section>`;
export function detail({ data: o, source }, p) {
  const tabs = [
    "Perfil",
    "Estadísticas",
    "Habilidades",
    "Mejoras",
    "Vestuario"
  ];
  const tab = tabs.includes(p.get("tab")) ? p.get("tab") : tabs[0];
  let content = "";
  if (tab === "Perfil")
    content = panel(
      "Expediente",
      `<p>${esc(o.bio || "Biografía no disponible en esta fuente.")}</p><dl>${[
        ["Identificador", o.id],
        ["Facción", o.factions.join(" / ")],
        ["Posición", positions[o.position]],
        ["Etiquetas", o.tags.join(" · ")]
      ]
        .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v || "—")}</dd>`)
        .join("")}</dl>`
    );
  if (tab === "Estadísticas")
    content =
      o.phases
        .map((ph, i) =>
          panel(
            "Élite " + i,
            `<div class="tablewrap"><table><thead><tr><th>Nivel</th>${Object.values(
              statKeys
            )
              .map(k => `<th>${k}</th>`)
              .join("")}</tr></thead><tbody>${ph.frames
              .map(
                f =>
                  `<tr><th>${f.level}</th>${Object.keys(statKeys)
                    .map(k => `<td>${esc(f[k] ?? "—")}</td>`)
                    .join("")}</tr>`
              )
              .join("")}</tbody></table></div><p>Rango de ataque · ${esc(
              ph.rangeId || "—"
            )}</p>`
          )
        )
        .join("") +
      panel(
        "Casillas de alcance",
        listOf((o.range || []).map(g => `Fila ${g.row} · Columna ${g.col}`))
      );
  if (tab === "Habilidades")
    content =
      panel(
        "Habilidades",
        o.skillNotes?.length
          ? o.skillNotes
              .map(
                s =>
                  `<h4>${esc(s.name)}</h4><p>${esc(
                    safeText(s.text)
                  )}</p><small>SP · ${esc(s.sp ?? "—")} / Nivel 1</small>`
              )
              .join("")
          : listOf(o.skills)
      ) +
      panel("Talentos", listOf(o.talents)) +
      panel("Potenciales", listOf(o.potentials));
  if (tab === "Mejoras")
    content =
      panel(
        "Materiales de promoción",
        listOf(
          o.phases
            .slice(1)
            .map((ph, i) => "Élite " + (i + 1) + " · " + mat(ph.materials))
        )
      ) +
      panel(
        "Materiales por nivel de habilidad",
        listOf(o.upgrades.map((a, i) => "Nivel " + (i + 2) + " · " + mat(a)))
      ) +
      panel("Módulos", listOf(o.modules));
  if (tab === "Vestuario")
    content = panel(
      "Skins registradas",
      o.images?.length
        ? `<div class="skin-grid">${o.images
            .map(
              s =>
                `<figure><a href="${asset(s.portraitId)}"><img src="${asset(
                  s.avatarId,
                  "avatars"
                ) || asset(s.portraitId)}" alt="${esc(
                  s.name
                )}" loading="lazy" width="240" height="240"></a><figcaption>${esc(
                  s.name
                )}</figcaption></figure>`
            )
            .join("")}</div>`
        : listOf(o.skins)
    );
  const portrait = asset(defaultSkin(o)?.portraitId);
  return layout(
    o.name,
    "/catalogo",
    `<a class="back" href="/catalogo">← Catálogo</a><div class="detail-head">${
      portrait
        ? `<img src="${portrait}" alt="Ilustración de ${esc(
            o.name
          )}" width="145" height="145">`
        : icon(o.profession, 75)
    }<div>${stars(o.rarity)}<h1>${esc(o.name)}</h1><p>${esc(
      classes[o.profession]
    )} / ${esc(o.branch)}</p></div>${mark(
      o.id
    )}</div><div class="tabs">${tabs
      .map(
        t =>
          `<a href="?tab=${encodeURIComponent(t)}" ${
            t === tab ? 'aria-current="page"' : ""
          }>${t}</a>`
      )
      .join("")}</div>${content}`,
    source
  );
}
export function comparison(index, selected, choices) {
  const opts = index.data
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(o => [o.id, o.name]);
  const rows = selected.map(x => x.data).filter(Boolean);
  const attrs = [
    ["Rareza", o => o.rarity + " ★"],
    ["Clase", o => classes[o.profession]],
    ["Arquetipo", o => o.branch],
    ...Object.entries(statKeys).map(([k, title]) => [
      title,
      o => o.phases[0]?.frames[0]?.[k]
    ]),
    ["Habilidades", o => o.skills.join(" · ")],
    ...Array.from({ length: 2 }, (_, i) => [
      "Promoción E" + (i + 1),
      o => mat(o.phases[i + 1]?.materials)
    ])
  ];
  return layout(
    "Comparador",
    "/comparador",
    heading("ANÁLISIS / OPERADORES", "Comparador") +
      `<p>Selecciona entre dos y cuatro operadores. Las estadísticas corresponden a élite 0, nivel 1.</p><form class="compare-form" action="/comparador">${[
        0,
        1,
        2,
        3
      ]
        .map(
          i =>
            `<label>Operador ${i + 1}<select name="op">${options(
              opts,
              choices[i],
              "Seleccionar operador"
            )}</select></label>`
        )
        .join("")}<button class="btn primary">Comparar ${icon(
        "compare"
      )}</button></form>${
        rows.length >= 2
          ? `<div class="tablewrap"><table><thead><tr><th>Atributo</th>${rows
              .map(o => `<th><a href="${opLink(o.id)}">${esc(o.name)}</a></th>`)
              .join("")}</tr></thead><tbody>${attrs
              .map(
                ([k, fn]) =>
                  `<tr><th>${k}</th>${rows
                    .map(o => `<td>${esc(fn(o) ?? "—")}</td>`)
                    .join("")}</tr>`
              )
              .join("")}</tbody></table></div>`
          : empty(
              "Elige al menos dos operadores diferentes para ver su comparación."
            )
      }`,
    selected.find(x => x.source !== "live")?.source || index.source
  );
}
