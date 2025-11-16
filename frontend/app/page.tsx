'use client'; // <-- PASSO 1: Transforma num Componente de Cliente

import { useState, useEffect } from 'react';
/* eslint-disable @next/next/no-img-element */

// --- Nossas Interfaces (Contratos) ---
interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  image_url: string;
  stock_qty: number;
}

interface CartItem {
  productId: string;
  name: string;
  quantity: number;
}

// O formato da resposta da nossa API de Busca
interface SearchResponse {
  interpretation: string;
  ai_success: boolean;
  fallback_applied: boolean;
  data: Product[];
}

export default function HomePage() {
  // --- Estados do Nosso Site ---
  const [products, setProducts] = useState<Product[]>([]); // A lista de produtos exibida
  const [searchQuery, setSearchQuery] = useState(''); // O texto na barra de pesquisa
  const [cart, setCart] = useState<CartItem[]>([]); // O nosso carrinho de compras
  const [message, setMessage] = useState('Carregando produtos...'); // Mensagens para o usuário

  // --- Funções de API ---

  // 1. Busca os produtos iniciais (quando a página carrega)
  async function getInitialProducts() {
    try {
      // O browser (em localhost) chama a API (em localhost:3000)
      const res = await fetch('http://localhost:3000/portal/products');
      if (!res.ok) throw new Error('Falha ao buscar produtos');
      const data: Product[] = await res.json();
      setProducts(data);
      setMessage(data.length === 0 ? 'Nenhum produto encontrado.' : '');
    } catch (error) {
      console.error(error);
      setMessage('Erro ao carregar produtos. O backend está rodando e o CORS está habilitado?');
    }
  }

  // 2. Executa a busca (quando o formulário é enviado)
  async function handleSearch(e: React.FormEvent) {
    e.preventDefault(); // Impede o recarregamento da página
    if (!searchQuery) {
      getInitialProducts(); // Se a busca estiver vazia, recarrega tudo
      return;
    }
    
    setMessage('Buscando...');
    try {
      const res = await fetch(`http://localhost:3000/portal/search?q=${searchQuery}`);
      if (!res.ok) throw new Error('Falha na busca');
      
      const result: SearchResponse = await res.json();
      setProducts(result.data); // Atualiza os produtos com os dados da busca
      setMessage(result.interpretation); // Mostra a interpretação da AI
      
    } catch (error) {
      console.error(error);
      setMessage('Erro ao realizar busca.');
    }
  }

  // 3. Adiciona ao carrinho (quando o botão "Adicionar" é clicado)
  function addToCart(product: Product) {
    // Verifica se o item já está no carrinho
    const existingItem = cart.find((item) => item.productId === product.id);

    if (existingItem) {
      // Se já existe, apenas incrementa a quantidade
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      // Se é novo, adiciona ao carrinho
      setCart([
        ...cart,
        { productId: product.id, name: product.name, quantity: 1 },
      ]);
    }
    alert(`${product.name} adicionado ao carrinho!`);
  }

  // 4. Finaliza o Pedido (quando o botão "Finalizar Pedido" é clicado)
  async function handleCheckout() {
    if (cart.length === 0) {
      alert('Seu carrinho está vazio!');
      return;
    }

    // Formata o carrinho para o formato que a API espera
    const orderCart = cart.map(({ productId, quantity }) => ({
      productId,
      quantity,
    }));

    // Dados "fake" do cliente para o teste
    const orderData = {
      customer_name: 'Thiago Frontend',
      customer_email: 'frontend@teste.com',
      cart: orderCart,
    };

    try {
      const res = await fetch('http://localhost:3000/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (!res.ok) {
        // Tenta ler a mensagem de erro da API (ex: "Estoque insuficiente")
        const errorData = await res.json();
        throw new Error(errorData.message || 'Falha ao criar pedido');
      }

      const newOrder = await res.json();
      alert(`Pedido #${newOrder.id} criado com sucesso! (Total: R$ ${newOrder.total_price})`);
      setCart([]); // Limpa o carrinho
      getInitialProducts(); // Atualiza a lista de produtos (para refletir o estoque)

    } catch (error) {
      alert(`Erro no pedido: ${error.message}`);
    }
  }

  // --- Efeito de Carregamento ---
  // Roda esta função UMA VEZ quando o componente carrega
  useEffect(() => {
    getInitialProducts();
  }, []); // O array vazio [] significa "rodar só no início"

  // --- Renderização do HTML (JSX) ---
  return (
    <main className="container mx-auto p-8">
      
      {/* --- SEÇÃO DO CARRINHO --- */}
      <div className="bg-gray-900 p-4 rounded-lg mb-8 text-white sticky top-4 z-10">
        <h2 className="text-2xl font-bold mb-4">Carrinho</h2>
        {cart.length === 0 ? (
          <p className="text-gray-400">Seu carrinho está vazio.</p>
        ) : (
          <div>
            {cart.map((item) => (
              <div key={item.productId} className="flex justify-between items-center mb-2">
                <span>{item.name}</span>
                <span>Qtd: {item.quantity}</span>
              </div>
            ))}
            <button
              onClick={handleCheckout}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mt-4"
            >
              Finalizar Pedido
            </button>
          </div>
        )}
      </div>

      <h1 className="text-4xl font-bold mb-4 text-white">
        Marketplace das ONGs
      </h1>

      {/* --- SEÇÃO DE PESQUISA --- */}
      <form onSubmit={handleSearch} className="mb-8 flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Busca inteligente (ex: vasos até 50 reais)"
          className="flex-grow p-3 rounded-lg bg-gray-700 text-white"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg"
        >
          Buscar
        </button>
      </form>

      {/* Mensagem de Status (Carregando... ou Interpretação da AI) */}
      {message && <p className="text-gray-400 mb-6">{message}</p>}

      {/* --- GRID DE PRODUTOS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col"
          >
            <img
              src={product.image_url || 'https://via.placeholder.com/400x200'}
              alt={product.name}
              className="w-full h-48 object-cover"
            />
            
            <div className="p-6 flex flex-col flex-grow">
              <h2 className="text-2xl font-semibold text-white mb-2">
                {product.name}
              </h2>
              <p className="text-gray-400 text-sm mb-4 flex-grow">
                {product.description}
              </p>
              
              {/* Estoque (Bônus) */}
              <p className="text-sm text-yellow-400 mb-4">
                Estoque: {product.stock_qty}
              </p>

              <div className="flex justify-between items-center mb-4">
                <span className="text-xl font-bold text-green-400">
                  R$ {product.price}
                </span>
                <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded-full">
                  {product.category}
                </span>
              </div>

              <button
                onClick={() => addToCart(product)}
                disabled={product.stock_qty === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded 
                           disabled:bg-gray-600 disabled:cursor-not-allowed"
              >
                {product.stock_qty === 0 ? 'Esgotado' : 'Adicionar ao Carrinho'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}