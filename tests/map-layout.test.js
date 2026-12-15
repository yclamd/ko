import test from "node:test";
import assert from "node:assert/strict";
import { places, families } from "../src/data.js";
import {
  labelBounds,
  labelsOverlap,
  layoutMapLabels,
} from "../src/map-layout.js";

test("every destination, route caption, city and family has a separate map label", () => {
  const labels = layoutMapLabels(places, families);
  assert.equal(
    labels.filter((label) => label.kind === "place").length,
    places.length,
  );
  for (const kind of ["city", "family", "children", "route"]) {
    assert.equal(labels.filter((label) => label.kind === kind).length, 2);
  }
  for (const label of labels) {
    const bounds = labelBounds(label);
    assert.ok(
      bounds.left >= 0 &&
        bounds.right <= 900 &&
        bounds.top >= 0 &&
        bounds.bottom <= 700,
      label.id,
    );
  }
});

test("all map captions maintain at least eight units of space, including Arashiyama and the shinkansen", () => {
  const labels = layoutMapLabels(places, families);
  for (let i = 0; i < labels.length; i++) {
    for (const other of labels.slice(i + 1)) {
      assert.equal(
        labelsOverlap(labels[i], other, 8),
        false,
        `${labels[i].id} overlaps ${other.id}`,
      );
    }
  }
  assert.equal(
    labelsOverlap(
      labels.find((label) => label.id === "place-arashiyama"),
      labels.find((label) => label.id === "route-kyoto-osaka"),
      8,
    ),
    false,
  );
});
