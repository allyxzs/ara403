// Estoque da estufa: entradas, saídas, validade e alertas.
// Módulo antigo, mexido por muita gente, sem nenhum teste.

export type Lote = {
  produto: string;
  quantidade: number;
  validade: string;
  camara: string;
};

export function classificarLote(lote: Lote, hoje: string): string {
  if (lote.quantidade <= 0) return "esgotado";
  if (lote.validade < hoje) return "vencido";
  if (lote.quantidade < 5) return "critico";
  if (lote.quantidade < 20) return "baixo";
  return "ok";
}

export function registrarEntrada(lotes: Lote[], novo: Lote): Lote[] {
  const existente = lotes.find(
    (l) => l.produto === novo.produto && l.validade === novo.validade,
  );
  if (existente) {
    existente.quantidade += novo.quantidade;
    return lotes;
  }
  return [...lotes, novo];
}

export function registrarSaida(lotes: Lote[], produto: string, qtd: number): boolean {
  let restante = qtd;
  const ordenados = [...lotes].sort((a, b) => a.validade.localeCompare(b.validade));
  for (const lote of ordenados) {
    if (lote.produto !== produto || lote.quantidade <= 0) continue;
    const retirada = Math.min(lote.quantidade, restante);
    lote.quantidade -= retirada;
    restante -= retirada;
    if (restante === 0) break;
  }
  return restante === 0;
}

export function alertas(lotes: Lote[], hoje: string): string[] {
  const avisos: string[] = [];
  for (const lote of lotes) {
    const estado = classificarLote(lote, hoje);
    if (estado === "vencido") avisos.push(lote.produto + " vencido em " + lote.validade);
    else if (estado === "critico") avisos.push(lote.produto + " quase acabando");
    else if (estado === "esgotado") avisos.push(lote.produto + " esgotado");
  }
  return avisos;
}

export function totalPorProduto(lotes: Lote[]): Map<string, number> {
  const totais = new Map<string, number>();
  for (const lote of lotes) {
    const atual = totais.get(lote.produto) ?? 0;
    totais.set(lote.produto, atual + lote.quantidade);
  }
  return totais;
}

export function transferir(lote: Lote, destino: string): Lote {
  if (destino === lote.camara) return lote;
  if (destino !== "fria" && destino !== "ambiente" && destino !== "seca") {
    throw new Error("camara desconhecida: " + destino);
  }
  return { ...lote, camara: destino };
}

export function precisaRepor(lote: Lote, minimo: number): boolean {
  return lote.quantidade > 0 && lote.quantidade < minimo;
}

export function resumoInventario(lotes: Lote[], hoje: string): string {
  const totais = totalPorProduto(lotes);
  const linhas: string[] = [];
  for (const [produto, total] of totais) {
    const rotulo = total === 1 ? "unidade" : "unidades";
    linhas.push(produto + ": " + total + " " + rotulo);
  }
  const avisos = alertas(lotes, hoje);
  if (avisos.length > 0) {
    linhas.push("Alertas: " + avisos.join("; "));
  }
  return linhas.join("\n");
}
