// DTO para um item individual no carrinho
class CartItemDto {
  productId: string;
  quantity: number;
}

// DTO para o pedido completo
export class CreateOrderDto {
  customer_name: string;
  customer_email: string;
  
  // O carrinho é um array de itens
  cart: CartItemDto[];
}