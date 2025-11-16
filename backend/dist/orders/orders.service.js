"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var OrdersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("./entities/order.entity");
const order_item_entity_1 = require("./entities/order-item.entity");
const product_entity_1 = require("../products/entities/product.entity");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
let OrdersService = OrdersService_1 = class OrdersService {
    constructor(ordersRepository, productsRepository, entityManager, ordersQueue) {
        this.ordersRepository = ordersRepository;
        this.productsRepository = productsRepository;
        this.entityManager = entityManager;
        this.ordersQueue = ordersQueue;
        this.logger = new common_1.Logger(OrdersService_1.name);
    }
    async create(createOrderDto) {
        const { customer_name, customer_email, cart } = createOrderDto;
        if (!cart || cart.length === 0) {
            throw new common_1.BadRequestException('O carrinho não pode estar vazio');
        }
        const savedOrder = await this.entityManager.transaction(async (manager) => {
            this.logger.log('Iniciando transação de novo pedido...');
            const productIds = cart.map((item) => item.productId);
            const productsInDb = await manager.find(product_entity_1.Product, {
                where: { id: (0, typeorm_2.In)(productIds) },
                lock: { mode: 'pessimistic_write' },
            });
            const productsMap = new Map(productsInDb.map((p) => [p.id, p]));
            let total_price = 0;
            const orderItems = [];
            for (const item of cart) {
                const product = productsMap.get(item.productId);
                if (!product) {
                    throw new common_1.BadRequestException(`Produto com ID ${item.productId} não encontrado.`);
                }
                if (product.stock_qty < item.quantity) {
                    throw new common_1.BadRequestException(`Estoque insuficiente para ${product.name}. Disponível: ${product.stock_qty}`);
                }
                total_price += product.price * item.quantity;
                const newOrderItem = manager.create(order_item_entity_1.OrderItem, {
                    product_id: product.id,
                    organization_id: product.organization_id,
                    quantity: item.quantity,
                    price_at_purchase: product.price,
                });
                orderItems.push(newOrderItem);
            }
            const newOrder = manager.create(order_entity_1.Order, {
                customer_name,
                customer_email,
                status: 'PENDING',
                total_price,
                items: orderItems,
            });
            const order = await manager.save(newOrder);
            this.logger.log(`Pedido ${order.id} salvo, aguardando baixa de estoque.`);
            for (const item of cart) {
                await manager.decrement(product_entity_1.Product, { id: item.productId }, 'stock_qty', item.quantity);
            }
            this.logger.log(`Baixa de estoque concluída. Commitando transação.`);
            return order;
        });
        this.logger.log(`Adicionando Job para o Pedido ${savedOrder.id} à fila "orders".`);
        await this.ordersQueue.add('process-payment', { orderId: savedOrder.id }, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 1000 },
        });
        return savedOrder;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = OrdersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(3, (0, bullmq_1.InjectQueue)('orders')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.EntityManager,
        bullmq_2.Queue])
], OrdersService);
//# sourceMappingURL=orders.service.js.map