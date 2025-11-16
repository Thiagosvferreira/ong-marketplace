import { Order } from './order.entity';
export declare class OrderItem {
    id: string;
    order: Order;
    product_id: string;
    organization_id: string;
    quantity: number;
    price_at_purchase: number;
}
