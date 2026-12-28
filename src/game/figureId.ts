import legacyIds from "../data/legacy-ids.json" with { type: "json" };

// The original IDs are also the filenames on disk. Only the original cast
// needs aliases. New figures use their permanent ID for both purposes.
const aliases = new Map<string, string>(Object.entries(legacyIds));
const spriteKeys = new Map(Array.from(aliases, ([key, id]) => [id, key]));

export function canonicalId(id: string) {
  return aliases.get(id) ?? id;
}

export function spriteKey(id: string) {
  return spriteKeys.get(id) ?? id;
}

export function validFigureId(id: string) {
  return /^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/.test(id) && canonicalId(id) === id;
}
