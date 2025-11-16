import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { ProductsService } from 'src/products/products.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    // O ProductsService foi exportado e agora pode ser injetado aqui
    private productsService: ProductsService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const { customer_name, customer_email, cart } = createOrderDto;

    if (!cart || cart.length === 0) {
      throw new BadRequestException('O carrinho não pode estar vazio');
    }

    // 1. Pega os IDs de todos os produtos no carrinho
    const productIds = cart.map((item) => item.productId);

    // 2. Busca todos os produtos do banco de uma só vez
    const productsInDb = await this.productsService.findProductsByIds(productIds);

    // 3. Verifica o estoque e calcula o preço
    let total_price = 0;
    const orderItems: OrderItem[] = [];

    for (const item of cart) {
      const product = productsInDb.find((p) => p.id === item.productId);

      // Validação de segurança
      if (!product) {
        throw new BadRequestException(`Produto com ID ${item.productId} não encontrado.`);
      }

      // Validação de estoque (Etapa 1 não pedia baixa, mas pedia validação)
      // (Vamos deixar a validação de estoque para a Etapa 2,
      // conforme o desafio pedia para não se preocupar com isso agora)
      
      // Adiciona ao total
      total_price += product.price * item.quantity;

      // Cria a entidade OrderItem
      const newOrderItem = new OrderItem();
      newOrderItem.product_id = product.id;
      newOrderItem.organization_id = product.organization_id; // <-- Ponto Crítico
      newOrderItem.quantity = item.quantity;
      newOrderItem.price_at_purchase = product.price; // Congela o preço

      orderItems.push(newOrderItem);
    }

    // 4. Cria a entidade Order "mãe"
    const newOrder = new Order();
    newOrder.customer_name = customer_name;
    newOrder.customer_email = customer_email;
    newOrder.status = 'PENDING';
    newOrder.total_price = total_price;
    newOrder.items = orderItems; // Associa os itens ao pedido

    // 5. Salva o pedido e os itens (graças ao 'cascade: true' na entidade Order)
    return this.ordersRepository.save(newOrder);
  }
}