import { mkdir, cp, mkdtemp, rename, rm, readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
for (const dir of ["src", "public", "scripts", "tests"]) {
  for (const file of await readdir(dir))
    if (file.endsWith(".js"))
      execFileSync(process.execPath, ["--check", join(dir, file)], {
        stdio: "inherit"
      });
}
const temp = await mkdtemp(".terra-build-");
try {
  for (const item of ["src", "public", "data", "package.json"])
    await cp(item, join(temp, item), { recursive: true });
  await mkdir("dist", { recursive: true });
  for (const item of await readdir(temp)) {
    await rm(join("dist", item), { force: true, recursive: true });
    await rename(join(temp, item), join("dist", item));
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
console.log("Producción lista en dist");
