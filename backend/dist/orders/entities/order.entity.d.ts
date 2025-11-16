import { OrderItem } from './order-item.entity';
export declare class Order {
    id: string;
    customer_name: string;
    customer_email: string;
    total_price: number;
    status: string;
    created_at: Date;
    items: OrderItem[];
}
