// Preços da feira: desconto por faixa e arredondamento.
export function precoFinal(preco: number, quantidade: number): number {
  let desconto = 0;
  if (quantidade >= 50) desconto = 0.2;
  else if (quantidade >= 20) desconto = 0.12;
  else if (quantidade >= 10) desconto = 0.05;
  const bruto = preco * quantidade * (1 - desconto);
  return Math.round(bruto * 100) / 100;
}

export function faixaDePreco(preco: number): string {
  if (preco < 10) return "popular";
  if (preco < 50) return "medio";
  if (preco < 200) return "premium";
  return "luxo";
}
