# Marketplace de ONGs (Desafio Take-Home)

Este é um projeto full-stack que implementa um marketplace para ONGs, construído como parte de um desafio técnico. A aplicação consiste em um Backend (API) em NestJS (Node.js) e um Frontend (Portal) em Next.js (React), todos orquestrados com Docker Compose.

O projeto cumpre todos os requisitos obrigatórios da **Etapa 1 (MVP Funcional)**.

---

## ✅ Funcionalidades Implementadas (Etapa 1)

* **1. Área da ONG (Restrita):**
    * **Autenticação:** Sistema de login com JWT (`POST /auth/login`).
    * **Segurança Multi-Tenancy (Crítica):** A API garante que um utilizador autenticado (ONG) só pode ler, criar, atualizar ou apagar os **seus próprios produtos**. O `organization_id` é lido do token JWT, nunca confiado do cliente.
    * **CRUD de Produtos:** `POST`, `GET`, `PATCH`, `DELETE` em `/products`, todos protegidos pelo "Guarda" JWT e filtrados pelo `organization_id`.

* **2. Portal Público:**
    * **Catálogo Público:** Um site em Next.js (`http://localhost`) que exibe todos os produtos (`GET /portal/products`).
    * **Filtros Manuais:** A API (`/portal/products`) aceita filtros por `category`, `price_min` e `price_max`.
    * **Paginação:** A API (`/portal/products`) aceita `page` e `limit` para paginação.
    * **Busca Inteligente (AI):** Endpoint `GET /portal/search` que usa a API Google Gemini para converter linguagem natural (ex: "doces até 50 reais") em filtros JSON.
    * **Resiliência/Fallback (Crítico):** Se a chamada à AI falhar ou demorar mais de 3 segundos (timeout), a busca reverte automaticamente para uma busca de texto simples (`ILIKE`) no nome e descrição.

* **3. Carrinho e Pedido:**
    * Endpoint público `POST /orders` que recebe os dados do cliente e um "carrinho" (`cart`).
    * O sistema valida os produtos, calcula o preço total (com base nos preços do banco de dados) e persiste o Pedido e os Itens do Pedido no banco.

* **4. Logs e Observabilidade:**
    * A API usa `nestjs-pino` para gerar logs estruturados (JSON) para cada requisição HTTP, mostrando rota, método, status e latência.
    * Um log *específico* é gerado para a **Busca Inteligente**, detalhando a entrada do utilizador, os filtros gerados pela AI, e se o fallback foi aplicado (`ai_success: false`).

* **5. Infraestrutura:**
    * Todo o ambiente (Backend, Frontend, Banco de Dados) é 100% orquestrado com **Docker Compose**.

---

## 🛠️ Stack Tecnológica

* **Backend:** Node.js, NestJS (TypeScript), TypeORM
* **Frontend:** Next.js (React, TypeScript), Tailwind CSS
* **Banco de Dados:** PostgreSQL 15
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
    * Copie o ficheiro de exemplo `.env.example` para um novo ficheiro chamado `.env`.
    * (No Windows): `copy .env.example .env`
    * (No Linux/Mac): `cp .env.example .env`
    * *Nota: As senhas e chaves padrão já estão configuradas para o ambiente Docker.*

3.  **Subir os Containers:**
    * Este comando vai construir as imagens do backend e frontend e iniciar todos os serviços.
    ```bash
    docker-compose up -d --build
    ```
    * *Isto pode demorar alguns minutos na primeira vez, pois está a instalar todas as dependências (npm install).*

4.  **Pronto!** O ambiente está a rodar:
    * **Frontend (Portal Público):** [http://localhost](http://localhost)
    * **Backend (API):** [http://localhost:3000](http://localhost:3000)
    * **Adminer (Gestor de BD):** [http://localhost:8080](http://localhost:8080)

---

## 🔧 Esquema do Banco de Dados (Textual)

* `organizations`: Armazena as ONGs (Tenants).
* `users`: Armazena os logins das ONGs (staff). Ligado a `organizations` (um `user` pertence a uma `organization`).
* `products`: Armazena os produtos. Ligado a `organizations` (um `product` pertence a uma `organization`).
* `orders`: O "cabeçalho" do pedido (dados do cliente, total).
* `order_items`: Os "itens" do pedido (produto, quantidade, preço congelado). Ligado a `orders` e `products`.

---

## 🗺️ Principais Rotas da API

Pode testar todas as rotas no Postman ou ferramenta similar.

### Rotas Públicas (Não exigem Token)

* `GET /portal/products`: Lista todos os produtos (paginado).
    * *Query Params:* `page`, `limit`, `category`, `price_min`, `price_max`
* `GET /portal/search`: Busca Inteligente (AI).
    * *Query Params:* `q` (ex: `?q=vasos baratos`)
* `POST /orders`: Cria um novo pedido.
    * *Body:* `{ customer_name, customer_email, cart: [{ productId, quantity }] }`

### Rotas Restritas (Exigem Token JWT)

* `POST /auth/login`: Faz o login e obtém um `access_token`.
    * *Credenciais de Teste (do `init.sql`):*
    * **Email:** `admin@artesanato.org`
    * **Senha:** `123456`

* `GET /products`: (Protegido) Lista **apenas** os produtos da ONG do utilizador logado.
* `POST /products`: (Protegido) Cria um novo produto para a ONG do utilizador.
* `PATCH /products/:id`: (Protegido) Atualiza um produto. **Só funciona se o produto pertencer à ONG do utilizador.**
* `DELETE /products/:id`: (Protegido) Apaga um produto. **Só funciona se o produto pertencer à ONG do utilizador.**

---

## 🧠 Busca Inteligente (AI)

* **Configuração:** Para a AI funcionar, a variável `GEMINI_API_KEY` deve ser definida no ficheiro `.env` e o `docker-compose.yml`.
* **Tempo Limite:** Um timeout de **3000ms (3 segundos)** foi implementado no `portal.service.ts`.
* **Fallback (Crítico):** Se a API Key estiver em falta, se a chamada à AI falhar, ou se demorar mais de 3 segundos, o sistema aplica o **fallback**. O fallback é uma busca de texto simples (`ILIKE`) nas colunas `name` e `description` dos produtos.
* **Resposta:** A rota `/portal/search` sempre retorna um objeto que informa ao frontend se a AI funcionou e qual a interpretação:
    ```json
    {
      "interpretation": "Fallback: Buscando por \"geleia\"",
      "ai_success": false,
      "fallback_applied": true,
      "data": [ ... (dados) ... ]
    }
    ```

## 📈 Logs

* **Visualização:** Para ver os logs de requisições HTTP em tempo real, corra:
    ```bash
    docker-compose logs -f backend
    ```
* **Formato:** Os logs são JSON formatados (graças ao `nestjs-pino`), incluindo `method`, `url`, `statusCode` e `responseTime`.
* **Log da AI:** A busca `/portal/search` gera um log especial com o contexto `AISearch`, `input_text`, `generated_filters`, e `fallback_applied`.