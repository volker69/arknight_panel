const base =
  "https://raw.githubusercontent.com/HellaOrg/HellaAssets/main/operator/";
export function asset(id, kind = "arts") {
  if (typeof id !== "string" || !/^[a-zA-Z0-9_#@-]+$/.test(id)) return "";
  return base + kind + "/" + encodeURIComponent(id) + ".png";
}
export const defaultSkin = op =>
  op?.images?.find(s => s.skinId === op.id + "#1") || op?.images?.[0];
