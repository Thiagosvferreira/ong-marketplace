import { Controller, Get, Query, Res } from '@nestjs/common';
import { PortalService } from './portal.service';
import { Response } from 'express'; // Importa o Response

@Controller('portal')
export class PortalController {
  constructor(private portalService: PortalService) {}

  // Rota de Filtros Manuais (como antes)
  @Get('products')
  getProducts(
    @Query('category') category: string,
    @Query('price_min') price_min: number,
    @Query('price_max') price_max: number,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.portalService.getPublicCatalog({
      category,
      price_min,
      price_max,
      page,
      limit,
    });
  }

  // Rota de Busca Inteligente (NOVA)
  @Get('search')
  async search(
    @Query('q') query: string, // Pega a busca (ex: ?q=doces até 50 reais)
    @Res() res: Response, // Injeta o objeto de Resposta do Express
  ) {
    if (!query) {
      return res.status(400).send({ message: 'Query parameter "q" is required.' });
    }

    const result = await this.portalService.aiSearch(query);

    // Retorna o resultado completo (incluindo a interpretação)
    return res.status(200).json(result);
  }
}