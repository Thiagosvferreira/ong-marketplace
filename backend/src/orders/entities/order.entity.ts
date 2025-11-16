import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { OrderItem } from './order-item.entity'; // Vamos criar este arquivo a seguir

@Entity('orders') // Mapeia para a tabela 'orders' que criamos no init.sql
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // No MVP, não temos login de cliente, então salvamos os dados
  @Column({ name: 'customer_name' })
  customer_name: string;

  @Column({ name: 'customer_email' })
  customer_email: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total_price: number;

  @Column()
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  // Um Pedido (Order) tem muitos Itens (OrderItems)
  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true, // Se criarmos um pedido e dermos "save", ele salva os itens junto
  })
  items: OrderItem[];
}