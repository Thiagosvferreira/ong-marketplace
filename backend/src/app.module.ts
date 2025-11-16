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
import { LoggerModule } from 'nestjs-pino'; // <-- CORRIGIDO

@Module({
  imports: [
    // 1. Módulo de Logger (JSON estruturado)
    LoggerModule.forRoot({ // <-- CORRIGIDO
      pinoHttp: {
        transport: {
          target: 'pino-pretty', // Formata o log para ficar legível no terminal
          options: {
            singleLine: true,
            colorize: true,
            translateTime: 'SYS:dd/mm/yyyy HH:MM:ss',
          },
        },
        // Define quais informações queremos no log de cada requisição
        serializers: {
          req(req) {
            req.body = '... (body omitted) ...'; // Omitir o body para não vazar senhas
            return req;
          },
        },
        customProps: (req, res) => ({
          context: 'HTTP',
        }),
      },
    }),

    // 2. Módulo de Configuração (lê o .env)
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 3. Módulo de Conexão com o Banco (TypeORM)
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

    // 4. Nossos Módulos de Funcionalidade
    ProductsModule,
    AuthModule,
    UsersModule,
    PortalModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}