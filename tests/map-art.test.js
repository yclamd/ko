import test from "node:test";
import assert from "node:assert/strict";
import { days } from "../src/data.js";
import { dayColor, renderMapArt } from "../src/map-art.js";

test("every trip day has its own map color, shown in the day legend", () => {
  const colors = days.map((_, i) => dayColor(i + 1));
  assert.equal(new Set(colors).size, days.length);
  const art = renderMapArt();
  for (const color of colors) assert.ok(art.includes(color), color);
});
