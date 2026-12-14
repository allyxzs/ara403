# Changelog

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
