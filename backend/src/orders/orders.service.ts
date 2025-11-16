import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager, In } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Product } from 'src/products/entities/product.entity';
import { InjectQueue } from '@nestjs/bullmq'; // <-- 1. IMPORTAR
import { Queue } from 'bullmq'; // <-- 1. IMPORTAR

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,

    private entityManager: EntityManager,

    // 2. Injeta a fila "orders"
    @InjectQueue('orders') 
    private ordersQueue: Queue,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const { customer_name, customer_email, cart } = createOrderDto;

    if (!cart || cart.length === 0) {
      throw new BadRequestException('O carrinho não pode estar vazio');
    }

    // --- Início da Transação ---
    const savedOrder = await this.entityManager.transaction(async (manager) => {
      this.logger.log('Iniciando transação de novo pedido...');

      const productIds = cart.map((item) => item.productId);
      const productsInDb = await manager.find(Product, {
        where: { id: In(productIds) },
        lock: { mode: 'pessimistic_write' },
      });

      const productsMap = new Map(productsInDb.map((p) => [p.id, p]));
      let total_price = 0;
      const orderItems: OrderItem[] = [];

      for (const item of cart) {
        const product = productsMap.get(item.productId);

        if (!product) {
          throw new BadRequestException(`Produto com ID ${item.productId} não encontrado.`);
        }

        if (product.stock_qty < item.quantity) {
          throw new BadRequestException(
            `Estoque insuficiente para ${product.name}. Disponível: ${product.stock_qty}`,
          );
        }

        total_price += product.price * item.quantity;

        const newOrderItem = manager.create(OrderItem, {
          product_id: product.id,
          organization_id: product.organization_id,
          quantity: item.quantity,
          price_at_purchase: product.price,
        });
        orderItems.push(newOrderItem);
      }

      const newOrder = manager.create(Order, {
        customer_name,
        customer_email,
        status: 'PENDING', // O pedido começa PENDENTE
        total_price,
        items: orderItems,
      });

      const order = await manager.save(newOrder);
      this.logger.log(`Pedido ${order.id} salvo, aguardando baixa de estoque.`);

      for (const item of cart) {
        await manager.decrement(
          Product,
          { id: item.productId },
          'stock_qty',
          item.quantity,
        );
      }

      this.logger.log(`Baixa de estoque concluída. Commitando transação.`);
      return order; // Retorna o pedido salvo
    });
    // --- Fim da Transação ---

    // 3. ADICIONA O "BILHETE" À FILA (DEPOIS DA TRANSAÇÃO)
    this.logger.log(`Adicionando Job para o Pedido ${savedOrder.id} à fila "orders".`);
    await this.ordersQueue.add(
      'process-payment', // Nome do tipo de job
      { orderId: savedOrder.id }, // O "bilhete" (dados)
      { 
        attempts: 3, // Tenta 3 vezes se falhar
        backoff: { type: 'exponential', delay: 1000 }, // Espera 1s, 2s, 4s...
      }
    );

    // 4. Retorna para o cliente IMEDIATAMENTE
    return savedOrder;
  }
}