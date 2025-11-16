import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';

// Função auxiliar para simular um delay
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// @Processor('orders') diz ao BullMQ que esta classe
// vai processar trabalhos da fila "orders".
@Processor('orders')
export class OrderProcessor extends WorkerHost {
  private readonly logger = new Logger(OrderProcessor.name);

  // Esta função é chamada automaticamente para cada "bilhete" (job)
  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(`Processando job ${job.id} (Pedido ${job.data.orderId})...`);

    try {
      // --- 1. Simulação de Pagamento (LENTO) ---
      this.logger.log(`[Job ${job.id}] Simulando chamada ao gateway de pagamento...`);
      await sleep(3000); // Simula 3 segundos de espera

      // Simula uma falha aleatória (10% de chance)
      if (Math.random() < 0.1) {
        throw new Error('Gateway de pagamento falhou (simulado)');
      }
      this.logger.log(`[Job ${job.id}] Pagamento APROVADO.`);

      // (Aqui nós atualizaríamos o status do pedido no banco, ex: "PAGO")

      // --- 2. Simulação de Notificações (RÁPIDO) ---
      this.logger.log(`[Job ${job.id}] Enviando notificação para a ONG...`);
      await sleep(500);
      this.logger.log(`[Job ${job.id}] Enviando e-mail para o cliente...`);
      await sleep(500);

      this.logger.log(`Job ${job.id} concluído com sucesso.`);
      return { success: true };

    } catch (error) {
      this.logger.error(`[Job ${job.id}] Falhou: ${error.message}`);
      // Lança o erro para o BullMQ saber que falhou e tentar de novo (retry)
      throw error;
    }
  }
}