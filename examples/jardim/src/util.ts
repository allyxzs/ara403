// Utilidades pequenas de formatação.
export function moeda(valor: number): string {
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

export function plural(n: number, singular: string, pluralForma: string): string {
  return n === 1 ? singular : pluralForma;
}
