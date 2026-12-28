# Clima em tempo real, desafio GDASH 2025/02

Solução de Gleiber Coelho para o [desafio técnico da GDASH](https://github.com/GDASH-io/desafio-gdash-2025-02): coletar dados do clima, passar por uma fila, guardar em um banco e mostrar em uma tela.

[![Painel do Solário](https://raw.githubusercontent.com/gleiberfelipe/gleiberfelipe/main/img/solario.jpg)](https://gleiberfelipe.github.io/portfolio/#/site/solario)

A imagem é do **[Solário](https://gleiberfelipe.github.io/portfolio/#/site/solario)**, a tela que refiz em 2026 a partir deste desafio ([código](https://github.com/gleiberfelipe/portfolio/tree/main/projetos/solario)). A tela deste repositório é uma tabela simples com as últimas leituras.

## Como funciona

```mermaid
flowchart LR
  A[Open-Meteo] --> B[Coletor em Python]
  B --> C[(RabbitMQ)]
  C --> D[Worker em Go]
  D --> E[API em NestJS]
  E --> F[(MongoDB)]
  E --> G[Tela em React]
```

| Pasta | O que faz |
| --- | --- |
| `collector/` | Consulta o Open-Meteo em intervalos e publica cada leitura na fila |
| `worker/` | Lê a fila e envia à API. Só confirma a mensagem depois que a API aceita |
| `api/` | Guarda as leituras no MongoDB e lista as mais recentes em `GET /weather` |
| `frontend/` | Mostra data, temperatura e vento |

## Rodar

Com o Docker instalado:

```bash
docker compose up --build
```

- Tela: http://localhost:5173
- API: http://localhost:3000/weather
- Painel do RabbitMQ: http://localhost:15672

A cidade e o intervalo de coleta ficam em `docker-compose.yml` (`CITY_LAT`, `CITY_LON` e `INTERVAL_SECONDS`). As senhas desse arquivo servem só para uso local.

## O que ficou de fora

Cadastro de usuários com login, análises com IA e exportação em CSV, que o enunciado também pedia.
