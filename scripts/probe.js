import assert from "node:assert/strict";
import { repository } from "../src/api.js";
import { asset, defaultSkin } from "../src/images.js";
const api = repository();
const index = await api.catalog();
assert.equal(
  index.source,
  "live",
  "El catálogo de la instancia pública no respondió con el contrato esperado"
);
const op = await api.operator("char_188_helage");
assert.equal(op.source, "live");
assert.equal(op.data.name, "Hellagur");
const url = asset(defaultSkin(op.data)?.portraitId);
assert.ok(url);
const res = await fetch(url, {
  method: "HEAD",
  signal: AbortSignal.timeout(8000)
});
assert.ok(res.ok && res.headers.get("content-type")?.startsWith("image/"));
console.log(
  "Contrato y recurso gráfico OK",
  index.data.length,
  op.data.id,
  url
);
