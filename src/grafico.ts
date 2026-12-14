// Gráfico SVG determinístico gerado a partir do scan do exemplo embutido.
// Mesmo scan, mesmo arquivo, byte a byte — é o que o CI confere com diff.

import type { ResultadoScan } from "./core.ts";
import { formatarNumero, formatarPercentual } from "./core.ts";

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const VERDE = "#3e7d3a";
const VERDE_CLARO = "#7fae5a";
const TERRA = "#a05a2c";
const TERRA_ESCURA = "#6e3d1c";
const PALHA = "#d9a441";
const FUNDO = "#f6f1e3";
const TINTA = "#2e2a20";
const CINZA = "#6b6350";

export function gerarGrafico(r: ResultadoScan): string {
  const largura = 960;
  const altura = 540;
  const res = r.resumo;
  const partes: string[] = [];
  partes.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Mapa de cobertura estrutural do exemplo">`,
  );
  partes.push(`<rect width="${largura}" height="${altura}" fill="${FUNDO}"/>`);
  // Vidros da estufa no topo
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 110;
    partes.push(
      `<path d="M${x} 92 L${x + 55} 34 L${x + 110} 92" fill="none" stroke="#b9c8a8" stroke-width="3"/>`,
    );
  }
  partes.push(
    `<text x="48" y="128" font-family="Georgia, serif" font-size="30" font-weight="bold" fill="${TINTA}">ARA 403 — Cobertura Viva</text>`,
  );
  partes.push(
    `<text x="48" y="156" font-family="Georgia, serif" font-size="16" font-style="italic" fill="${CINZA}">O que não tem teste, fica a céu aberto. Exemplo embutido: ${res.modulos} módulos, ${res.testes} testes, ${res.orfaos} órfão.</text>`,
  );

  // Barra principal: linhas cobertas × descobertas
  const x0 = 48;
  const larguraBarra = 560;
  const totalLinhas = Math.max(1, res.linhas);
  const larguraCoberta = Math.round((res.linhasCobertas / totalLinhas) * larguraBarra);
  partes.push(
    `<text x="${x0}" y="196" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="${TINTA}">Linhas por cobertura estrutural — ${formatarPercentual(res.coberturaLinhas)} cobertas</text>`,
  );
  partes.push(`<rect x="${x0}" y="208" width="${larguraCoberta}" height="34" rx="4" fill="${VERDE}"/>`);
  partes.push(
    `<rect x="${x0 + larguraCoberta}" y="208" width="${larguraBarra - larguraCoberta}" height="34" rx="4" fill="${TERRA}"/>`,
  );
  partes.push(
    `<text x="${x0 + 10}" y="230" font-family="Verdana, sans-serif" font-size="13" fill="#ffffff">${formatarNumero(res.linhasCobertas)} cobertas</text>`,
  );
  partes.push(
    `<text x="${x0 + larguraCoberta + 10}" y="230" font-family="Verdana, sans-serif" font-size="13" fill="#ffffff">${formatarNumero(res.linhasDescobertas)} a céu aberto</text>`,
  );

  // Canteiros: uma linha por diretório
  partes.push(
    `<text x="${x0}" y="282" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="${TINTA}">Canteiros (diretórios)</text>`,
  );
  let y = 296;
  for (const c of r.canteiros.slice(0, 5)) {
    const frac = c.modulos === 0 ? 1 : c.cobertos / c.modulos;
    const w = Math.round(frac * 300);
    partes.push(
      `<text x="${x0}" y="${y + 15}" font-family="Consolas, monospace" font-size="13" fill="${TINTA}">${escapar(c.diretorio)}/</text>`,
    );
    partes.push(`<rect x="${x0 + 150}" y="${y}" width="300" height="18" rx="3" fill="${TERRA}"/>`);
    if (w > 0) partes.push(`<rect x="${x0 + 150}" y="${y}" width="${w}" height="18" rx="3" fill="${VERDE_CLARO}"/>`);
    partes.push(
      `<text x="${x0 + 462}" y="${y + 15}" font-family="Verdana, sans-serif" font-size="12" fill="${CINZA}">${c.cobertos}/${c.modulos} · risco ${formatarNumero(c.risco)}</text>`,
    );
    y += 30;
  }

  // Painel lateral: maiores riscos
  const px = 648;
  partes.push(`<rect x="${px}" y="182" width="264" height="300" rx="8" fill="#efe6cf" stroke="#d8c9a3"/>`);
  partes.push(
    `<text x="${px + 18}" y="212" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="${TERRA_ESCURA}">Maiores riscos a céu aberto</text>`,
  );
  let py = 240;
  r.maioresRiscos.slice(0, 5).forEach((m, i) => {
    partes.push(
      `<text x="${px + 18}" y="${py}" font-family="Consolas, monospace" font-size="12" fill="${TINTA}">${i + 1}. ${escapar(m.caminho)}</text>`,
    );
    partes.push(
      `<text x="${px + 34}" y="${py + 17}" font-family="Verdana, sans-serif" font-size="11" fill="${CINZA}">${m.linhas} linhas · ${m.ramos} ramos · risco ${formatarNumero(m.risco)}</text>`,
    );
    py += 44;
  });
  if (r.orfaos.length > 0) {
    partes.push(
      `<text x="${px + 18}" y="${py + 6}" font-family="Verdana, sans-serif" font-size="12" font-weight="bold" fill="${PALHA}">Testes órfãos: ${r.orfaos.length}</text>`,
    );
    partes.push(
      `<text x="${px + 18}" y="${py + 25}" font-family="Consolas, monospace" font-size="11" fill="${CINZA}">${escapar(r.orfaos[0].caminho)}</text>`,
    );
  }

  partes.push(
    `<text x="48" y="508" font-family="Verdana, sans-serif" font-size="12" fill="${CINZA}">Risco descoberto = linhas + 4 × ramos · risco coberto = round(0,1 × linhas + 0,2 × ramos) · pareamento por nome, sem executar código</text>`,
  );
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
