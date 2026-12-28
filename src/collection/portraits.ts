import { standingPath } from "../art/sprites.ts";
import type { Figure } from "../game/figures.ts";

export type Portrait = {
  id: string;
  name: string;
  standing: string;
  search: string;
  date: string;
  starred: boolean;
};

// The grid only needs a label and a standing pose. Most poses use the ID.
export type Label = [id: string, name: string, standing?: string];

enum LabelLength {
  Standard = 2,
  CustomSprite = 3,
}

export function portraitLabel({ id, name, sprites }: Figure): Label {
  if (sprites.standing === standingPath(id)) {
    return [id, name];
  }

  return [id, name, sprites.standing];
}

export function validLabel(value: unknown): value is Label {
  if (!Array.isArray(value) || value.length < LabelLength.Standard || value.length > LabelLength.CustomSprite) {
    return false;
  }

  const [id, name, path] = value;

  return (
    typeof id === "string" &&
    Boolean(id) &&
    typeof name === "string" &&
    Boolean(name) &&
    (path === undefined || (typeof path === "string" && path.startsWith("/art/figures/")))
  );
}

export function searchText(name: string) {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’']/g, "").trim();
}
