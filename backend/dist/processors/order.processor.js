"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var OrderProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let OrderProcessor = OrderProcessor_1 = class OrderProcessor extends bullmq_1.WorkerHost {
    constructor() {
        super(...arguments);
        this.logger = new common_1.Logger(OrderProcessor_1.name);
    }
    async process(job) {
        this.logger.log(`Processando job ${job.id} (Pedido ${job.data.orderId})...`);
        try {
            this.logger.log(`[Job ${job.id}] Simulando chamada ao gateway de pagamento...`);
            await sleep(3000);
            if (Math.random() < 0.1) {
                throw new Error('Gateway de pagamento falhou (simulado)');
            }
            this.logger.log(`[Job ${job.id}] Pagamento APROVADO.`);
            this.logger.log(`[Job ${job.id}] Enviando notificação para a ONG...`);
            await sleep(500);
            this.logger.log(`[Job ${job.id}] Enviando e-mail para o cliente...`);
            await sleep(500);
            this.logger.log(`Job ${job.id} concluído com sucesso.`);
            return { success: true };
        }
        catch (error) {
            this.logger.error(`[Job ${job.id}] Falhou: ${error.message}`);
            throw error;
        }
    }
};
exports.OrderProcessor = OrderProcessor;
exports.OrderProcessor = OrderProcessor = OrderProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('orders')
], OrderProcessor);
//# sourceMappingURL=order.processor.js.map