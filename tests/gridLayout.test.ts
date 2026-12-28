import assert from "node:assert/strict";
import test from "node:test";
import {
  anchoredScrollTop,
  gridLayout,
  nextPortrait,
  RowBuffer,
  visibleRows,
} from "../src/collection/gridLayout.ts";

test("the first frame includes only visible rows, then preloads neighbouring portraits", () => {
  const layout = gridLayout(680, 288);
  const viewport = { scrollTop: 144, clientHeight: 288 };

  const visible = visibleRows(viewport, 10_000, layout, RowBuffer.Visible);
  const buffered = visibleRows(viewport, 10_000, layout);

  assert.deepEqual([visible.start, visible.end], [6, 18]);
  assert.deepEqual([buffered.start, buffered.end], [0, 24]);
});

test("a resize keeps the first visible portrait in the top row", () => {
  const desktop = gridLayout(680, 550);
  const phone = gridLayout(330, 400);
  const landscape = gridLayout(620, 200);

  assert.equal(anchoredScrollTop(2 * desktop.pitch + 5, desktop, phone), 4 * phone.pitch);
  assert.equal(anchoredScrollTop(4 * phone.pitch, phone, landscape), 2 * landscape.pitch);
});

test("a smaller result set clamps scroll and includes a partial last row", () => {
  const layout = gridLayout(330, 400);
  const viewport = { scrollTop: 3_000, clientHeight: 400 };
  const rows = visibleRows(viewport, 7, layout);

  assert.deepEqual([rows.start, rows.end, rows.extent], [0, 7, layout.pitch * 3]);
  assert.equal(visibleRows(viewport, 0, layout).end, 0);
});

test("keyboard movement ends at the last unlocked portrait", () => {
  assert.equal(nextPortrait("ArrowDown", 4, 3, 7), 6);
  assert.equal(nextPortrait("ArrowUp", 1, 3, 7), 0);
  assert.equal(nextPortrait("Home", 4, 3, 7), 0);
  assert.equal(nextPortrait("End", 1, 3, 7), 6);
  assert.equal(nextPortrait("Tab", 4, 3, 7), undefined);
});
