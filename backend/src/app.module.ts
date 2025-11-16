import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PortalModule } from './portal/portal.module';
import { OrdersModule } from './orders/orders.module';
import { LoggerModule } from 'nestjs-pino';
import { BullModule } from '@nestjs/bullmq'; // <-- 1. IMPORTAR O BULL
import { ProcessorsModule } from './processors/processors.module'; // <-- IMPORTAR O NOVO MÓDULO

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          target: 'pino-pretty',
          options: {
            singleLine: true,
            colorize: true,
            translateTime: 'SYS:dd/mm/yyyy HH:MM:ss',
          },
        },
        serializers: {
          req(req) {
            req.body = '... (body omitted) ...';
            return req;
          },
        },
        customProps: (req, res) => ({
          context: 'HTTP',
        }),
      },
    }),

    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // --- 2. CONFIGURAR O BULLMQ GLOBALMENTE ---
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        // Conexão com o Redis que definimos no .env
        connection: {
          host: configService.get<string>('REDIS_HOST'),
          port: configService.get<number>('REDIS_PORT'),
        },
      }),
    }),
    // --- FIM DA CONFIGURAÇÃO DO BULL ---

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false,
      }),
    }),

    // Módulos de Funcionalidade
    ProductsModule,
    AuthModule,
    UsersModule,
    PortalModule,
    OrdersModule,
    ProcessorsModule, // <-- REGISTAR O NOVO MÓDULO
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}