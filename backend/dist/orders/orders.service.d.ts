import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { ProductsService } from 'src/products/products.service';
export declare class OrdersService {
    private ordersRepository;
    private productsService;
    constructor(ordersRepository: Repository<Order>, productsService: ProductsService);
    create(createOrderDto: CreateOrderDto): Promise<Order>;
}
