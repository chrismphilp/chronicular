import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { readCatalogue, registerFigure } from "../scripts/catalogue.ts";
import legacyIds from "../src/data/legacy-ids.json" with { type: "json" };
import { canonicalId, spriteKey, validFigureId } from "../src/game/figureId.ts";
import { figures, type Figure } from "../src/game/figures.ts";

test("catalogue files never declare the same key twice", () => {
  // JSON.parse silently discards all but the last occurrence of a key.
  for (const path of ["src/data/figures.json", "src/data/legacy-ids.json", "docs/sprites/retired.json"]) {
    const [statement] = ts.parseJsonText(path, readFileSync(path, "utf8")).statements;

    assert.ok(ts.isExpressionStatement(statement) && ts.isObjectLiteralExpression(statement.expression));
    const seen = new Set<string>();

    for (const property of statement.expression.properties) {
      assert.ok(ts.isPropertyAssignment(property) && ts.isStringLiteral(property.name));
      const id = property.name.text;

      assert.ok(!seen.has(id), `Duplicate ID "${id}" in ${path}`);
      seen.add(id);
    }
  }
});

test("each original ID resolves to one permanent ID and keeps its file names", () => {
  const ids = Object.values(legacyIds);

  assert.equal(new Set(ids).size, ids.length);

  for (const [original, current] of Object.entries(legacyIds)) {
    assert.ok(validFigureId(current), current);
    assert.equal(canonicalId(original), current);
    assert.equal(canonicalId(current), current);
    assert.equal(spriteKey(current), original);
  }

  assert.ok(!validFigureId("joan"));
  assert.ok(!validFigureId("elizabeth-ii"));
  assert.ok(!validFigureId("../outside"));
});

test("two people can share a first name, and a new ID needs no alias", () => {
  const { people } = readCatalogue();
  const elizabeth = people.get("elizabeth-i-of-england");
  const queen = people.get("elizabeth-ii-of-the-united-kingdom");

  assert.equal(elizabeth?.yearOfBirth, 1533);
  assert.equal(queen?.yearOfBirth, 1926);
  assert.equal(spriteKey("elizabeth-blackwell"), "elizabeth-blackwell");
});

test("a repeated ID can have new clues but cannot identify someone else", () => {
  const people = new Map<string, Figure>();
  const [first, second] = figures;

  registerFigure(people, first);
  registerFigure(people, { ...first, facts: second.facts });
  assert.equal(people.size, 1);
  assert.throws(() => registerFigure(people, { ...second, id: first.id }), /Conflicting figure ID/);
  assert.throws(() => registerFigure(people, { ...first, yearOfBirth: 1800 }), /Conflicting figure ID/);
  assert.equal(people.get(first.id), first);
});
