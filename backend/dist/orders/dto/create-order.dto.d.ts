declare class CartItemDto {
    productId: string;
    quantity: number;
}
export declare class CreateOrderDto {
    customer_name: string;
    customer_email: string;
    cart: CartItemDto[];
}
export {};
