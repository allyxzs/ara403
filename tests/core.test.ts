import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisarArquivos,
  contarLinhas,
  contarRamos,
  ehArquivoDeTeste,
  ehCodigo,
  formatarNumero,
  formatarPercentual,
  nivelDe,
  pontuarRisco,
  relatorioTexto,
  taloDe,
} from "../src/core.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { scanExemplo } from "../src/server.ts";

test("convenções de nome de teste são reconhecidas", () => {
  assert.equal(ehArquivoDeTeste("src/precos.test.ts"), true);
  assert.equal(ehArquivoDeTeste("src/cache.spec.js"), true);
  assert.equal(ehArquivoDeTeste("tests/test_frete.py"), true);
  assert.equal(ehArquivoDeTeste("estoque_test.go"), true);
  assert.equal(ehArquivoDeTeste("src/PrecosTest.java"), true);
  assert.equal(ehArquivoDeTeste("src/PrecosTests.cs"), true);
  assert.equal(ehArquivoDeTeste("spec/estoque_spec.rb"), true);
  assert.equal(ehArquivoDeTeste("src/__tests__/cache.ts"), true);
  assert.equal(ehArquivoDeTeste("e2e/compra.ts"), true);
  assert.equal(ehArquivoDeTeste("conftest.py"), true);
  assert.equal(ehArquivoDeTeste("src/precos.ts"), false);
  assert.equal(ehArquivoDeTeste("src/contest.ts"), false);
  assert.equal(ehArquivoDeTeste("src/latest.py"), false);
});

test("talo liga teste e módulo", () => {
  assert.equal(taloDe("src/precos.test.ts"), "precos");
  assert.equal(taloDe("tests/test_frete.py"), "frete");
  assert.equal(taloDe("estoque_test.go"), "estoque");
  assert.equal(taloDe("src/PrecosTest.java"), "precos");
  assert.equal(taloDe("src/cache.spec.ts"), "cache");
  assert.equal(taloDe("spec/estoque_spec.rb"), "estoque");
  assert.equal(taloDe("src/precos.ts"), "precos");
});

test("extensões de código e exclusões", () => {
  assert.equal(ehCodigo("a.ts"), true);
  assert.equal(ehCodigo("a.py"), true);
  assert.equal(ehCodigo("a.go"), true);
  assert.equal(ehCodigo("a.rs"), true);
  assert.equal(ehCodigo("a.java"), true);
  assert.equal(ehCodigo("a.md"), false);
  assert.equal(ehCodigo("a.d.ts"), false);
  assert.equal(ehCodigo("a.min.js"), false);
  assert.equal(ehCodigo("modelo_pb2.py"), false);
});

test("contagem de linhas ignora vazias e comentários no código", () => {
  assert.deepEqual(contarLinhas(""), { linhas: 0, linhasCodigo: 0 });
  assert.deepEqual(contarLinhas("a\nb\n"), { linhas: 2, linhasCodigo: 2 });
  assert.deepEqual(contarLinhas("// nota\n\na\n# outra\nb"), { linhas: 5, linhasCodigo: 2 });
});

test("ramos contam desvios, não comentários nem textos", () => {
  assert.equal(contarRamos("if (a && b) { for (;;) {} }"), 3);
  assert.equal(contarRamos("// if for while\nconst x = 'if while';"), 0);
  assert.equal(contarRamos("const y = a ? b : c;"), 1);
  assert.equal(contarRamos("const z = a?.b ?? c;"), 0);
  assert.equal(contarRamos("if a and b or c:\n    pass"), 3);
});

test("fórmula de risco e níveis", () => {
  assert.equal(pontuarRisco(87, 23, false), 179);
  assert.equal(pontuarRisco(38, 17, false), 106);
  assert.equal(pontuarRisco(100, 10, true), 12);
  assert.equal(nivelDe(200), "critico");
  assert.equal(nivelDe(199), "alto");
  assert.equal(nivelDe(100), "alto");
  assert.equal(nivelDe(99), "medio");
  assert.equal(nivelDe(40), "medio");
  assert.equal(nivelDe(39), "baixo");
});

test("formatação pt-BR", () => {
  assert.equal(formatarNumero(1234567), "1.234.567");
  assert.equal(formatarNumero(310), "310");
  assert.equal(formatarPercentual(50), "50,0%");
  assert.equal(formatarPercentual(29.6), "29,6%");
});

test("pareamento, órfãos e resumo em arquivos virtuais", () => {
  const r = analisarArquivos("virtual", [
    { caminho: "src/a.ts", conteudo: "if (x) {}\n".repeat(10) },
    { caminho: "src/a.test.ts", conteudo: "teste\n" },
    { caminho: "src/b.py", conteudo: "x = 1\n".repeat(5) },
    { caminho: "tests/test_c.py", conteudo: "teste\n" },
    { caminho: "README.md", conteudo: "# oi\n" },
  ]);
  assert.equal(r.resumo.modulos, 2);
  assert.equal(r.resumo.testes, 2);
  assert.equal(r.resumo.cobertos, 1);
  assert.equal(r.resumo.descobertos, 1);
  assert.equal(r.resumo.orfaos, 1);
  assert.equal(r.resumo.coberturaEstrutural, 50);
  assert.equal(r.orfaos[0].caminho, "tests/test_c.py");
  assert.equal(r.orfaos[0].alvo, null);
  const a = r.modulos.find((m) => m.caminho === "src/a.ts");
  assert.equal(a?.testado, true);
  assert.deepEqual(a?.testes, ["src/a.test.ts"]);
  assert.equal(r.maioresRiscos[0].caminho, "src/b.py");
  assert.equal(r.canteiros.length, 1);
  assert.equal(r.canteiros[0].diretorio, "src");
  assert.equal(r.porExtensao.length, 2);
});

test("teste prefere o módulo de mesmo talo mais próximo", () => {
  const r = analisarArquivos("virtual", [
    { caminho: "loja/precos.ts", conteudo: "x\n" },
    { caminho: "feira/precos.ts", conteudo: "x\n" },
    { caminho: "feira/precos.test.ts", conteudo: "x\n" },
  ]);
  const feira = r.modulos.find((m) => m.caminho === "feira/precos.ts");
  const loja = r.modulos.find((m) => m.caminho === "loja/precos.ts");
  assert.equal(feira?.testado, true);
  assert.equal(loja?.testado, false);
  assert.equal(r.testes[0].alvo, "feira/precos.ts");
});

test("pasta vazia não quebra e cobertura é 100%", () => {
  const r = analisarArquivos("vazia", []);
  assert.equal(r.resumo.modulos, 0);
  assert.equal(r.resumo.coberturaEstrutural, 100);
  assert.equal(r.maioresRiscos.length, 0);
  assert.match(relatorioTexto(r), /a estufa está fechada/);
});

test("exemplo embutido: âncoras da demo determinística", () => {
  const r = scanExemplo();
  assert.equal(r.resumo.modulos, 6);
  assert.equal(r.resumo.testes, 4);
  assert.equal(r.resumo.cobertos, 3);
  assert.equal(r.resumo.descobertos, 3);
  assert.equal(r.resumo.orfaos, 1);
  assert.equal(r.resumo.coberturaEstrutural, 50);
  assert.equal(r.resumo.coberturaLinhas, 29.6);
  assert.equal(r.resumo.linhas, 189);
  assert.equal(r.resumo.linhasDescobertas, 133);
  assert.equal(r.resumo.ramosDescobertos, 41);
  assert.equal(r.resumo.riscoTotal, 306);
  assert.equal(r.resumo.riscoDescoberto, 297);
  assert.equal(r.maioresRiscos[0].caminho, "src/estoque.ts");
  assert.equal(r.maioresRiscos[0].risco, 179);
  assert.equal(r.maioresRiscos[0].nivel, "alto");
  assert.equal(r.maioresRiscos[1].caminho, "src/relatorio.go");
  assert.equal(r.maioresRiscos[1].risco, 106);
  assert.equal(r.maioresRiscos[2].caminho, "src/util.ts");
  assert.equal(r.maioresRiscos[2].risco, 12);
  assert.equal(r.orfaos[0].caminho, "tests/pagamento.test.ts");
  const texto = relatorioTexto(r);
  assert.match(texto, /Cobertura estrutural: 50,0% dos módulos · 29,6% das linhas/);
  assert.match(texto, /src\/estoque\.ts — 87 linhas, 23 ramos, risco 179 \(alto\)/);
  assert.equal(relatorioTexto(scanExemplo()), texto);
});

test("gráfico SVG é determinístico e traz os números do exemplo", () => {
  const svg = gerarGrafico(scanExemplo());
  assert.equal(svg, gerarGrafico(scanExemplo()));
  assert.match(svg, /^<svg /);
  assert.match(svg, /ARA 403 — Cobertura Viva/);
  assert.match(svg, /src\/estoque\.ts/);
  assert.match(svg, /risco 179/);
  assert.match(svg, /133 a céu aberto/);
  assert.ok(svg.endsWith("</svg>\n"));
});
