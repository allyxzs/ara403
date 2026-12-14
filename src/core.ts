// ARA 403 — Cobertura Viva
// Mapa estrutural de testes: módulos × testes correspondentes, sem executar
// o código analisado e sem rede. TypeScript com tipos apagáveis (erasable):
// roda direto no Node 24, que remove os tipos nativamente — sem build,
// sem dist/, sem dependências de runtime.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

export type NivelRisco = "baixo" | "medio" | "alto" | "critico";

export interface Modulo {
  caminho: string;
  diretorio: string;
  extensao: string;
  linhas: number;
  linhasCodigo: number;
  ramos: number;
  testado: boolean;
  testes: string[];
  risco: number;
  nivel: NivelRisco;
}

export interface ArquivoTeste {
  caminho: string;
  diretorio: string;
  extensao: string;
  linhas: number;
  alvo: string | null;
  orfao: boolean;
}

export interface Canteiro {
  diretorio: string;
  modulos: number;
  cobertos: number;
  descobertos: number;
  linhas: number;
  linhasDescobertas: number;
  risco: number;
  cobertura: number;
}

export interface Resumo {
  modulos: number;
  testes: number;
  cobertos: number;
  descobertos: number;
  orfaos: number;
  coberturaEstrutural: number;
  linhas: number;
  linhasCobertas: number;
  linhasDescobertas: number;
  coberturaLinhas: number;
  ramos: number;
  ramosDescobertos: number;
  riscoTotal: number;
  riscoDescoberto: number;
}

export interface ResultadoScan {
  raiz: string;
  modulos: Modulo[];
  testes: ArquivoTeste[];
  orfaos: ArquivoTeste[];
  canteiros: Canteiro[];
  porExtensao: { extensao: string; modulos: number; cobertos: number; linhas: number }[];
  maioresRiscos: Modulo[];
  resumo: Resumo;
}

export interface ArquivoVirtual {
  caminho: string;
  conteudo: string;
}

// Extensões tratadas como código-fonte analisável.
export const EXTENSOES_CODIGO: ReadonlySet<string> = new Set([
  ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts",
  ".py", ".go", ".rs", ".java", ".rb", ".php", ".c", ".h",
  ".cpp", ".cc", ".hpp", ".cs", ".kt", ".kts", ".swift", ".scala",
  ".lua", ".ex", ".exs", ".erl", ".hs", ".ml", ".clj", ".sh",
  ".vue", ".svelte", ".dart", ".groovy", ".pl", ".pm", ".r",
]);

// Pastas que nunca entram no mapa: dependências, build, caches, VCS.
export const PASTAS_IGNORADAS: ReadonlySet<string> = new Set([
  "node_modules", ".git", ".hg", ".svn", "dist", "build", "out",
  "target", "vendor", "__pycache__", ".venv", "venv", "coverage",
  ".next", ".nuxt", ".cache", "tmp", "temp", ".idea", ".vscode",
  "obj", "Pods", "DerivedData", ".terraform",
]);

const SEGMENTOS_TESTE: ReadonlySet<string> = new Set([
  "__tests__", "tests", "test", "spec", "specs", "e2e", "__test__",
  "testing", "testdata", "fixtures",
]);

const TAMANHO_MAXIMO_BYTES = 1024 * 1024;

export function extensaoDe(nome: string): string {
  const base = nome.split("/").pop() ?? nome;
  const ponto = base.lastIndexOf(".");
  if (ponto <= 0) return "";
  return base.slice(ponto).toLowerCase();
}

export function nomeBase(caminho: string): string {
  const partes = caminho.split("/");
  return partes[partes.length - 1] ?? caminho;
}

export function diretorioDe(caminho: string): string {
  const partes = caminho.split("/");
  if (partes.length <= 1) return ".";
  return partes.slice(0, -1).join("/");
}

// Um arquivo é teste quando a pasta ou o nome segue as convenções usuais:
// __tests__/, tests/, spec/, *.test.*, *.spec.*, test_*.py, *_test.go,
// *Test.java, *Tests.cs, *_spec.rb, *-test.js, test-*.js etc.
export function ehArquivoDeTeste(caminho: string): boolean {
  const normalizado = caminho.replace(/\\/g, "/");
  const segmentos = normalizado.split("/").filter((s) => s.length > 0);
  const arquivo = segmentos[segmentos.length - 1] ?? "";
  const pastas = segmentos.slice(0, -1);
  for (const pasta of pastas) {
    if (SEGMENTOS_TESTE.has(pasta.toLowerCase())) return true;
  }
  const minusculo = arquivo.toLowerCase();
  if (/\.(test|spec|tests|specs)\.[^.]+$/.test(minusculo)) return true;
  if (/^(test|spec)[-_]/.test(minusculo)) return true;
  if (/[-_](test|tests|spec|specs)\.[^.]+$/.test(minusculo)) return true;
  // CamelCase: PrecosTest.java, PrecosTests.cs, PrecosSpec.scala, TestPrecos.java
  const semExt = arquivo.slice(0, arquivo.length - extensaoDe(arquivo).length);
  if (/(Test|Tests|Spec|Specs|TestCase)$/.test(semExt)) return true;
  if (/^Test[A-Z]/.test(semExt)) return true;
  if (minusculo === "conftest.py") return true;
  return false;
}

// Reduz o nome do arquivo ao "talo" que liga módulo e teste:
// precos.test.ts -> precos · test_frete.py -> frete · estoque_test.go -> estoque
// PrecosTest.java -> precos · cache.spec.ts -> cache
export function taloDe(caminho: string): string {
  let base = nomeBase(caminho.replace(/\\/g, "/"));
  const ext = extensaoDe(base);
  if (ext) base = base.slice(0, base.length - ext.length);
  base = base.replace(/\.(test|spec|tests|specs)$/i, "");
  base = base.replace(/^(test|spec)[-_]/i, "");
  base = base.replace(/[-_](test|tests|spec|specs)$/i, "");
  base = base.replace(/(Test|Tests|Spec|Specs|TestCase)$/, "");
  base = base.replace(/^Test(?=[A-Z])/, "");
  return base.toLowerCase();
}

export function ehCodigo(caminho: string): boolean {
  const arquivo = nomeBase(caminho).toLowerCase();
  if (arquivo.endsWith(".d.ts")) return false; // declaração de tipos, não módulo
  if (arquivo.endsWith(".min.js") || arquivo.endsWith(".min.css")) return false;
  if (arquivo.endsWith(".pb.go") || arquivo.endsWith("_pb2.py")) return false;
  return EXTENSOES_CODIGO.has(extensaoDe(arquivo));
}

export function contarLinhas(conteudo: string): { linhas: number; linhasCodigo: number } {
  if (conteudo.length === 0) return { linhas: 0, linhasCodigo: 0 };
  const partes = conteudo.split("\n");
  // Um \n final não cria uma linha extra.
  if (partes[partes.length - 1] === "") partes.pop();
  let codigo = 0;
  for (const linha of partes) {
    const t = linha.trim();
    if (t.length === 0) continue;
    if (t.startsWith("//") || t.startsWith("#") || t.startsWith("*") || t.startsWith("/*")) continue;
    codigo += 1;
  }
  return { linhas: partes.length, linhasCodigo: codigo };
}

// Complexidade simples e explicável: conta pontos de decisão no texto.
// Palavras-chave de desvio + operadores lógicos + ternários aproximados.
// Não é complexidade ciclomática de verdade — é um termômetro estrutural.
export function contarRamos(conteudoBruto: string): number {
  // Comentários e textos entre aspas não são desvios: saem antes da conta.
  const conteudo = conteudoBruto
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/gm, " ")
    .replace(/^\s*#.*$/gm, " ")
    .replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""');
  let total = 0;
  const palavras = conteudo.match(
    /\b(if|elif|elsif|for|foreach|while|switch|case|catch|match|when|guard|rescue|unless)\b/g,
  );
  if (palavras) total += palavras.length;
  const logicos = conteudo.match(/&&|\|\||\band\b|\bor\b/g);
  if (logicos) total += logicos.length;
  // Ternário: "?" que não faz parte de ?. ou ?? nem de genérico simples.
  const ternarios = conteudo.match(/(?<![?.])\?(?![.?])/g);
  if (ternarios) total += ternarios.length;
  return total;
}

// Risco estrutural, fórmula aberta:
//   descoberto: linhas + 4 × ramos
//   coberto:    round(0,1 × linhas + 0,2 × ramos)
// Um módulo grande e cheio de desvios sem teste concentra o risco;
// um módulo com teste correspondente sai quase do mapa de calor.
export function pontuarRisco(linhas: number, ramos: number, testado: boolean): number {
  if (testado) return Math.round(linhas * 0.1 + ramos * 0.2);
  return linhas + 4 * ramos;
}

export function nivelDe(risco: number): NivelRisco {
  if (risco >= 200) return "critico";
  if (risco >= 100) return "alto";
  if (risco >= 40) return "medio";
  return "baixo";
}

function distanciaPastas(a: string, b: string): number {
  const pa = a === "." ? [] : a.split("/");
  const pb = b === "." ? [] : b.split("/");
  let comum = 0;
  while (comum < pa.length && comum < pb.length && pa[comum] === pb[comum]) comum += 1;
  return pa.length - comum + (pb.length - comum);
}

function percentual(parte: number, todo: number): number {
  if (todo === 0) return 100;
  return Math.round((parte / todo) * 1000) / 10;
}

// Núcleo puro: recebe arquivos (caminho relativo + conteúdo) e monta o mapa.
// É o que os testes exercitam e o que a varredura de disco alimenta.
export function analisarArquivos(raiz: string, arquivos: ArquivoVirtual[]): ResultadoScan {
  const ordenados = [...arquivos].sort((a, b) => a.caminho.localeCompare(b.caminho));
  const modulosBrutos: Omit<Modulo, "testado" | "testes" | "risco" | "nivel">[] = [];
  const testesBrutos: { caminho: string; diretorio: string; extensao: string; linhas: number }[] = [];

  for (const arq of ordenados) {
    const caminho = arq.caminho.replace(/\\/g, "/");
    if (!ehCodigo(caminho)) continue;
    const { linhas, linhasCodigo } = contarLinhas(arq.conteudo);
    if (ehArquivoDeTeste(caminho)) {
      testesBrutos.push({
        caminho,
        diretorio: diretorioDe(caminho),
        extensao: extensaoDe(caminho),
        linhas,
      });
    } else {
      modulosBrutos.push({
        caminho,
        diretorio: diretorioDe(caminho),
        extensao: extensaoDe(caminho),
        linhas,
        linhasCodigo,
        ramos: contarRamos(arq.conteudo),
      });
    }
  }

  // Pareamento por talo: o teste procura o módulo de mesmo talo mais
  // próximo na árvore (mesma pasta ganha de pasta distante).
  const porTalo = new Map<string, number[]>();
  modulosBrutos.forEach((m, i) => {
    const talo = taloDe(m.caminho);
    const lista = porTalo.get(talo) ?? [];
    lista.push(i);
    porTalo.set(talo, lista);
  });

  const testesPorModulo = new Map<number, string[]>();
  const testes: ArquivoTeste[] = testesBrutos.map((t) => {
    const candidatos = porTalo.get(taloDe(t.caminho)) ?? [];
    let melhor: number | null = null;
    let melhorDistancia = Infinity;
    for (const idx of candidatos) {
      const d = distanciaPastas(t.diretorio, modulosBrutos[idx].diretorio);
      if (d < melhorDistancia) {
        melhorDistancia = d;
        melhor = idx;
      }
    }
    if (melhor === null) {
      return { ...t, alvo: null, orfao: true };
    }
    const lista = testesPorModulo.get(melhor) ?? [];
    lista.push(t.caminho);
    testesPorModulo.set(melhor, lista);
    return { ...t, alvo: modulosBrutos[melhor].caminho, orfao: false };
  });

  const modulos: Modulo[] = modulosBrutos.map((m, i) => {
    const testesDoModulo = (testesPorModulo.get(i) ?? []).sort();
    const testado = testesDoModulo.length > 0;
    const risco = pontuarRisco(m.linhas, m.ramos, testado);
    return { ...m, testado, testes: testesDoModulo, risco, nivel: nivelDe(risco) };
  });

  const orfaos = testes.filter((t) => t.orfao);
  const cobertos = modulos.filter((m) => m.testado);
  const descobertos = modulos.filter((m) => !m.testado);
  const soma = (lista: Modulo[], f: (m: Modulo) => number): number =>
    lista.reduce((acc, m) => acc + f(m), 0);

  const resumo: Resumo = {
    modulos: modulos.length,
    testes: testes.length,
    cobertos: cobertos.length,
    descobertos: descobertos.length,
    orfaos: orfaos.length,
    coberturaEstrutural: percentual(cobertos.length, modulos.length),
    linhas: soma(modulos, (m) => m.linhas),
    linhasCobertas: soma(cobertos, (m) => m.linhas),
    linhasDescobertas: soma(descobertos, (m) => m.linhas),
    coberturaLinhas: percentual(soma(cobertos, (m) => m.linhas), soma(modulos, (m) => m.linhas)),
    ramos: soma(modulos, (m) => m.ramos),
    ramosDescobertos: soma(descobertos, (m) => m.ramos),
    riscoTotal: soma(modulos, (m) => m.risco),
    riscoDescoberto: soma(descobertos, (m) => m.risco),
  };

  // Canteiros: um por diretório que contém módulos.
  const mapaCanteiros = new Map<string, Canteiro>();
  for (const m of modulos) {
    let c = mapaCanteiros.get(m.diretorio);
    if (!c) {
      c = {
        diretorio: m.diretorio, modulos: 0, cobertos: 0, descobertos: 0,
        linhas: 0, linhasDescobertas: 0, risco: 0, cobertura: 100,
      };
      mapaCanteiros.set(m.diretorio, c);
    }
    c.modulos += 1;
    c.linhas += m.linhas;
    c.risco += m.risco;
    if (m.testado) c.cobertos += 1;
    else {
      c.descobertos += 1;
      c.linhasDescobertas += m.linhas;
    }
  }
  const canteiros = [...mapaCanteiros.values()]
    .map((c) => ({ ...c, cobertura: percentual(c.cobertos, c.modulos) }))
    .sort((a, b) => b.risco - a.risco || a.diretorio.localeCompare(b.diretorio));

  const mapaExt = new Map<string, { extensao: string; modulos: number; cobertos: number; linhas: number }>();
  for (const m of modulos) {
    let e = mapaExt.get(m.extensao);
    if (!e) {
      e = { extensao: m.extensao, modulos: 0, cobertos: 0, linhas: 0 };
      mapaExt.set(m.extensao, e);
    }
    e.modulos += 1;
    e.linhas += m.linhas;
    if (m.testado) e.cobertos += 1;
  }
  const porExtensao = [...mapaExt.values()].sort(
    (a, b) => b.linhas - a.linhas || a.extensao.localeCompare(b.extensao),
  );

  const maioresRiscos = [...descobertos]
    .sort((a, b) => b.risco - a.risco || a.caminho.localeCompare(b.caminho))
    .slice(0, 10);

  return { raiz, modulos, testes, orfaos, canteiros, porExtensao, maioresRiscos, resumo };
}

// Varredura de disco: lê só texto de código, pula pastas ignoradas,
// arquivos grandes e binários disfarçados. Nunca executa nada.
export function coletarArquivos(raizAbsoluta: string): ArquivoVirtual[] {
  const encontrados: ArquivoVirtual[] = [];
  const pilha: string[] = [raizAbsoluta];
  while (pilha.length > 0) {
    const atual = pilha.pop() as string;
    let entradas: string[];
    try {
      entradas = readdirSync(atual).sort();
    } catch {
      continue;
    }
    for (const nome of entradas) {
      const caminhoAbs = join(atual, nome);
      let info;
      try {
        info = statSync(caminhoAbs);
      } catch {
        continue;
      }
      if (info.isDirectory()) {
        if (!PASTAS_IGNORADAS.has(nome) && !nome.startsWith(".")) pilha.push(caminhoAbs);
        continue;
      }
      if (!info.isFile() || info.size > TAMANHO_MAXIMO_BYTES) continue;
      const relativo = relative(raizAbsoluta, caminhoAbs).split(sep).join("/");
      if (!ehCodigo(relativo)) continue;
      let conteudo: string;
      try {
        conteudo = readFileSync(caminhoAbs, "utf8");
      } catch {
        continue;
      }
      if (conteudo.includes("\u0000")) continue; // binário disfarçado
      encontrados.push({ caminho: relativo, conteudo });
    }
  }
  return encontrados.sort((a, b) => a.caminho.localeCompare(b.caminho));
}

export function scanPasta(raizAbsoluta: string, rotulo?: string): ResultadoScan {
  return analisarArquivos(rotulo ?? raizAbsoluta, coletarArquivos(raizAbsoluta));
}

export function formatarNumero(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatarPercentual(n: number): string {
  return n.toFixed(1).replace(".", ",") + "%";
}

const ROTULO_NIVEL: Record<NivelRisco, string> = {
  baixo: "baixo",
  medio: "médio",
  alto: "alto",
  critico: "crítico",
};

export function relatorioTexto(r: ResultadoScan): string {
  const linhas: string[] = [];
  const res = r.resumo;
  linhas.push("ARA 403 — Cobertura Viva");
  linhas.push("O que não tem teste, fica a céu aberto.");
  linhas.push("");
  linhas.push(`Pasta analisada: ${r.raiz}`);
  linhas.push(
    `Módulos: ${res.modulos} · com teste: ${res.cobertos} · a céu aberto: ${res.descobertos} · testes: ${res.testes} · órfãos: ${res.orfaos}`,
  );
  linhas.push(
    `Cobertura estrutural: ${formatarPercentual(res.coberturaEstrutural)} dos módulos · ${formatarPercentual(res.coberturaLinhas)} das linhas`,
  );
  linhas.push(
    `Linhas: ${formatarNumero(res.linhas)} (${formatarNumero(res.linhasDescobertas)} descobertas) · ramos descobertos: ${res.ramosDescobertos} de ${res.ramos}`,
  );
  linhas.push(`Risco estrutural total: ${formatarNumero(res.riscoTotal)} (${formatarNumero(res.riscoDescoberto)} a céu aberto)`);
  linhas.push("");
  linhas.push("Canteiros (por diretório, do mais exposto ao mais protegido):");
  for (const c of r.canteiros) {
    linhas.push(
      `  ${c.diretorio}/ — ${c.cobertos}/${c.modulos} cobertos (${formatarPercentual(c.cobertura)}), ${formatarNumero(c.linhasDescobertas)} linhas a céu aberto, risco ${formatarNumero(c.risco)}`,
    );
  }
  linhas.push("");
  linhas.push("Maiores concentrações de risco (sem teste correspondente):");
  if (r.maioresRiscos.length === 0) {
    linhas.push("  nenhum módulo a céu aberto — a estufa está fechada.");
  }
  r.maioresRiscos.forEach((m, i) => {
    linhas.push(
      `  ${i + 1}. ${m.caminho} — ${m.linhas} linhas, ${m.ramos} ${m.ramos === 1 ? "ramo" : "ramos"}, risco ${formatarNumero(m.risco)} (${ROTULO_NIVEL[m.nivel]})`,
    );
  });
  linhas.push("");
  linhas.push("Módulos cobertos:");
  const cobertos = r.modulos.filter((m) => m.testado);
  if (cobertos.length === 0) linhas.push("  nenhum.");
  for (const m of cobertos) {
    linhas.push(`  ${m.caminho} ← ${m.testes.join(", ")}`);
  }
  linhas.push("");
  linhas.push("Testes órfãos (sem módulo de mesmo talo):");
  if (r.orfaos.length === 0) linhas.push("  nenhum.");
  for (const t of r.orfaos) {
    linhas.push(`  ${t.caminho} — ${t.linhas} linhas, talo "${taloDe(t.caminho)}" sem módulo`);
  }
  linhas.push("");
  linhas.push("Mapa estrutural: pareamento por nome e convenção, sem executar testes.");
  linhas.push("Não mede cobertura de linhas executadas — mostra onde o teste nem existe.");
  return linhas.join("\n") + "\n";
}
