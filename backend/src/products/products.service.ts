import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, Between, MoreThanOrEqual, LessThanOrEqual, ILike, In } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CatalogFilters } from 'src/portal/portal.service';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  // --- CREATE (Seguro) ---
  create(createProductDto: CreateProductDto, organizationId: string) {
    const newProduct = this.productsRepository.create({
      ...createProductDto,
      organization_id: organizationId,
    });
    return this.productsRepository.save(newProduct);
  }

  // --- READ ALL (Seguro - Para a Área da ONG) ---
  findAll(organizationId: string) {
    return this.productsRepository.find({
      where: { organization_id: organizationId },
    });
  }

  // --- READ ALL (Público - Com Filtros e Paginação) ---
  findAllPublic(filters: CatalogFilters) {
    const { page = 1, limit = 10, category, price_min, price_max, keywords } = filters;

    const skip = (page - 1) * limit;
    const options: FindManyOptions<Product> = {
      skip: skip,
      take: limit,
      where: {},
    };

    if (category) {
      options.where['category'] = category;
    }
    
    // Se a AI mandar keywords, usa a busca de texto simples (ou FTS)
    if (keywords) {
      // (Vamos deixar o findAllPublic usar o ILIKE simples por agora)
      options.where['name'] = ILike(`%${keywords}%`);
    }

    if (price_min && price_max) {
      options.where['price'] = Between(price_min, price_max);
    } else if (price_min) {
      options.where['price'] = MoreThanOrEqual(price_min);
    } else if (price_max) {
      options.where['price'] = LessThanOrEqual(price_max);
    }

    return this.productsRepository.find(options);
  }
  
  // --- MÉTODO PARA O CARRINHO ---
  findProductsByIds(ids: string[]): Promise<Product[]> {
    return this.productsRepository.find({
      where: { id: In(ids) },
    });
  }

  // --- FALLBACK DE BUSCA (ATUALIZADO PARA FTS) ---
  searchByText(text: string) {
    this.logger.log(`Executing ADVANCED Full-Text Search (FTS) for: "${text}"`);

    // 1. Converte a busca (ex: "vaso cerâmica") para o formato do FTS (ex: 'vaso' & 'cerâmica')
    const formattedQuery = text.trim().split(' ').join(' & ');

    // 2. Usa o "raw" do TypeORM para usar os operadores do Postgres
    return this.productsRepository
      .createQueryBuilder('product')
      .where("product.search_vector @@ to_tsquery('portuguese', :query)", {
        query: formattedQuery,
      })
      .take(20)
      .getMany(); // .getMany() executa a query e retorna as entidades Product
  }

  // --- READ ONE (Inseguro por enquanto) ---
  findOne(id: string) {
    return `This action returns a #${id} product`;
  }

  // --- UPDATE (Seguro) ---
  async update(
    id: string,
    organizationId: string,
    updateProductDto: UpdateProductDto,
  ) {
    const result = await this.productsRepository.update(
      { id: id, organization_id: organizationId },
      updateProductDto,
    );

    if (result.affected === 0) {
      throw new NotFoundException('Produto não encontrado ou não pertence à organização');
    }
    return this.productsRepository.findOne({ where: { id: id } });
  }

  // --- DELETE (Seguro) ---
  async remove(id: string, organizationId: string) {
    const result = await this.productsRepository.delete({
      id: id,
      organization_id: organizationId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Produto não encontrado ou não pertence à organização');
    }
  }
}