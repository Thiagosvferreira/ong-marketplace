import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { ProductsModule } from 'src/products/products.module'; // <-- IMPORTA O PRODUCTS

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem]), // <-- ADICIONA O OrderItem
    ProductsModule, // <-- ADICIONA O ProductsModule
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}