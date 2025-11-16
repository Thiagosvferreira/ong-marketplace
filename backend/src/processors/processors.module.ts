import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { OrderProcessor } from './order.processor'; // <-- Vamos criar este ficheiro a seguir

@Module({
  imports: [
    // Regista a fila "orders" para este módulo a poder "ouvir"
    BullModule.registerQueue({
      name: 'orders', // O nome da fila
    }),
  ],
  // O OrderProcessor é o "Worker"
  providers: [OrderProcessor],
})
export class ProcessorsModule {}