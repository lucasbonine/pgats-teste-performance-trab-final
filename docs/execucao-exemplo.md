# Exemplo de execução — Performance com k6

Resultados extraídos dos logs da [execução 46293112268](https://github.com/lucasbonine/pgats-teste-performance-trab-final/actions/runs/46293112268), concluída com sucesso em **29/11/2026**.

- Revisão do workflow e dos testes: `f8bd5f248068`.
- API didática: [tiagotaq/ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api), revisão `2aa7a155eaf4d2de665940fcfa5a9d8cfc5e3119`.
- Ferramentas configuradas: **k6 2.4.0** e **Node.js 22**, em runners Ubuntu do GitHub Actions.
- Cada modelo executou contra sua própria API local, em um job independente.

## Resultado observado

| Indicador | Modelo aberto | Modelo fechado |
| --- | ---: | ---: |
| Requisições HTTP | 104 | 157 |
| Iterações completas | 104 | 78 |
| Checks aprovados | 104 de 104 | 157 de 157 |
| Falhas HTTP | 0% | 0% |
| Latência HTTP média | 50,88 ms | 9,63 ms |
| Latência HTTP p95 | 51,35 ms | 18,66 ms |
| Latência HTTP máxima | 52,52 ms | 22,97 ms |
| Thresholds | Aprovados | Aprovados |

No modelo aberto, cada iteração consulta produtos. No fechado, cada iteração cadastra um usuário e consulta o perfil; o total HTTP inclui também o login do `setup`. Os modelos exercitam operações diferentes, portanto suas latências não são uma comparação direta de desempenho.

## Relatórios completos

Na página da [execução](https://github.com/lucasbonine/pgats-teste-performance-trab-final/actions/runs/46293112268), consulte o resumo de cada job e baixe:

- [k6-modelo-aberto](https://github.com/lucasbonine/pgats-teste-performance-trab-final/actions/runs/46293112268/artifacts/15322932204).
- [k6-modelo-fechado](https://github.com/lucasbonine/pgats-teste-performance-trab-final/actions/runs/46293112268/artifacts/15322752021).

Extraia o ZIP e abra `dashboard.html` para explorar o relatório. O arquivo `console.txt` registra a saída do teste e `metrics.json` contém as amostras das métricas.

Os artefatos desta execução expiram em **27/02/2027** e o download pode exigir login no GitHub. Este resumo mantém os resultados de referência após a expiração; para gerar novos relatórios, execute o [workflow](https://github.com/lucasbonine/pgats-teste-performance-trab-final/actions/workflows/performance.yml).

## Interpretação

Todos os thresholds configurados foram atendidos nessa execução, incluindo o limite de 400 ms para a duração máxima HTTP. O resultado se restringe à API didática local, à carga curta configurada e aos recursos do runner utilizados. Ele não estima a capacidade de um eCommerce de produção.
