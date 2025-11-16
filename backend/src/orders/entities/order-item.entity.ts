import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('order_items') // Mapeia para a tabela 'order_items'
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.items)
  @JoinColumn({ name: 'order_id' }) // Chave estrangeira
  order: Order;

  @Column({ name: 'product_id' }) // UUID do produto
  product_id: string;

  @Column({ name: 'organization_id' }) // UUID da ONG
  organization_id: string;

  @Column()
  quantity: number;

  @Column({ name: 'price_at_purchase', type: 'decimal', precision: 10, scale: 2 })
  price_at_purchase: number; // Preço "congelado" no momento da compra
}