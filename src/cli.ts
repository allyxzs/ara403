// CLI do ARA 403 — Cobertura Viva.
// Comandos: demo · scan <pasta> [--json] · serve [--port N] · grafico [saida] · help
// TypeScript apagável rodando direto no Node 24: sem build, sem dependências.

import { existsSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { relatorioTexto, scanPasta } from "./core.ts";
import { gerarGrafico } from "./grafico.ts";
import { PORTA_PADRAO, scanExemplo, servir } from "./server.ts";

const RAIZ_PROJETO = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function textoAjuda(): string {
  return [
    "ARA 403 — Cobertura Viva",
    "O que não tem teste, fica a céu aberto.",
    "",
    "Uso:",
    "  ara403 demo                 mapa do exemplo embutido (determinístico)",
    "  ara403 scan <pasta>         mapa estrutural de testes da pasta",
    "  ara403 scan <pasta> --json  o mesmo mapa em JSON",
    "  ara403 serve [--port N]     estufa web em http://127.0.0.1:4030/",
    "  ara403 grafico [saida.svg]  gera o gráfico SVG do exemplo",
    "  ara403 help                 esta ajuda",
    "",
    "A análise lê nomes e texto dos arquivos: não executa o código",
    "analisado, não usa rede e não sai desta máquina.",
    "",
  ].join("\n");
}

function erroUso(mensagem: string): number {
  console.error(`Erro: ${mensagem}`);
  console.error("");
  console.error(textoAjuda());
  return 2;
}

export function executar(argv: string[]): number {
  const [comando, ...resto] = argv;

  if (comando === undefined || comando === "help" || comando === "--help" || comando === "-h") {
    console.log(textoAjuda());
    return 0;
  }

  if (comando === "demo") {
    if (resto.includes("--json")) {
      console.log(JSON.stringify(scanExemplo(), null, 2));
    } else {
      process.stdout.write(relatorioTexto(scanExemplo()));
    }
    return 0;
  }

  if (comando === "scan") {
    const json = resto.includes("--json");
    const pasta = resto.find((a) => !a.startsWith("--"));
    if (!pasta) return erroUso("scan precisa de uma pasta: ara403 scan <pasta>");
    const absoluta = resolve(pasta);
    if (!existsSync(absoluta)) return erroUso(`pasta não encontrada: ${pasta}`);
    if (!statSync(absoluta).isDirectory()) return erroUso(`não é uma pasta: ${pasta}`);
    const resultado = scanPasta(absoluta);
    if (json) console.log(JSON.stringify(resultado, null, 2));
    else process.stdout.write(relatorioTexto(resultado));
    return 0;
  }

  if (comando === "serve") {
    let porta = PORTA_PADRAO;
    const idx = resto.indexOf("--port");
    if (idx >= 0) {
      const valor = Number(resto[idx + 1]);
      if (!Number.isInteger(valor) || valor < 1 || valor > 65535) {
        return erroUso("--port precisa de um número entre 1 e 65535");
      }
      porta = valor;
    }
    servir(porta);
    return 0;
  }

  if (comando === "grafico") {
    const saida = resto.find((a) => !a.startsWith("--"));
    const destino = saida ? resolve(saida) : join(RAIZ_PROJETO, "assets", "grafico.svg");
    writeFileSync(destino, gerarGrafico(scanExemplo()));
    console.log(`Gráfico gerado: ${destino}`);
    return 0;
  }

  return erroUso(`comando desconhecido: ${comando}`);
}

const executadoDireto =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (executadoDireto) {
  process.exitCode = executar(process.argv.slice(2));
}
