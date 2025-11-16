import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

// Interface para sabermos o formato do 'user' que vem no Request (Pedido)
interface RequestWithUser extends Request {
  user: {
    userId: string;
    email: string;
    organizationId: string; // <-- O CAMPO MAIS IMPORTANTE
  };
}

@Controller('products')
@UseGuards(JwtAuthGuard) // <-- APLICA O GUARDA A TODAS AS ROTAS AQUI
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED) // Retorna 201 Created
  create(
    @Body() createProductDto: CreateProductDto,
    @Req() req: RequestWithUser,
  ) {
    return this.productsService.create(
      createProductDto,
      req.user.organizationId,
    );
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.productsService.findAll(req.user.organizationId);
  }

  // AINDA NÃO IMPLEMENTAMOS O FINDONE SEGURO
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id') // Rota: PATCH /products/algum-id
  update(
    @Param('id') id: string, // Pega o 'id' da URL
    @Body() updateProductDto: UpdateProductDto, // Pega os dados do body
    @Req() req: RequestWithUser, // Pega o 'user' do token
  ) {
    // Repassa tudo para o serviço fazer a lógica de segurança
    return this.productsService.update(
      id,
      req.user.organizationId,
      updateProductDto,
    );
  }

  @Delete(':id') // Rota: DELETE /products/algum-id
  @HttpCode(HttpStatus.NO_CONTENT) // Retorna 204 No Content (sucesso, sem corpo)
  remove(
    @Param('id') id: string, // Pega o 'id' da URL
    @Req() req: RequestWithUser, // Pega o 'user' do token
  ) {
    // Repassa o ID do produto e o ID da ONG para o serviço
    return this.productsService.remove(id, req.user.organizationId);
  }
}