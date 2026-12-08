import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "../src/server.js";
import { repository } from "../src/api.js";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const app = createApp(
  repository({
    request: async () => {
      throw Error("Modo de respaldo para E2E");
    }
  })
);
let browser;
try {
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  const root = "http://127.0.0.1:" + app.address().port;
  browser = await chromium.launch(
    process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {}
  );
  const page = await browser.newPage();
  await page.route("https://raw.githubusercontent.com/**", route =>
    route.abort()
  );
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(root);
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      true,
      "desbordamiento a " + width
    );
  }
  await page
    .getByRole("button", { name: "Guardar en favoritos" })
    .first()
    .click();
  await page.getByRole("link", { name: "Favoritos", exact: true }).click();
  await page.waitForURL("**/favoritos?ids=*");
  assert.equal(await page.locator(".card").count(), 1);
  await page.reload();
  assert.equal(
    await page.locator(".mark").getAttribute("aria-pressed"),
    "true"
  );
  await page.goto(root + "/catalogo");
  await page
    .getByRole("searchbox", { name: "Nombre del operador" })
    .fill("Exusiai");
  await page.waitForURL("**/catalogo?*q=Exusiai*");
  await page.getByRole("link", { name: "Vista de lista" }).click();
  assert.ok(await page.locator(".cards.list").count());
  await page.goto(root + "/comparador");
  await page.getByLabel("Operador 1").selectOption("char_103_angel");
  await page.getByLabel("Operador 2").selectOption("char_102_texas");
  await page.getByRole("button", { name: "Comparar" }).click();
  assert.equal(await page.locator("thead th").count(), 3);
  await page.getByRole("link", { name: "Exusiai", exact: true }).click();
  await page.getByRole("link", { name: "Estadísticas" }).click();
  assert.ok(await page.locator("table").count());
  assert.deepEqual(errors, []);
  console.log("E2E completado en 360, 768 y 1440 px");
} finally {
  await browser?.close();
  app.close();
}
