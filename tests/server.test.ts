import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor, PASTA_EXEMPLO } from "../src/server.ts";
import { textoAjuda } from "../src/cli.ts";
import { paginaHtml } from "../src/html.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});

after(async () => {
  servidor.closeAllConnections();
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("GET / entrega a estufa", async () => {
  const resp = await fetch(base + "/");
  assert.equal(resp.status, 200);
  assert.match(resp.headers.get("content-type") ?? "", /text\/html/);
  const corpo = await resp.text();
  assert.match(corpo, /ARA 403/);
  assert.match(corpo, /O que não tem teste, fica a céu aberto/);
  assert.match(corpo, /canteiros/);
});

test("GET /api/health e /api/demo", async () => {
  const health = await fetch(base + "/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, servico: "ara403", porta: 4030 });

  const demo = await fetch(base + "/api/demo");
  assert.equal(demo.status, 200);
  const corpo = await demo.json();
  assert.equal(corpo.resumo.modulos, 6);
  assert.equal(corpo.resumo.cobertos, 3);
  assert.equal(corpo.resumo.orfaos, 1);
  assert.equal(corpo.resumo.riscoTotal, 306);
  assert.equal(corpo.maioresRiscos[0].caminho, "src/estoque.ts");
});

test("GET /api/scan com pasta válida e inválida", async () => {
  const ok = await fetch(base + "/api/scan?path=" + encodeURIComponent(PASTA_EXEMPLO));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).resumo.modulos, 6);

  const semPath = await fetch(base + "/api/scan");
  assert.equal(semPath.status, 400);
  assert.match((await semPath.json()).erro, /path/);

  const inexistente = await fetch(base + "/api/scan?path=/nao/existe/ara403");
  assert.equal(inexistente.status, 400);

  const arquivo = await fetch(
    base + "/api/scan?path=" + encodeURIComponent(PASTA_EXEMPLO + "/src/util.ts"),
  );
  assert.equal(arquivo.status, 400);
});

test("404 para rota desconhecida e 405 para método errado", async () => {
  const naoAchou = await fetch(base + "/api/nada");
  assert.equal(naoAchou.status, 404);
  assert.match((await naoAchou.json()).erro, /não encontrada/);

  const post = await fetch(base + "/api/demo", { method: "POST" });
  assert.equal(post.status, 405);
  assert.match(post.headers.get("allow") ?? "", /GET/);
});

test("ajuda da CLI e página sem recursos externos", () => {
  const ajuda = textoAjuda();
  assert.match(ajuda, /ara403 demo/);
  assert.match(ajuda, /ara403 scan <pasta>/);
  assert.match(ajuda, /127\.0\.0\.1:4030/);
  const html = paginaHtml();
  assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
  assert.doesNotMatch(html, /<link/);
  assert.match(html, /\/api\/demo/);
  assert.match(html, /\/api\/scan\?path=/);
});
