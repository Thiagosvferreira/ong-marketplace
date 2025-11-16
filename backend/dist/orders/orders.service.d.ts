import { Repository, EntityManager } from 'typeorm';
import { Order } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Product } from 'src/products/entities/product.entity';
import { Queue } from 'bullmq';
export declare class OrdersService {
    private ordersRepository;
    private productsRepository;
    private entityManager;
    private ordersQueue;
    private readonly logger;
    constructor(ordersRepository: Repository<Order>, productsRepository: Repository<Product>, entityManager: EntityManager, ordersQueue: Queue);
    create(createOrderDto: CreateOrderDto): Promise<Order>;
}
