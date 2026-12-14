<div align="center">
  <img src="assets/demo.gif" alt="ARA 403 Cobertura Viva: a planta da estufa vista de cima, canteiros irregulares aparecendo um a um — mudas verdes os cobertos, terra rachada os descobertos, palha o teste órfão — com regador e termômetro de risco ao lado" width="820" />
</div>

<div align="center">
  <img src="assets/logo.svg" alt="ARA 403 Cobertura Viva" width="620" />
  <br /><br />
  <strong>O que não tem teste, fica a céu aberto.</strong>
  <p>Mapa estrutural de testes da sua pasta: quais módulos têm teste correspondente, quais estão descobertos, onde o risco se concentra e quais testes ficaram órfãos.</p>
</div>

---

## O que é o Cobertura Viva?

**ARA 403 — Cobertura Viva** é um agente local e privado da família 4xx. Ele varre uma pasta, separa módulos de código e arquivos de teste pelas convenções usuais de nome, pareia os dois lados e desenha o resultado como a **planta de uma estufa vista de cima**: canteiros irregulares cercados de madeira, cada módulo uma muda — **flor e folha verde** para quem tem teste correspondente, **terra seca rachada** para quem está a céu aberto, **palha** para teste órfão cujo módulo não existe mais. Ao lado da planta, um **regador** mostra o nível da cobertura, um **termômetro** marca o risco a céu aberto (escala 0–500) e pacotes de semente resumem as contagens; abaixo, a **fila da rega** ordena quem pede água primeiro e as **fileiras** mostram cada diretório como um sulco. A placa de madeira do título e a mangueira de entrada (onde você informa a pasta) completam o objeto: abre a página e já se sabe que é um jardim, sem ler o título.

Ele não executa o código analisado, não roda a sua suíte e não usa rede. É um mapa da *estrutura* de testes — mostra onde o teste nem existe, antes de qualquer discussão sobre cobertura de linhas executadas. Para saber o que uma mudança específica pede de teste, o companheiro dele é o ARA 432 Regressa (que lê o `git diff`); aqui o olhar é o projeto inteiro, parado.

<div align="center">
  <img src="assets/print.png" alt="A planta da estufa do exemplo embutido vista de cima: sete canteiros irregulares, três com mudas e flores, três de terra rachada e um de palha, regador em 50,0% e termômetro em 297" width="820" />
</div>

| O mapa mostra | Como |
| :--- | :--- |
| **Módulos × testes** | Pareamento por nome: `precos.test.ts` ↔ `precos.ts`, `test_frete.py` ↔ `frete.py`, `estoque_test.go` ↔ `estoque.go`, `PrecosTest.java` ↔ `Precos.java`, pastas `__tests__/`, `tests/`, `spec/`, `e2e/` |
| **Módulos a céu aberto** | Sem nenhum teste de mesmo talo, ordenados por concentração de risco |
| **Concentração de risco** | Fórmula aberta: descoberto = linhas + 4 × ramos; coberto = round(0,1 × linhas + 0,2 × ramos) |
| **Testes órfãos** | Testes cujo módulo de mesmo talo não existe na pasta |
| **Canteiros** | Um por diretório, com cobertura estrutural e risco somados |

## Como rodar

Requisito: **Node 24** (testado em v24.22.1). Zero dependências de runtime, sem `npm install`, sem build: o código é TypeScript com tipos apagáveis (*erasable syntax* — só anotações e interfaces, nada de `enum` ou *parameter properties*), que o Node 24 remove nativamente ao executar. Não há `dist/` nem `node_modules/`. Se um dia quiser checagem de tipos, o `tsconfig.json` já vem com `erasableSyntaxOnly` ligado para o `tsc` do seu editor.

```bash
# demo determinística com o exemplo embutido
./bin/ara403 demo

# mapa da sua pasta
./bin/ara403 scan /caminho/do/projeto
./bin/ara403 scan /caminho/do/projeto --json

# estufa web, só nesta máquina
./bin/ara403 serve            # http://127.0.0.1:4030/

# regenera assets/grafico.svg a partir do exemplo
./bin/ara403 grafico

# ajuda
./bin/ara403 help
```

Também funciona com `make demo`, `make serve`, `make test` e `make grafico`.

## O exemplo embutido, com números reais

A pasta `examples/jardim/` traz um projetinho com módulos testados, descobertos e um teste órfão de propósito. Saída real de `./bin/ara403 demo`:

```text
ARA 403 — Cobertura Viva
O que não tem teste, fica a céu aberto.

Pasta analisada: examples/jardim (exemplo embutido)
Módulos: 6 · com teste: 3 · a céu aberto: 3 · testes: 4 · órfãos: 1
Cobertura estrutural: 50,0% dos módulos · 29,6% das linhas
Linhas: 189 (133 descobertas) · ramos descobertos: 41 de 54
Risco estrutural total: 306 (297 a céu aberto)

Canteiros (por diretório, do mais exposto ao mais protegido):
  src/ — 3/6 cobertos (50,0%), 133 linhas a céu aberto, risco 306

Maiores concentrações de risco (sem teste correspondente):
  1. src/estoque.ts — 87 linhas, 23 ramos, risco 179 (alto)
  2. src/relatorio.go — 38 linhas, 17 ramos, risco 106 (alto)
  3. src/util.ts — 8 linhas, 1 ramo, risco 12 (baixo)

Módulos cobertos:
  src/cache.ts ← src/__tests__/cache.spec.ts
  src/frete.py ← tests/test_frete.py
  src/precos.ts ← tests/precos.test.ts

Testes órfãos (sem módulo de mesmo talo):
  tests/pagamento.test.ts — 8 linhas, talo "pagamento" sem módulo
```

<div align="center">
  <img src="assets/grafico.svg" alt="Gráfico do exemplo na mesma identidade: planta da estufa com os sete canteiros, regador da cobertura, termômetro de risco e fila da rega" width="820" />
</div>

O `grafico.svg` é gerado pelo próprio código (`./bin/ara403 grafico`) a partir desse mesmo scan — mesmo exemplo, mesmo arquivo, byte a byte. O CI regenera e confere com `git diff`.

## Como ele pensa

1. **Coleta** — varre a pasta pulando `node_modules`, `.git`, `dist`, `build`, `target`, `vendor`, caches e pastas ocultas; ignora arquivos acima de 1 MB, binários disfarçados, `.d.ts`, `.min.js` e código gerado (`*_pb2.py`, `*.pb.go`). Extensões de código: JS/TS, Python, Go, Rust, Java, Ruby, PHP, C/C++, C#, Kotlin, Swift, Scala e outras.
2. **Separa** — um arquivo é teste quando a pasta (`__tests__`, `tests`, `spec`, `e2e`…) ou o nome (`*.test.*`, `*.spec.*`, `test_*`, `*_test.*`, `*Test.*`, `*_spec.*`) segue a convenção.
3. **Pareia pelo talo** — o nome sem os afixos de teste: `precos.test.ts` e `precos.ts` têm o mesmo talo. Havendo módulos homônimos, o teste fica com o mais próximo na árvore.
4. **Mede** — linhas totais e de código, e ramos: pontos de decisão contados no texto (`if`, `for`, `while`, `switch`, `case`, `catch`, `match`, `&&`, `||`, ternários), com comentários e textos entre aspas fora da conta.
5. **Pontua o risco** — descoberto: `linhas + 4 × ramos`; coberto: `round(0,1 × linhas + 0,2 × ramos)`. Níveis: baixo (< 40), médio (≥ 40), alto (≥ 100), crítico (≥ 200).

## API local

O servidor escuta **só em 127.0.0.1:4030** e só responde GET (HEAD também; qualquer outro método recebe 405).

| Rota | Resposta |
| :--- | :--- |
| `GET /` | a planta da estufa vista de cima (HTML embutido, sem CDN nem fonte externa) |
| `GET /api/health` | `{"ok":true,"servico":"ara403","porta":4030}` |
| `GET /api/demo` | JSON do scan do exemplo embutido |
| `GET /api/scan?path=<pasta>` | JSON do scan da pasta; 400 se faltar `path`, se não existir ou se não for pasta |
| `GET /assets/logo.svg` · `/assets/grafico.svg` | os SVGs do projeto |
| qualquer outra | 404 em JSON |

O JSON traz `resumo` (módulos, cobertos, descobertos, órfãos, coberturas, linhas, ramos, risco), `modulos`, `testes`, `orfaos`, `canteiros`, `porExtensao` e `maioresRiscos`.

## Privacidade

- Roda 100% na sua máquina: sem rede, sem telemetria, sem chave de API.
- **Não executa** nada do código analisado — só lê nomes e texto dos arquivos.
- O servidor web escuta apenas em `127.0.0.1`; nada fica exposto na rede local.
- O caminho que você informa em `/api/scan` é lido pelo processo local, do mesmo jeito que o comando `scan` no terminal.

## Testes

```bash
node --test "tests/*.test.ts"
# ou
make test
```

São **17 testes** com `node:test`, dezenas de asserções: convenções de nome e talo, contagem de linhas e ramos (incluindo `?.`/`??` fora da conta de ternários), fórmula e níveis de risco, pareamento com homônimos, órfãos, âncoras exatas da demo (6 módulos, 50,0%, risco 306, `estoque.ts` no topo com 179), gráfico determinístico e a API inteira (200/400/404/405) contra um servidor real em porta efêmera.

## Estrutura

```text
ara403/
├── bin/ara403              lançador (sh → node src/cli.ts)
├── src/
│   ├── core.ts             coleta, pareamento, ramos, risco, relatório
│   ├── grafico.ts          grafico.svg determinístico do exemplo
│   ├── html.ts             a planta da estufa (HTML/CSS/JS embutidos)
│   ├── server.ts           servidor 127.0.0.1:4030 e JSON API
│   └── cli.ts              demo · scan · serve · grafico · help
├── tests/                  node:test (core + servidor)
├── examples/jardim/        projeto de exemplo da demo
├── assets/                 demo.gif · print.png · logo.svg · grafico.svg
├── tools/make_gifs.py      gera demo.gif e print.png com PIL (820×460)
├── Makefile · package.json · tsconfig.json
└── .github/workflows/ci.yml
```

## Limitações honestas

- **Pareamento é por nome.** Um teste que cobre vários módulos, ou um módulo coberto por teste com outro nome, aparece como descoberto/órfão. É um mapa estrutural, não prova de cobertura.
- **Não mede linhas executadas.** Para isso, rode o coverage da sua linguagem; o Cobertura Viva responde a pergunta anterior: onde o teste nem existe.
- **Ramos são um termômetro**, não complexidade ciclomática: a contagem é textual e pode tropeçar em sintaxes exóticas.
- Arquivos acima de 1 MB e pastas de dependência/build ficam fora do mapa, de propósito.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
