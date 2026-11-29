# Testes de performance de eCommerce com k6

O projeto testa o cadastro de usuários, a consulta de perfil autenticado e a listagem de produtos de uma API de eCommerce. A massa tem 50 nomes e o SLO de latência é de até **400 ms**.

O código da API testada está no repositório [ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api).

## Resultado de referência

Na [execução de 29/11/2026](https://github.com/lucasbonine/pgats-teste-performance-trab-final/actions/runs/46293112268), **os dois modelos atenderam a todos os thresholds**, sem falhas HTTP e com 100% dos checks aprovados.

| Modelo | Requisições HTTP | Latência p95 | Falhas HTTP |
| --- | ---: | ---: | ---: |
| Aberto | 104 | 51,35 ms | 0% |
| Fechado | 157 | 18,66 ms | 0% |

[Consultar contexto, métricas e relatórios completos](docs/execucao-exemplo.md). Os resultados correspondem a uma API didática local no runner.

## Execução automatizada e relatórios

A [pipeline Performance k6](https://github.com/lucasbonine/pgats-teste-performance-trab-final/actions/workflows/performance.yml) executa os modelos aberto e fechado em jobs independentes. Cada job inicia uma instância local da API didática, em uma revisão fixa, e aplica os thresholds definidos nos testes.

Para executar manualmente, abra **Actions → Performance k6 → Run workflow**. Alterações nos testes, helpers, massa ou workflow na branch `main` também iniciam a pipeline.

Na página de cada execução, consulte o resumo e baixe os artefatos **k6-modelo-aberto** e **k6-modelo-fechado**. Cada um inclui:

- `dashboard.html`: relatório HTML do dashboard nativo do k6.
- `console.txt`: saída real da execução, incluindo checks, métricas e thresholds.
- `metrics.json`: amostras das métricas para análise.
- `api.log`: log da API local para diagnóstico.

Os relatórios são guardados por 90 dias. Um threshold não atendido faz o job falhar; os artefatos são salvos também nesse caso. Esses testes avaliam uma API didática local no runner, sem representar a capacidade de um ambiente de produção.

## Endpoints testados

Os endpoints abaixo foram escolhidos para aplicar os conceitos pedidos no trabalho em operações de cadastro, autenticação e consulta.

| Método | Endpoint | Proposta no teste |
|---|---|---|
| `POST` | `/auth/login` | Fazer o login uma vez no `setup` do modelo fechado e obter o token usado na consulta de perfil. |
| `POST` | `/auth/register` | Cadastrar usuários durante a carga do modelo fechado, usando nomes da massa externa e e-mails únicos gerados a cada iteração. |
| `GET` | `/users/me` | Consultar o perfil da conta autenticada no `setup`, reaproveitando o token do login. |
| `GET` | `/products` | Consultar a lista de produtos no modelo aberto, com uma requisição por iteração e taxa de início controlada pelo executor. |

## Execução no Git Bash

Com k6, Node.js 18 ou superior e npm instalados, abra o Git Bash na pasta `pgats-teste-performance-trab-final` e inicie a API:

```bash
cd ../ecommerce_performance_lab_api
npm ci
npm start
```

Em outro terminal Git Bash, dentro de `pgats-teste-performance-trab-final`, execute um teste de cada vez:

```bash
k6 run tests/modelo-fechado.js
k6 run tests/modelo-aberto.js
```

A API fica disponível em `http://localhost:3000` e guarda os dados em memória. Ao reiniciar a aplicação, a massa inicial é recriada. Os testes usam apenas módulos nativos do k6.

## Variáveis dos testes

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | Endereço da API usado nas requisições. |
| `USER_PASSWORD` | `123456` | Senha dos novos usuários cadastrados pelo teste, com pelo menos 6 caracteres. |
| `THINK_TIME` | `0.5` | Tempo de espera, em segundos, no modelo fechado. |

## Comandos para execução

Modelo fechado:

```bash
BASE_URL=http://localhost:3000 USER_PASSWORD=123456 THINK_TIME=0.5 k6 run tests/modelo-fechado.js
```

Modelo aberto:

```bash
BASE_URL=http://localhost:3000 k6 run tests/modelo-aberto.js
```

O modelo aberto usa apenas `BASE_URL`. No modelo fechado, as três variáveis são usadas.

O login do `setup` usa a conta de demonstração `admin@ecommerce.local` e senha `123456`. `USER_PASSWORD` configura a senha dos novos cadastros.

## Dashboard e relatório HTML

Execute os comandos abaixo separadamente, na pasta do trabalho:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=relatorio-fechado.html K6_WEB_DASHBOARD_PERIOD=2s k6 run tests/modelo-fechado.js
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=relatorio-aberto.html K6_WEB_DASHBOARD_PERIOD=2s k6 run tests/modelo-aberto.js
```

As opções `K6_WEB_DASHBOARD*` ativam e configuram o dashboard nativo do k6. Durante o teste, abra `http://127.0.0.1:5665` no navegador para acompanhar os dados, atualizados a cada 2 segundos. Depois do teste, o relatório HTML fica disponível na pasta do trabalho. Rodar o mesmo comando novamente substitui o relatório anterior.

## Aplicação dos conceitos

| Conceito | Onde e como foi aplicado |
|---|---|
| Ramp-up e ramp-down (`stages`) | Os `stages` dos dois testes aumentam a carga, mantêm o patamar e depois reduzem a carga até zero. |
| Think time (`sleep`) | `tests/modelo-fechado.js` usa `sleep(thinkTime)` para aguardar o tempo definido em `THINK_TIME`, após o login do `setup` e entre as operações. |
| Checks | `helpers/requests/login.js` e os dois testes verificam os status das respostas. Cada `check` faz uma validação: 201 no cadastro e 200 nas consultas e no login. |
| Thresholds | `options.thresholds`, nos dois testes, define os limites de duração, falhas, aprovação dos checks, requisições e VUs. |
| Geração dinâmica de dados únicos | `tests/modelo-fechado.js` acrescenta `exec.vu.idInTest`, `exec.vu.iterationInInstance` e `Date.now()` ao nome sorteado para montar o nome e o e-mail de cada cadastro. |
| Reaproveitamento de dados de outra request | O `setup` retorna o token obtido no login. O teste recebe esse token em `data` e o passa para `helpers/requests/getPerfil.js`, que o envia no cabeçalho `Authorization: Bearer`. |
| Variáveis de ambiente | Os arquivos de `helpers/requests` leem `__ENV.BASE_URL`. `tests/modelo-fechado.js` lê `__ENV.USER_PASSWORD` e `__ENV.THINK_TIME`. |
| Shared Array e Data Driven Test | `tests/modelo-fechado.js` lê `data/massaDeDados.json` com `JSON.parse(open(...))` dentro de um `SharedArray`. A cada iteração, sorteia um dos 50 nomes com `Math.floor(Math.random() * usuarios.length)`. |
| Função `setup` | Em `tests/modelo-fechado.js`, faz o login uma vez antes de começar a carga e retorna o token que será usado nas iterações. |
| Métricas customizadas | Os dois testes usam `Trend` para medir a duração, `Counter` para contar chamadas, `Rate` para registrar a proporção de falhas e `Gauge` para registrar o último tamanho do corpo da resposta. Os valores são registrados com `.add()`. |
| Modelo fechado | O cenário de `tests/modelo-fechado.js` usa `ramping-vus`: sobe até 5 VUs em 5 s, mantém essa quantidade por 10 s e reduz a zero em 5 s. Cada iteração cadastra um usuário e consulta o perfil da conta autenticada no `setup`. |
| Modelo aberto | O cenário de `tests/modelo-aberto.js` usa `ramping-arrival-rate`: começa em 2 iterações/s, sobe para 10 em 5 s, mantém essa taxa por 5 s e reduz a zero em 5 s. A configuração usa `timeUnit: '1s'`, 15 VUs reservados e limite de 15. Como cada iteração consulta produtos uma vez, o patamar é de 10 requisições/s. |
| Modularização | Os arquivos de `tests/` executam os fluxos. As requisições de login, cadastro, perfil e produtos ficam em funções separadas em `helpers/requests/`, importadas pelos testes. |

Um nome da massa pode ser sorteado mais de uma vez, mas os sufixos gerados diferenciam cada cadastro.

No modelo aberto, a consulta usa `GET /products`, uma rota pública da API que pode ser acessada sem login ou token. A autenticação e o reaproveitamento do token ficam no modelo fechado, na consulta de perfil.

O modelo aberto não usa `sleep` porque o executor `ramping-arrival-rate` já controla quando cada iteração começa. No patamar, ele inicia 10 iterações por segundo, mesmo que as anteriores ainda estejam em andamento. Uma pausa manteria os VUs ocupados por mais tempo, sem ser necessária para controlar essa taxa. O think time está no modelo fechado, entre o cadastro e a consulta de perfil e antes da próxima iteração.

## Métricas customizadas

| Métrica | Para que serve | Exemplo no projeto |
|---|---|---|
| `Trend` | Guarda valores de várias medições e permite consultar média, mínimo, máximo e percentis. | `post_users_duration` mede o tempo de cada cadastro em milissegundos. O p95 indica o tempo dentro do qual ficaram 95% das medições. |
| `Counter` | Soma os valores recebidos para contar ocorrências. | `post_users_reqs` recebe `.add(1)` a cada chamada de cadastro. No final, mostra quantas chamadas foram feitas. |
| `Rate` | Calcula a proporção de valores verdadeiros em relação ao total registrado. | `get_produtos_failed` recebe `true` quando o status é menor que 200 ou maior ou igual a 400. Se 2 de 100 consultas atenderem a essa condição, a taxa será de 2%. |
| `Gauge` | Guarda o último valor registrado, além do mínimo e do máximo observados. | `get_produtos_last_body_length` registra `body.length`, o tamanho do corpo da resposta em caracteres. |

As quatro métricas são criadas no início dos arquivos de teste e recebem os valores de cada resposta pelo método `.add()`.

## Critérios de aprovação

O threshold `max<=400` em `http_req_duration` verifica o SLO de 400 ms, incluindo a requisição de login do `setup`. As pausas de `sleep` ficam fora desse tempo.

Os outros thresholds exigem média HTTP de até 200 ms, p95 de até 250 ms, até 1% de falhas HTTP, pelo menos 99% dos checks aprovados e no máximo 200 requisições. Para as métricas customizadas, os critérios são p95 de até 250 ms, contadores maiores que zero e até 1% de falhas. O limite é de 5 VUs no modelo fechado e 15 no aberto.

Os limites de duração HTTP usam `abortOnFail: true`. O k6 mostra os dados no terminal e retorna um código de saída diferente de zero quando algum threshold não é atendido. O think time influencia a quantidade de requisições feitas durante o teste.
