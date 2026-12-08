export const classes = {
  PIONEER: "Vanguardia",
  WARRIOR: "Guardia",
  TANK: "Defensor",
  SNIPER: "Francotirador",
  CASTER: "Caster",
  MEDIC: "Médico",
  SUPPORT: "Soporte",
  SPECIAL: "Especialista"
};
export const positions = {
  MELEE: "Cuerpo a cuerpo",
  RANGED: "A distancia",
  ALL: "Flexible"
};
export const featured = [
  "char_103_angel",
  "char_172_svrash",
  "char_002_amiya",
  "char_102_texas"
];
export const labels = {
  rarity: "Rareza",
  profession: "Clase",
  branch: "Arquetipo",
  factions: "Facción",
  position: "Posición",
  tags: "Etiqueta"
};
export const fold = s =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function select(rows, p) {
  let out = rows.filter(
    op =>
      fold(op.name).includes(fold(p.get("q"))) &&
      Object.keys(labels).every(
        k =>
          !p.get(k) ||
          []
            .concat(op[k])
            .map(String)
            .includes(p.get(k))
      )
  );
  const order = p.get("sort");
  return out.sort(
    (a, b) =>
      (order === "rarity"
        ? b.rarity - a.rarity
        : order === "ascending"
        ? a.rarity - b.rarity
        : 0) || a.name.localeCompare(b.name, "en")
  );
}
