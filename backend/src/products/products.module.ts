import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product])], // <-- Este módulo "possui" o Product
  controllers: [ProductsController],
  providers: [ProductsService],
  // Exporta o serviço E o TypeOrmModule para outros módulos usarem
  exports: [ProductsService, TypeOrmModule], // <-- MUDANÇA CRÍTICA
})
export class ProductsModule {}