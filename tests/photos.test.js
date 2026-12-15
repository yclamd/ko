import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { places, routes } from "../src/data.js";

test("every clickable place and transport route has a local real photograph and a source credit", async () => {
  for (const item of [...places, ...routes]) {
    assert.ok(
      item.image?.startsWith("photos/"),
      `Missing photograph: ${item.id}`,
    );
    assert.ok(item.imageAlt, `Missing alt text: ${item.id}`);
    assert.ok(item.imageCredit?.author, `Missing photographer: ${item.id}`);
    assert.ok(
      item.imageCredit?.license,
      `Missing license information: ${item.id}`,
    );
    assert.equal(new URL(item.imageCredit.source).protocol, "https:");
    const file = await readFile(
      new URL(`../public/images/${item.image}`, import.meta.url),
    );
    assert.equal(file[0], 0xff, item.id);
    assert.equal(file[1], 0xd8, item.id);
    assert.ok(file.length > 10000, `Empty photograph: ${item.id}`);
  }
});
