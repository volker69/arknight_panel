import { readFileSync } from "node:fs";

const read = name =>
  JSON.parse(
    readFileSync(new URL("../data/" + name + ".json", import.meta.url))
  );
const backup = new Map(read("operators").map(op => [op.id, op]));
for (const [id, skinId, name, portraitId, avatarId] of read("images")) {
  const op = backup.get(id);
  if (op) (op.images ??= []).push({ skinId, name, portraitId, avatarId });
}
const materials = read("materials");
const fields = [
  "skins.skinId",
  "skins.avatarId",
  "skins.portraitId",
  "data.name",
  "data.profession",
  "data.subProfessionId",
  "data.rarity",
  "data.position",
  "data.tagList",
  "data.nationId",
  "data.groupId",
  "data.teamId",
  "archetype"
];
const materialList = xs =>
  (xs || []).map(m => [materials[m.id] || m.id, m.count]);
const unique = xs => [...new Set(xs.filter(Boolean))];
export const statKeys = {
  maxHp: "Salud",
  atk: "Ataque",
  def: "Defensa",
  magicResistance: "Resistencia",
  cost: "Costo de despliegue",
  blockCnt: "Bloqueo",
  baseAttackTime: "Intervalo de ataque (s)",
  respawnTime: "Redespliegue (s)"
};

export function decode(row, detail = false) {
  const v = row?.value,
    d = v?.data;
  if (
    !/^char_[\w]+$/.test(row?.canon) ||
    typeof d?.name !== "string" ||
    !/^TIER_[1-6]$/.test(d.rarity) ||
    typeof d.profession !== "string"
  )
    throw Error("Contrato de operador incompatible");
  const images = (v.skins || [])
    .filter(Boolean)
    .map(s => ({
      skinId: s.skinId,
      name: s.displaySkin?.skinName || s.skinId,
      portraitId: s.portraitId,
      avatarId: s.avatarId
    }));
  const summary = {
    images,
    id: row.canon,
    name: d.name,
    rarity: Number(d.rarity.slice(-1)),
    profession: d.profession,
    branch: v.archetype || d.subProfessionId,
    factions: unique([d.nationId, d.groupId, d.teamId]),
    position: d.position,
    tags: d.tagList || []
  };
  if (!detail) return summary;
  if (!Array.isArray(d.phases) || !d.phases.length)
    throw Error("Fases ausentes");
  return {
    ...summary,
    bio: [d.itemUsage, d.itemDesc].filter(Boolean).join(" "),
    phases: d.phases.map(p => ({
      rangeId: p.rangeId,
      frames: p.attributesKeyFrames.map(f => ({
        level: f.level,
        ...Object.fromEntries(Object.keys(statKeys).map(k => [k, f.data[k]]))
      })),
      materials: materialList(p.evolveCost)
    })),
    range: v.range?.grids || [],
    skills: unique((v.skills || []).map(s => s?.excel?.levels?.[0]?.name)),
    skillNotes: (v.skills || [])
      .map(s => s?.excel?.levels?.[0])
      .filter(Boolean)
      .map(l => ({ name: l.name, text: l.description, sp: l.spData?.spCost })),
    talents: unique(
      (d.talents || []).flatMap(t => (t.candidates || []).map(c => c.name))
    ),
    potentials: (d.potentialRanks || []).map(p => p.description),
    modules: unique((v.modules || []).map(m => m?.info?.uniEquipName)),
    skins: unique(
      (v.skins || []).map(s => s?.displaySkin?.skinName || s?.skinId)
    ),
    upgrades: (d.allSkillLvlup || []).map(x => materialList(x.lvlUpCost))
  };
}
const summary = op =>
  Object.fromEntries(
    [
      "id",
      "name",
      "rarity",
      "profession",
      "branch",
      "factions",
      "position",
      "tags",
      "images"
    ].map(k => [k, op[k]])
  );
export function repository({
  base = process.env.HELLA_API_URL || "https://awedtan.ca/api/",
  request = fetch,
  ttl = 3600000,
  timeout = 4000
} = {}) {
  const cache = new Map(),
    pending = new Map();
  let retryAt = 0;
  async function load(key, path, parse, fallback) {
    const old = cache.get(key);
    if (old?.until > Date.now()) return old.result;
    const reserve = () =>
      old
        ? { ...old.result, source: "cache" }
        : { data: fallback(), source: "snapshot" };
    if (retryAt > Date.now()) return reserve();
    if (pending.has(key)) return pending.get(key);
    const task = (async () => {
      try {
        const res = await request(new URL(path, base.replace(/\/?$/, "/")), {
          signal: AbortSignal.timeout(timeout),
          headers: { accept: "application/json" }
        });
        if (!res.ok) throw Error("HTTP " + res.status);
        const result = { data: parse(await res.json()), source: "live" };
        if (cache.size >= 512 && !old) cache.delete(cache.keys().next().value);
        cache.set(key, { result, until: Date.now() + ttl });
        return result;
      } catch {
        retryAt = Date.now() + 60000;
        return reserve();
      }
    })();
    pending.set(key, task);
    try {
      return await task;
    } finally {
      pending.delete(key);
    }
  }
  return {
    catalog: () =>
      load(
        "catalog",
        "operator?" +
          new URLSearchParams(fields.map(field => ["include", field])),
        rows => {
          if (!Array.isArray(rows) || !rows.length)
            throw Error("Catálogo inválido");
          return rows.map(r => decode(r));
        },
        () => Array.from(backup.values(), summary)
      ),
    operator: id =>
      load(
        id,
        "operator/" + encodeURIComponent(id),
        r => {
          if (
            r &&
            typeof r === "object" &&
            !Array.isArray(r) &&
            Object.keys(r).length === 0
          )
            return null;
          const op = decode(r, true);
          if (op.id !== id) throw Error("Identificador incompatible");
          return op;
        },
        () => backup.get(id) || null
      )
  };
}
