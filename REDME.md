# Marketplace de ONGs (Desafio Take-Home)

Este é um projeto full-stack que implementa um marketplace para ONGs, construído como parte de um desafio técnico. A aplicação consiste em um Backend (API) em NestJS (Node.js) e um Frontend (Portal) em Next.js (React), todos orquestrados com Docker Compose.

O projeto cumpre todos os requisitos obrigatórios da **Etapa 1 (MVP Funcional)** e da **Etapa 2 (Nível Sênior)**.

---

## ✅ Funcionalidades Implementadas

### Etapa 1: O MVP Funcional (100% Concluído)

* **1. Área da ONG (Restrita):**
    * **Autenticação:** Sistema de login com JWT (`POST /auth/login`).
    * **Segurança Multi-Tenancy (Crítica):** A API garante que um utilizador autenticado (ONG) só pode ler, criar, atualizar ou apagar os **seus próprios produtos**. O `organization_id` é lido do token JWT.
    * **CRUD de Produtos:** `POST`, `GET`, `PATCH`, `DELETE` em `/products`, todos protegidos pelo "Guarda" JWT e filtrados pelo `organization_id`.

* **2. Portal Público:**
    * **Catálogo Público:** Um site em Next.js (`http://localhost`) que exibe todos os produtos (`GET /portal/products`).
    * **Filtros Manuais:** A API (`/portal/products`) aceita filtros por `category`, `price_min` e `price_max`.
    * **Paginação:** A API (`/portal/products`) aceita `page` e `limit` para paginação.
    * **Busca Inteligente (AI):** Endpoint `GET /portal/search` que usa a API Google Gemini para converter linguagem natural (ex: "doces até 50 reais") em filtros JSON.
    * **Resiliência/Fallback (Crítico):** Se a chamada à AI falhar ou demorar mais de 3 segundos (timeout), a busca reverte automaticamente para uma busca avançada (Full-Text Search).

* **3. Carrinho e Pedido:**
    * Endpoint público `POST /orders` que recebe os dados do cliente e um "carrinho" (`cart`).
    * O sistema valida os produtos, calcula o preço total e persiste o Pedido e os Itens do Pedido no banco.

* **4. Logs e Observabilidade:**
    * A API usa `nestjs-pino` para gerar logs estruturados (JSON) para cada requisição HTTP.
    * Um log *específico* é gerado para a **Busca Inteligente** (`context: 'AISearch'`), detalhando a entrada do utilizador, os filtros gerados pela AI, e se o fallback foi aplicado.

* **5. Infraestrutura:**
    * Todo o ambiente (Backend, Frontend, Banco de Dados, Redis) é 100% orquestrado com **Docker Compose**.

### Etapa 2: Complexidade e Arquitetura (100% Concluído)

* **5. Consistência de Estoque (Obrigatório):**
    * A criação de pedidos (`POST /orders`) foi movida para uma **Transação de Banco de Dados** atômica.
    * O sistema utiliza **Bloqueio Pessimista (`FOR UPDATE`)** nas linhas dos produtos para garantir que o estoque não seja sobrevendido (overselling) em cenários de alta concorrência.
    * Se o estoque for insuficiente para qualquer item, a transação inteira sofre `ROLLBACK` e o utilizador é notificado com um erro `400 Bad Request`.
    * Se o pedido for bem-sucedido, o estoque é decrementado (`stock_qty = stock_qty - 1`) e a transação sofre `COMMIT`.

* **6. Processamento Assíncrono (Obrigatório):**
    * Tarefas lentas (simulação de pagamento e notificações) são desacopladas da resposta ao cliente usando uma arquitetura de Filas e Workers com **Redis** e **BullMQ**.
    * Após a transação de estoque ser confirmada, um "job" é adicionado à fila `orders`.
    * Um `OrderProcessor` (Worker) escuta a fila e executa a simulação de pagamento e notificações em segundo plano, garantindo uma resposta imediata (`201 Created`) para o cliente.
    * Os jobs são configurados com **retentativas** (`attempts: 3`) e `backoff` exponencial em caso de falha.

* **7. Aprofundamento (Opção A: Busca Avançada):**
    * O *fallback* da Busca AI foi otimizado. Em vez de um `ILIKE` (lento), foi implementado o **Full-Text Search (FTS) do PostgreSQL**.
    * Uma coluna `search_vector` e um índice `GIN` foram adicionados à tabela `products`, permitindo buscas semânticas, rápidas e que entendem plural/singular (ex: buscar "vasos" encontra "Vaso").

---

## 🛠️ Stack Tecnológica

* **Backend:** Node.js, NestJS (TypeScript), TypeORM
* **Frontend:** Next.js (React, TypeScript), Tailwind CSS
* **Banco de Dados:** PostgreSQL 15
* **Filas:** Redis 7, BullMQ
* **Infraestrutura:** Docker & Docker Compose
* **Autenticação:** JWT (Tokens)
* **Logs:** `nestjs-pino`
* **AI:** Google Gemini
* **Testes de API:** Postman

---

## 🚀 Como Rodar Localmente

**Pré-requisitos:**
* Docker Desktop instalado e a rodar.
* Git (para clonar).

**Passo-a-passo:**

1.  **Clonar o Repositório:**
    ```bash
    git clone [URL_DO_SEU_REPOSITORIO_AQUI]
    cd ong-marketplace
    ```

2.  **Criar o Ficheiro de Ambiente:**
    * Copie o ficheiro de