# Changelog

## Redesenho da interface — 2026-12-14

- A estufa web virou um objeto próprio, reconhecível sem ler o título:
  planta de jardim vista de cima, com canteiros irregulares cercados de
  madeira (nada de cartões uniformes nem tabelas), cada módulo como muda
  com flores quando tem teste, terra seca rachada quando está a céu
  aberto e palha para teste órfão — SVG/CSS desenhados à mão, offline.
- Componentes só do 403: placa de madeira do título, mangueira de
  entrada para informar a pasta, plaquinhas espetadas com o nome de
  cada módulo, regador com o nível da cobertura, termômetro de risco
  (escala 0–500), pacotes de semente com as contagens, fila da rega
  no lugar da tabela de riscos e fileiras-sulco por diretório.
- `assets/grafico.svg` regenerado pelo código na mesma identidade
  (planta, regador, termômetro, fila da rega), byte a byte no CI.
- `assets/demo.gif` e `assets/print.png` (820×460, PIL) refeitos com
  a planta vista de cima e os números reais da demo.
- Núcleo TypeScript, CLI, API JSON, testes e valores preservados:
  só a apresentação mudou.

## 1.0.0 — 2026-12-14

- Primeira versão do ARA 403 Cobertura Viva.
- Mapa estrutural de testes: módulos × testes por convenção de nome
  (`*.test.*`, `*.spec.*`, `test_*`, `*_test.*`, `*Test.*`, `__tests__/`,
  `tests/`, `spec/`, `e2e/`), módulos a céu aberto, concentração de risco
  (linhas + 4 × ramos) e testes órfãos.
- CLI `demo`, `scan [--json]`, `serve`, `grafico` e `help`.
- Estufa web em 127.0.0.1:4030 com JSON API (200/400/404/405).
- Exemplo embutido determinístico: 6 módulos, 3 cobertos, 1 órfão,
  cobertura estrutural de 50,0% e risco total 306.
- TypeScript com tipos apagáveis rodando direto no Node 24:
  sem build, sem `dist/`, sem dependências de runtime.
- 17 testes com `node:test`; gráfico SVG gerado pelo código e
  conferido byte a byte no CI.
