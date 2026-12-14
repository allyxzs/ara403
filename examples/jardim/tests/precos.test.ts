import { test } from "node:test";
import assert from "node:assert/strict";
import { precoFinal, faixaDePreco } from "../src/precos.ts";

test("sem desconto abaixo de dez unidades", () => {
  assert.equal(precoFinal(10, 5), 50);
});

test("desconto de atacado", () => {
  assert.equal(precoFinal(10, 50), 400);
});

test("faixas de preco", () => {
  assert.equal(faixaDePreco(5), "popular");
  assert.equal(faixaDePreco(500), "luxo");
});
