// Cache simples com expiração, usado nas páginas da estufa.
type Entrada = { valor: string; expiraEm: number };

export class Cache {
  private mapa = new Map<string, Entrada>();

  guardar(chave: string, valor: string, ttlMs: number): void {
    this.mapa.set(chave, { valor, expiraEm: Date.now() + ttlMs });
  }

  ler(chave: string): string | null {
    const entrada = this.mapa.get(chave);
    if (!entrada) return null;
    if (entrada.expiraEm < Date.now()) {
      this.mapa.delete(chave);
      return null;
    }
    return entrada.valor;
  }

  limpar(): void {
    this.mapa.clear();
  }
}
