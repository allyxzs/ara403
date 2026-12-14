// Servidor local do ARA 403 — só 127.0.0.1, só GET, JSON com
// 200/400/404/405. Nenhuma requisição sai da máquina e nenhum
// código analisado é executado.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scanPasta } from "./core.ts";
import type { ResultadoScan } from "./core.ts";
import { paginaHtml } from "./html.ts";

export const PORTA_PADRAO = 4030;
export const HOST_PADRAO = "127.0.0.1";

const RAIZ_PROJETO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const PASTA_EXEMPLO = join(RAIZ_PROJETO, "examples", "jardim");

export function scanExemplo(): ResultadoScan {
  return scanPasta(PASTA_EXEMPLO, "examples/jardim (exemplo embutido)");
}

function responderJson(res: ServerResponse, status: number, corpo: unknown, head: boolean): void {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(texto),
    "Cache-Control": "no-store",
  });
  res.end(head ? undefined : texto);
}

function responderTexto(
  res: ServerResponse,
  status: number,
  corpo: string,
  tipo: string,
  head: boolean,
): void {
  res.writeHead(status, {
    "Content-Type": tipo,
    "Content-Length": Buffer.byteLength(corpo),
    "Cache-Control": "no-store",
  });
  res.end(head ? undefined : corpo);
}

export function criarServidor(): Server {
  return createServer((req: IncomingMessage, res: ServerResponse) => {
    const metodo = req.method ?? "GET";
    const head = metodo === "HEAD";
    if (metodo !== "GET" && !head) {
      res.setHeader("Allow", "GET, HEAD");
      responderJson(res, 405, { erro: "Método não permitido. Use GET." }, false);
      return;
    }
    let url: URL;
    try {
      url = new URL(req.url ?? "/", "http://127.0.0.1");
    } catch {
      responderJson(res, 400, { erro: "URL inválida." }, head);
      return;
    }
    const rota = url.pathname;

    if (rota === "/" || rota === "/index.html") {
      responderTexto(res, 200, paginaHtml(), "text/html; charset=utf-8", head);
      return;
    }
    if (rota === "/api/health") {
      responderJson(res, 200, { ok: true, servico: "ara403", porta: PORTA_PADRAO }, head);
      return;
    }
    if (rota === "/api/demo") {
      responderJson(res, 200, scanExemplo(), head);
      return;
    }
    if (rota === "/api/scan") {
      const pasta = url.searchParams.get("path");
      if (!pasta || pasta.trim() === "") {
        responderJson(res, 400, { erro: "Informe ?path=<pasta> para analisar." }, head);
        return;
      }
      const absoluta = resolve(pasta);
      if (!existsSync(absoluta)) {
        responderJson(res, 400, { erro: `Pasta não encontrada: ${pasta}` }, head);
        return;
      }
      let ehPasta = false;
      try {
        ehPasta = statSync(absoluta).isDirectory();
      } catch {
        ehPasta = false;
      }
      if (!ehPasta) {
        responderJson(res, 400, { erro: `Não é uma pasta: ${pasta}` }, head);
        return;
      }
      responderJson(res, 200, scanPasta(absoluta), head);
      return;
    }
    if (rota === "/assets/logo.svg" || rota === "/assets/grafico.svg") {
      const arquivo = join(RAIZ_PROJETO, rota);
      if (!existsSync(arquivo)) {
        responderJson(res, 404, { erro: "Arquivo não encontrado." }, head);
        return;
      }
      responderTexto(res, 200, readFileSync(arquivo, "utf8"), "image/svg+xml; charset=utf-8", head);
      return;
    }
    responderJson(res, 404, { erro: `Rota não encontrada: ${rota}` }, head);
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, HOST_PADRAO, () => {
    console.log(`ARA 403 — Cobertura Viva em http://${HOST_PADRAO}:${porta}/ (só nesta máquina)`);
    console.log("Ctrl+C para encerrar.");
  });
  return servidor;
}
