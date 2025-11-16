import { Controller, Post, Body } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

// Este controlador é PÚBLICO (não tem o @UseGuards)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    // A rota é pública, não temos organizationId aqui
    // O service vai ter que descobrir a ONG a partir dos produtos
    return this.ordersService.create(createOrderDto);
  }
}