import assert from "node:assert/strict";
import test from "node:test";
import { chooseAdGaps } from "../../src/lib/ad-positions";

const everyBlock = (height: number, step: number) => Array.from({ length: Math.floor(height / step) }, (_, i) => ({ y: (i + 1) * step }));

test("a long page gets three ads, spread out, none in the first screen", () => {
  const gaps = everyBlock(9000, 150);
  const ys = chooseAdGaps(gaps, { height: 9000, firstScreen: 550 }).map((i) => gaps[i].y);
  assert.equal(ys.length, 3);
  assert.ok(ys[0] >= 550 && ys[1] - ys[0] >= 600 && ys[2] - ys[1] >= 600 && ys[2] <= 8860);
});

test("the fixed ad on Home counts as one of the three and keeps its distance", () => {
  const gaps = everyBlock(5000, 100);
  const ys = chooseAdGaps(gaps, { height: 5000, firstScreen: 550, fixed: [{ top: 3900, bottom: 4400 }] }).map((i) => gaps[i].y);
  assert.equal(ys.length, 2);
  assert.ok(ys.every((y) => y <= 3300));
});

test("a short page gets fewer ads instead of ads next to each other", () => {
  const gaps = everyBlock(700, 100);
  const ys = chooseAdGaps(gaps, { height: 700, firstScreen: 550 }).map((i) => gaps[i].y);
  assert.ok(ys.length < 3 && ys.every((y, i) => i === 0 || y - ys[i - 1] >= 260));
  assert.deepEqual(chooseAdGaps([], { height: 300, firstScreen: 550 }), []);
});
