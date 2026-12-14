// Gráfico SVG determinístico gerado a partir do scan do exemplo embutido:
// a planta da estufa vista de cima — canteiros irregulares com mudas ou
// terra rachada, regador da cobertura e termômetro de risco.
// Mesmo scan, mesmo arquivo, byte a byte — é o que o CI confere com diff.

import type { ResultadoScan } from "./core.ts";
import { formatarNumero, formatarPercentual, nomeBase } from "./core.ts";

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const VERDE = "#2e6b2a";
const FOLHA = "#4c9a3f";
const FOLHA_CLARA = "#79b657";
const MADEIRA = "#7a4a24";
const TERRA_ESCURA = "#3f2712";
const SECO = "#c49a63";
const SECO_GRAVE = "#a87c48";
const PALHA = "#d9a441";
const FUNDO = "#e6d9b8";
const SOLO = "#4a2f1b";
const CREME = "#fff8e6";
const TINTA = "#2c2114";
const CINZA = "#5f5138";
const FLORES = ["#e77fa2", "#f6c453", "#f2f0e4", "#c39bd3", "#ef8354"];

// Muda vista de cima/lado: caule, duas folhas e flor de cinco pétalas.
function muda(x: number, y: number, flor: string): string {
  const partes = [
    `<path d="M${x} ${y + 12} C ${x - 1} ${y + 5}, ${x + 1} ${y + 1}, ${x} ${y - 4}" stroke="${VERDE}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    `<ellipse cx="${x - 8}" cy="${y + 3}" rx="9" ry="4.4" fill="${FOLHA}" transform="rotate(-34 ${x - 8} ${y + 3})"/>`,
    `<ellipse cx="${x + 8}" cy="${y + 1}" rx="9" ry="4.4" fill="${FOLHA_CLARA}" transform="rotate(30 ${x + 8} ${y + 1})"/>`,
  ];
  for (let p = 0; p < 5; p++) {
    const a = (p * 72 * Math.PI) / 180;
    partes.push(
      `<circle cx="${(x + Math.cos(a) * 6).toFixed(1)}" cy="${(y - 11 + Math.sin(a) * 6).toFixed(1)}" r="5" fill="${flor}"/>`,
    );
  }
  partes.push(`<circle cx="${x}" cy="${y - 11}" r="3.4" fill="#f6c453"/>`);
  return partes.join("");
}

// Rachaduras de terra seca a partir de um ponto, em leque determinístico.
function rachaduras(x: number, y: number, grave: boolean): string {
  const largura = grave ? 3.2 : 2.5;
  const tracos = [
    `M${x} ${y} L${x - 34} ${y - 12} L${x - 52} ${y - 4}`,
    `M${x} ${y} L${x + 30} ${y - 16} L${x + 54} ${y - 10}`,
    `M${x} ${y} L${x - 16} ${y + 20} L${x - 40} ${y + 28}`,
    `M${x} ${y} L${x + 24} ${y + 18} L${x + 48} ${y + 16}`,
    `M${x - 34} ${y - 12} L${x - 44} ${y - 26}`,
    `M${x + 30} ${y - 16} L${x + 38} ${y - 30}`,
  ];
  return tracos
    .map(
      (d) =>
        `<path d="${d}" stroke="#5d3a1a" stroke-width="${largura}" fill="none" stroke-linecap="round" opacity="0.85"/>`,
    )
    .join("");
}

export function gerarGrafico(r: ResultadoScan): string {
  const largura = 960;
  const altura = 540;
  const res = r.resumo;
  const partes: string[] = [];
  partes.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Planta da estufa do exemplo: canteiros com mudas, terra rachada e palha">`,
  );
  partes.push(`<rect width="${largura}" height="${altura}" fill="${FUNDO}"/>`);

  // Placa de madeira com o título
  partes.push(`<rect x="40" y="26" width="560" height="96" rx="10" fill="#6e4423" stroke="${TERRA_ESCURA}" stroke-width="4"/>`);
  for (const y of [58, 90]) {
    partes.push(`<line x1="44" y1="${y}" x2="596" y2="${y}" stroke="#5d3a1a" stroke-width="3"/>`);
  }
  for (const x of [58, 582]) {
    partes.push(`<circle cx="${x}" cy="42" r="5.5" fill="#cfc8b4"/>`);
  }
  partes.push(
    `<text x="72" y="72" font-family="Georgia, serif" font-size="31" font-weight="bold" fill="${CREME}">ARA 403 — Cobertura Viva</text>`,
  );
  partes.push(
    `<text x="72" y="102" font-family="Georgia, serif" font-size="16" font-style="italic" fill="#f3d9a4">O que não tem teste, fica a céu aberto.</text>`,
  );

  // Planta da estufa: solo escuro com caminho de cascalho no meio
  partes.push(`<rect x="40" y="142" width="600" height="318" rx="26" fill="${SOLO}" stroke="#6d8a58" stroke-width="6"/>`);
  partes.push(`<line x1="340" y1="150" x2="340" y2="452" stroke="#e6d9b8" stroke-width="10" opacity="0.45"/>`);

  // Canteiros irregulares: módulos do maior risco ao menor, depois órfãos.
  // Posições e tamanhos variam de propósito — nada de grade uniforme.
  const modulos = [...r.modulos].sort((a, b) => b.risco - a.risco);
  const itens = [
    ...modulos.map((m) => ({
      nome: nomeBase(m.caminho),
      tipo: m.testado ? "coberto" : "descoberto",
      grave: !m.testado && (m.nivel === "alto" || m.nivel === "critico"),
      detalhe: m.testado ? "com teste" : `risco ${formatarNumero(m.risco)}`,
    })),
    ...r.orfaos.map((t) => ({
      nome: nomeBase(t.caminho),
      tipo: "orfao",
      grave: false,
      detalhe: "teste órfão",
    })),
  ];
  // Fileiras irregulares 4 + 3: larguras, alturas e giros diferentes.
  const posicoes = [
    { x: 60, y: 164, w: 162, h: 126, giro: -1.2 },
    { x: 236, y: 158, w: 126, h: 112, giro: 1.1 },
    { x: 376, y: 166, w: 134, h: 122, giro: -0.7 },
    { x: 524, y: 160, w: 96, h: 106, giro: 1.5 },
    { x: 62, y: 310, w: 196, h: 130, giro: 0.9 },
    { x: 272, y: 304, w: 166, h: 136, giro: -1 },
    { x: 452, y: 312, w: 168, h: 126, giro: 1.3 },
  ];
  const visiveis = itens.slice(0, posicoes.length);
  visiveis.forEach((item, i) => {
    const p = posicoes[i % posicoes.length];
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2 + 8;
    const fundo =
      item.tipo === "coberto" ? "#33512a" : item.tipo === "orfao" ? PALHA : item.grave ? SECO_GRAVE : SECO;
    partes.push(`<g transform="rotate(${p.giro} ${cx} ${cy})">`);
    partes.push(
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${Math.round(p.h * 0.42)}" fill="${fundo}" stroke="${MADEIRA}" stroke-width="7"/>`,
    );
    if (item.tipo === "coberto") {
      for (let j = 0; j < 3; j++) {
        const mx = p.x + 36 + j * ((p.w - 72) / 2);
        const my = cy + (j % 2 === 0 ? -6 : 16);
        partes.push(muda(Math.round(mx), Math.round(my), FLORES[(i + j) % FLORES.length]));
      }
    } else if (item.tipo === "orfao") {
      for (let j = 0; j < 5; j++) {
        partes.push(
          `<path d="M${p.x + 22 + j * 26} ${p.y + p.h - 26} l30 -34" stroke="#a87f2c" stroke-width="3.4" stroke-linecap="round" opacity="0.75"/>`,
        );
      }
      partes.push(muda(Math.round(cx), Math.round(cy + 4), FLORES[i % FLORES.length]));
    } else {
      partes.push(rachaduras(Math.round(cx), Math.round(cy), item.grave));
    }
    // Plaquinha espetada com o nome do módulo
    const larguraPlaca = Math.min(p.w - 24, 24 + item.nome.length * 7.6);
    partes.push(
      `<rect x="${p.x + 16}" y="${p.y + 12}" width="${larguraPlaca.toFixed(0)}" height="24" rx="4" fill="#f3dfae" stroke="${MADEIRA}" stroke-width="2" transform="rotate(-2 ${p.x + 16} ${p.y + 12})"/>`,
    );
    partes.push(
      `<text x="${p.x + 26}" y="${p.y + 29}" font-family="Consolas, monospace" font-size="12" font-weight="bold" fill="${TERRA_ESCURA}">${escapar(item.nome)}</text>`,
    );
    partes.push(
      `<rect x="${p.x + 16}" y="${p.y + p.h - 34}" width="${Math.min(p.w - 32, 26 + item.detalhe.length * 6.4).toFixed(0)}" height="22" rx="11" fill="${CREME}" opacity="0.95"/>`,
    );
    partes.push(
      `<text x="${p.x + 28}" y="${p.y + p.h - 19}" font-family="Verdana, sans-serif" font-size="11.5" fill="${TINTA}">${escapar(item.detalhe)}</text>`,
    );
    partes.push("</g>");
  });

  // Lateral: regador da cobertura + termômetro de risco + fila da rega
  const px = 672;
  partes.push(`<rect x="${px}" y="26" width="248" height="434" rx="18" fill="#f7efdb" stroke="${MADEIRA}" stroke-width="3"/>`);
  partes.push(
    `<text x="${px + 20}" y="58" font-family="Georgia, serif" font-size="17" font-weight="bold" fill="#5d3a1a">O regador</text>`,
  );
  const nivelAgua = Math.max(0, Math.min(100, res.coberturaEstrutural));
  const alturaAgua = Math.round((64 * nivelAgua) / 100);
  partes.push(`<defs><clipPath id="corpo-regador"><path d="M${px + 34} 78 h52 l6 66 a7 7 0 0 1 -7 7 h-46 a7 7 0 0 1 -7 -7 Z"/></clipPath></defs>`);
  partes.push(`<path d="M${px + 86} 88 q34 -4 38 20" fill="none" stroke="${VERDE}" stroke-width="8" stroke-linecap="round"/>`);
  partes.push(`<path d="M${px + 34} 98 L${px + 4} 74 l-6 11 L${px + 28} 114 Z" fill="#3e7d3a"/>`);
  partes.push(
    `<path d="M${px + 34} 78 h52 l6 66 a7 7 0 0 1 -7 7 h-46 a7 7 0 0 1 -7 -7 Z" fill="#e9f2dc" stroke="${VERDE}" stroke-width="4"/>`,
  );
  partes.push(
    `<g clip-path="url(#corpo-regador)"><rect x="${px + 26}" y="${151 - alturaAgua}" width="74" height="${alturaAgua}" fill="#5b9bc4"/></g>`,
  );
  partes.push(
    `<text x="${px + 140}" y="112" font-family="Georgia, serif" font-size="30" font-weight="bold" fill="${VERDE}">${formatarPercentual(res.coberturaEstrutural)}</text>`,
  );
  partes.push(
    `<text x="${px + 140}" y="134" font-family="Verdana, sans-serif" font-size="11.5" fill="${CINZA}">${res.cobertos} de ${res.modulos} módulos</text>`,
  );
  partes.push(
    `<text x="${px + 20}" y="178" font-family="Verdana, sans-serif" font-size="12" fill="${CINZA}">Linhas: ${formatarNumero(res.linhasCobertas)} cobertas (${formatarPercentual(res.coberturaLinhas)})</text>`,
  );
  partes.push(
    `<text x="${px + 20}" y="196" font-family="Verdana, sans-serif" font-size="12" fill="${CINZA}">${formatarNumero(res.linhasDescobertas)} a céu aberto</text>`,
  );

  partes.push(
    `<text x="${px + 20}" y="222" font-family="Georgia, serif" font-size="17" font-weight="bold" fill="#5d3a1a">Termômetro de risco</text>`,
  );
  const tuboY = 238;
  const tuboH = 118;
  const nivelTermo = Math.round((tuboH * Math.min(100, res.riscoDescoberto / 5)) / 100);
  partes.push(`<rect x="${px + 26}" y="${tuboY}" width="30" height="${tuboH}" rx="15" fill="#fdfaf0" stroke="#7d7461" stroke-width="3"/>`);
  partes.push(
    `<rect x="${px + 30}" y="${tuboY + tuboH - 4 - nivelTermo}" width="22" height="${nivelTermo}" rx="11" fill="#b33a1e"/>`,
  );
  partes.push(`<circle cx="${px + 41}" cy="${tuboY + tuboH + 12}" r="21" fill="#b33a1e" stroke="#7d7461" stroke-width="3"/>`);
  partes.push(
    `<text x="${px + 66}" y="${tuboY + 14}" font-family="Verdana, sans-serif" font-size="10.5" fill="${CINZA}">500</text>`,
  );
  partes.push(
    `<text x="${px + 66}" y="${tuboY + tuboH}" font-family="Verdana, sans-serif" font-size="10.5" fill="${CINZA}">0</text>`,
  );
  partes.push(
    `<text x="${px + 108}" y="${tuboY + 52}" font-family="Georgia, serif" font-size="32" font-weight="bold" fill="#b33a1e">${formatarNumero(res.riscoDescoberto)}</text>`,
  );
  partes.push(
    `<text x="${px + 108}" y="${tuboY + 76}" font-family="Verdana, sans-serif" font-size="11.5" fill="${CINZA}">risco a céu aberto</text>`,
  );
  partes.push(
    `<text x="${px + 108}" y="${tuboY + 94}" font-family="Verdana, sans-serif" font-size="11.5" fill="${CINZA}">de ${formatarNumero(res.riscoTotal)} no total</text>`,
  );

  partes.push(
    `<text x="${px + 20}" y="402" font-family="Georgia, serif" font-size="15" font-weight="bold" fill="#5d3a1a">Fila da rega</text>`,
  );
  let fy = 422;
  for (const m of r.maioresRiscos.slice(0, 3)) {
    partes.push(
      `<text x="${px + 20}" y="${fy}" font-family="Consolas, monospace" font-size="12" fill="${TINTA}">${escapar(m.caminho)} · risco ${formatarNumero(m.risco)}</text>`,
    );
    fy += 17;
  }

  partes.push(
    `<text x="40" y="502" font-family="Verdana, sans-serif" font-size="12.5" fill="${CINZA}">Exemplo: ${res.modulos} módulos, ${res.testes} testes, ${res.orfaos} órfão · muda = tem teste · terra rachada = sem teste · palha = órfão · risco = linhas + 4 × ramos</text>`,
  );
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
