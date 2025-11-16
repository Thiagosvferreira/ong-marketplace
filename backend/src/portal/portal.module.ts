import { Module } from '@nestjs/common';
import { PortalController } from './portal.controller';
import { PortalService } from './portal.service';
import { ProductsModule } from 'src/products/products.module';
import { ConfigModule } from '@nestjs/config'; // <-- LINHA ADICIONADA

@Module({
  imports: [
    ProductsModule,
    ConfigModule, // <-- LINHA ADICIONADA
  ],
  controllers: [PortalController],
  providers: [PortalService],
})
export class PortalModule {}