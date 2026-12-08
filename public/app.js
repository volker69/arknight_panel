const key = "terra-index.favoritos.v1";
const saved = () => {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(a)
      ? a.filter(id => typeof id === "string" && /^char_\w+$/.test(id))
      : [];
  } catch {
    return [];
  }
};
function sync() {
  const ids = saved();
  for (const b of document.querySelectorAll("[data-fav]")) {
    const active = ids.includes(b.dataset.fav);
    b.setAttribute("aria-pressed", String(active));
    b.setAttribute(
      "aria-label",
      active ? "Quitar de favoritos" : "Guardar en favoritos"
    );
  }
  if (location.pathname === "/favoritos") {
    const next = ids.join(","),
      u = new URL(location.href);
    if ((u.searchParams.get("ids") || "") !== next) {
      next ? u.searchParams.set("ids", next) : u.searchParams.delete("ids");
      u.searchParams.delete("page");
      location.replace(u);
    }
  }
}
sync();
window.addEventListener("storage", sync);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-fav]");
  if (!b) return;
  const ids = new Set(saved()),
    id = b.dataset.fav;
  ids.has(id) ? ids.delete(id) : ids.add(id);
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
    sync();
  } catch {
    alert("El navegador no permite guardar favoritos en este dispositivo.");
  }
});
document.addEventListener("keydown", e => {
  if (
    e.key === "/" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.target.matches("input,textarea,select,[contenteditable]")
  ) {
    e.preventDefault();
    document.querySelector(".quick input")?.focus();
  }
});
document.addEventListener(
  "error",
  e => {
    if (e.target instanceof HTMLImageElement) e.target.hidden = true;
  },
  true
);
for (const img of document.images)
  if (img.complete && !img.naturalWidth) img.hidden = true;
const form = document.querySelector("#filters");
if (form) {
  let timer, controller;
  async function filter() {
    clearTimeout(timer);
    controller?.abort();
    controller = new AbortController();
    const results = document.querySelector("#results"),
      params = new URLSearchParams(new FormData(form));
    for (const [k, v] of [...params]) if (!v) params.delete(k);
    const url = form.action.split("?")[0] + "?" + params;
    results.setAttribute("aria-busy", "true");
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw Error();
      const doc = new DOMParser().parseFromString(
        await res.text(),
        "text/html"
      );
      results.replaceWith(doc.querySelector("#results"));
      history.replaceState(null, "", url);
      sync();
    } catch (err) {
      if (err.name !== "AbortError") location.assign(url);
    }
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    filter();
  });
  form.addEventListener("change", filter);
  form.querySelector("[name=q]").addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(filter, 220);
  });
}
