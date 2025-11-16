import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from 'src/users/users.module'; // <-- Importa o UsersModule

@Module({
  imports: [
    // Importa o UsersModule para que o AuthService possa usar o UsersService
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // Configura o módulo JWT
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        // Vamos ler o segredo do .env
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '1d', // Token expira em 1 dia
        },
      }),
    }),
  ],
  controllers: [AuthController], // O controlador de Auth
  // Disponibiliza o AuthService E a JwtStrategy para o NestJS
  providers: [AuthService, JwtStrategy],
  exports: [PassportModule, JwtStrategy], // Exporta para outros módulos (ex: Products)
})
export class AuthModule {}