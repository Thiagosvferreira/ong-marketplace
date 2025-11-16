import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CatalogFilters } from 'src/portal/portal.service';
export declare class ProductsService {
    private productsRepository;
    private readonly logger;
    constructor(productsRepository: Repository<Product>);
    create(createProductDto: CreateProductDto, organizationId: string): Promise<Product>;
    findAll(organizationId: string): Promise<Product[]>;
    findAllPublic(filters: CatalogFilters): Promise<Product[]>;
    findProductsByIds(ids: string[]): Promise<Product[]>;
    searchByText(text: string): Promise<Product[]>;
    findOne(id: string): string;
    update(id: string, organizationId: string, updateProductDto: UpdateProductDto): Promise<Product>;
    remove(id: string, organizationId: string): Promise<void>;
}
