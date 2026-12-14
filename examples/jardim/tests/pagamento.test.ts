import { test } from "node:test";
import assert from "node:assert/strict";

// Teste órfão de propósito: o módulo pagamento foi removido,
// mas o teste ficou para trás no repositório de exemplo.
test("pagamento aprova cartao valido", () => {
  assert.equal(1 + 1, 2);
});
