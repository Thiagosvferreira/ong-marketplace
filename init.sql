-- Garante a extensão para criar UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabela das ONGs (O "Tenant")
-- Por quê: Armazena as organizações. É a tabela "mãe" do nosso multi-tenancy.
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabela de Usuários (Staff das ONGs)
-- Por quê: Armazena quem pode logar na "Área Restrita".
-- Ponto Crítico: O "organization_id" é o que liga um usuário a UMA ONG.
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    organization_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_organization
        FOREIGN KEY(organization_id) 
        REFERENCES organizations(id)
);

-- 3. Tabela de Produtos
-- Por quê: O catálogo de cada ONG.
-- Ponto Crítico: O "organization_id" garante que este produto pertence a uma ONG específica.
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image_url VARCHAR(1024),
    stock_qty INTEGER NOT NULL DEFAULT 0,
    weight_grams INTEGER NOT NULL DEFAULT 0,
    organization_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_organization
        FOREIGN KEY(organization_id) 
        REFERENCES organizations(id)
);

-- 4. Tabela de Pedidos (O "Cabeçalho")
-- Por quê: Armazena os dados gerais de um pedido (quem comprou, quando, status).
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- Para o MVP, não precisamos de login de cliente, apenas os dados.
    customer_name VARCHAR(255) NOT NULL, 
    customer_email VARCHAR(255) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Tabela de Itens do Pedido (O "Detalhe")
-- Por quê: Armazena os produtos específicos dentro de um pedido.
-- Ponto Crítico 1: "price_at_purchase" congela o preço. Se o produto mudar de preço amanhã,
-- o pedido antigo não é afetado.
-- Ponto Crítico 2: "organization_id" é vital. Ele permite que um pedido tenha
-- itens de VÁRIAS ONGs, e cada ONG só verá os itens que são seus.
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL,
    product_id UUID NOT NULL,
    organization_id UUID NOT NULL, -- Essencial para logística
    quantity INTEGER NOT NULL,
    price_at_purchase DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order
        FOREIGN KEY(order_id) 
        REFERENCES orders(id),
    CONSTRAINT fk_product
        FOREIGN KEY(product_id) 
        REFERENCES products(id),
    CONSTRAINT fk_organization
        FOREIGN KEY(organization_id) 
        REFERENCES organizations(id)
);


--- DADOS DE EXEMPLO (SEED) ---

-- ONG 1: "Lar do Artesanato"
INSERT INTO organizations (id, name) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Lar do Artesanato');

-- Usuário da ONG 1
INSERT INTO users (id, email, password_hash, organization_id) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'admin@artesanato.org', 'senha_hash_fake', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');

-- Produtos da ONG 1
INSERT INTO products (name, description, price, category, stock_qty, weight_grams, organization_id) VALUES
('Vaso de Cerâmica', 'Feito à mão por artesãos locais', 45.50, 'Decoração', 10, 500, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
('Bolsa de Crochê', 'Bolsa de praia colorida', 75.00, 'Vestuário', 5, 200, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
('Pote de Biscoitos', 'Biscoitos amanteigados caseiros', 25.00, 'Alimentos', 30, 300, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');

-- ONG 2: "Cozinha Solidária"
INSERT INTO organizations (id, name) VALUES 
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Cozinha Solidária');

-- Usuário da ONG 2
INSERT INTO users (id, email, password_hash, organization_id) VALUES 
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', 'admin@cozinha.org', 'senha_hash_fake', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22');

-- Produtos da ONG 2
INSERT INTO products (name, description, price, category, stock_qty, weight_grams, organization_id) VALUES
('Geleia de Morango', 'Geleia orgânica sem conservantes', 18.00, 'Alimentos', 50, 250, 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22'),
('Pão Integral Caseiro', 'Pão com fermentação natural', 22.00, 'Alimentos', 15, 600, 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22'),
('Avental de Cozinha', 'Avental bordado', 35.00, 'Vestuário', 20, 150, 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22');