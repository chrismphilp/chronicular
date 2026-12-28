import assert from "node:assert/strict";
import test from "node:test";
import { position, targetAt } from "../src/drag/targets.ts";

const rail = {
  top: 100,
  bottom: 200,
  left: 20,
  right: 320,
  centres: [70, 170, 270],
};

test("the entire insertion interval selects its nearest plus", () => {
  assert.equal(targetAt({ x: 21, y: 140 }, rail), 0);
  assert.equal(targetAt({ x: 118, y: 180 }, rail), 0);
  assert.equal(targetAt({ x: 121, y: 180 }, rail), 1);
  assert.equal(targetAt({ x: 318, y: 140 }, rail), 2);
});

test("release outside the timeline cancels the guess", () => {
  assert.equal(targetAt({ x: 0, y: 160 }, rail), null);
  assert.equal(targetAt({ x: 72, y: 205 }, rail), null);
  assert.equal(targetAt({ x: 321, y: 190 }, rail), null);
  assert.equal(targetAt({ x: 220, y: 90 }, rail), null);
});

test("all seven steps are centred and ordered, with room on both ends", () => {
  assert.equal(position(0, 1), 50);

  for (let gaps = 2; gaps <= 7; gaps++) {
    assert.ok(position(0, gaps) > 0);
    assert.ok(position(gaps - 1, gaps) < 100);

    for (let i = 0; i < gaps - 1; i++) {
      assert.ok(position(i, gaps) < position(i + 0.5, gaps));
      assert.ok(position(i + 0.5, gaps) < position(i + 1, gaps));
    }
  }
});
