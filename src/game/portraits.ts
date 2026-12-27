import type { Figure } from "./figures.ts";

// The grid only needs a label and a standing pose. Most poses use the ID.
export type Label = [id: string, name: string, standing?: string];

export function portraitLabel({ id, name, sprites }: Figure): Label {
  if (sprites.standing === standingPath(id)) return [id, name];
  return [id, name, sprites.standing];
}

export function standingPath(id: string) {
  return `/art/figures/${id}-standing.png`;
}

export function validLabel(value: unknown): value is Label {
  if (!Array.isArray(value) || value.length < 2 || value.length > 3) return false;
  const [id, name, path] = value;
  return typeof id === "string" && Boolean(id) && typeof name === "string" && Boolean(name)
    && (path === undefined || (typeof path === "string" && path.startsWith("/art/figures/")));
}

export function searchText(name: string) {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’']/g, "").trim();
}
