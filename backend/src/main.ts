import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Usa o Logger do Pino
  app.useLogger(app.get(Logger));

  // --- LINHA ADICIONADA ---
  // Habilita o CORS, permitindo que o seu
  // frontend (que rodará no http://localhost)
  // possa fazer requisições para este backend (http://localhost:3000)
  app.enableCors({
    origin: 'http://localhost', // <-- Permite o seu frontend
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  });
  // --- FIM DA LINHA ADICIONADA ---

  await app.listen(3000);
}
bootstrap();