import http from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { repository } from "./api.js";
import { home, catalog, detail, comparison } from "./pages.js";
import { layout } from "./components.js";

const files = {
  "/style.css": "text/css",
  "/app.js": "text/javascript",
  "/icon.svg": "image/svg+xml",
  "/robots.txt": "text/plain"
};
const failure = (title, msg) =>
  layout(
    title,
    "",
    `<div class="page-heading"><h1>${title}</h1><p>${msg}</p><a class="btn primary" href="/catalogo">Volver al catálogo</a></div>`
  );
export function createApp(repo = repository()) {
  return http.createServer(async (req, res) => {
    const send = (status, type, body, cache = "no-cache") => {
      res.writeHead(status, {
        "content-type": type + "; charset=utf-8",
        "cache-control": cache,
        "x-content-type-options": "nosniff",
        "referrer-policy": "no-referrer",
        "content-security-policy":
          "default-src 'self'; img-src 'self' https://raw.githubusercontent.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
      });
      res.end(req.method === "HEAD" ? undefined : body);
    };
    try {
      if (!["GET", "HEAD"].includes(req.method))
        return send(405, "text/plain", "Método no permitido");
      const u = new URL(req.url, "http://localhost"),
        path = u.pathname,
        p = u.searchParams;
      if (Object.hasOwn(files, path))
        return send(
          200,
          files[path],
          await readFile(new URL("../public" + path, import.meta.url)),
          "public, max-age=300"
        );
      if (path === "/healthz")
        return send(200, "application/json", '{"status":"ok"}');
      let html;
      if (path === "/") html = home(await repo.catalog());
      else if (["/catalogo", "/favoritos"].includes(path))
        html = catalog(await repo.catalog(), p, path === "/favoritos");
      else if (path === "/comparador") {
        const index = await repo.catalog(),
          valid = new Set(index.data.map(o => o.id));
        const choices = [
          ...new Set(p.getAll("op").filter(id => valid.has(id)))
        ].slice(0, 4);
        html = comparison(
          index,
          await Promise.all(choices.map(id => repo.operator(id))),
          choices
        );
      } else if (/^\/operadores\/char_[\w]+$/.test(path)) {
        const id = path.split("/").pop(),
          entry = await repo.operator(id);
        if (!entry.data) {
          const found = (await repo.catalog()).data.some(op => op.id === id);
          return send(
            found ? 503 : 404,
            "text/html",
            failure(
              found
                ? "Ficha temporalmente indisponible"
                : "Operador desconocido",
              found
                ? "Vuelve a intentarlo en un minuto."
                : "El identificador no figura en el archivo."
            )
          );
        }
        html = detail(entry, p);
      } else
        return send(
          404,
          "text/html",
          failure(
            "Página desconocida",
            "Revisa la dirección o busca un operador."
          )
        );
      send(200, "text/html", html);
    } catch (err) {
      console.error("Error de solicitud:", err.name);
      send(
        500,
        "text/html",
        failure("Error del archivo", "Vuelve a intentarlo.")
      );
    }
  });
}
export function startServer() {
  const app = createApp();
  app.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "0.0.0.0",
    () => console.log("Terra Index · puerto", app.address().port)
  );
  process.on("SIGTERM", () => app.close());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  startServer();
