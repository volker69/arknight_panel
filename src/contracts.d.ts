/** Contrato que usa la vista tras normalizar HellaAPI o el respaldo EN. */
export type DataSource = "live" | "cache" | "snapshot";
export interface Skin {
  skinId: string;
  name: string;
  portraitId: string | null;
  avatarId: string | null;
}
export interface OperatorSummary {
  id: string;
  name: string;
  rarity: number;
  profession: string;
  branch: string;
  factions: string[];
  position: string;
  tags: string[];
  images?: Skin[];
}
export type Material = [string, number];
export interface Frame {
  level: number;
  maxHp: number;
  atk: number;
  def: number;
  magicResistance: number;
  cost: number;
  blockCnt: number;
  baseAttackTime: number;
  respawnTime: number;
}
export interface Operator extends OperatorSummary {
  bio: string;
  phases: { rangeId: string; frames: Frame[]; materials: Material[] }[];
  range: { row: number; col: number }[];
  skills: string[];
  skillNotes?: { name: string; text: string | null; sp?: number }[];
  talents: string[];
  potentials: string[];
  modules: string[];
  skins: string[];
  upgrades: Material[][];
}
export interface Result<T> {
  data: T;
  source: DataSource;
}
