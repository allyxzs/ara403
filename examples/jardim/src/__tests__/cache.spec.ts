import { test } from "node:test";
import assert from "node:assert/strict";
import { Cache } from "../cache.ts";

test("guarda e le", () => {
  const c = new Cache();
  c.guardar("a", "1", 10000);
  assert.equal(c.ler("a"), "1");
});

test("chave ausente devolve null", () => {
  assert.equal(new Cache().ler("x"), null);
});
