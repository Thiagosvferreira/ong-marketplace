/* eslint-disable @next/next/no-img-element */

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  image_url: string;
  stock_qty: number;
}

async function getProducts(): Promise<Product[]> {
  try {
    // Frontend (Docker) -> Backend (Docker)
    // Usamos o nome do serviço 'backend'
    const res = await fetch('http://backend:3000/portal/products', {
      cache: 'no-store', 
    });
    if (!res.ok) {
      throw new Error('Falha ao buscar produtos');
    }
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export default async function HomePage() {
  const products = await getProducts();

  return (
    <main className="container mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8 text-white">
        Marketplace das ONGs
      </h1>

      {products.length === 0 && (
        <p className="text-red-400">
          Não foi possível carregar os produtos. Verifique se o backend está
          rodando e se o CORS foi habilitado (no main.ts).
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-gray-800 rounded-lg shadow-lg overflow-hidden"
          >
            <img
              src={product.image_url || 'https://via.placeholder.com/400x200'}
              alt={product.name}
              className="w-full h-48 object-cover"
            />
            
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-white mb-2">
                {product.name}
              </h2>
              <p className="text-gray-400 text-sm mb-4">
                {product.description}
              </p>
              
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-green-400">
                  R$ {product.price}
                </span>
                <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded-full">
                  {product.category}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}