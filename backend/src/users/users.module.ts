import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity'; // Importa a entidade

@Module({
  // Importa o TypeOrmModule.forFeature
  // Isto "injeta" o repositório da entidade User
  // neste módulo, tornando-o disponível para o UsersService.
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  // Exporta o UsersService para que o AuthModule o possa usar
  exports: [UsersService],
})
export class UsersModule {}