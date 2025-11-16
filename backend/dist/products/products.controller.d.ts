import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
interface RequestWithUser extends Request {
    user: {
        userId: string;
        email: string;
        organizationId: string;
    };
}
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(createProductDto: CreateProductDto, req: RequestWithUser): Promise<import("./entities/product.entity").Product>;
    findAll(req: RequestWithUser): Promise<import("./entities/product.entity").Product[]>;
    findOne(id: string): string;
    update(id: string, updateProductDto: UpdateProductDto, req: RequestWithUser): Promise<import("./entities/product.entity").Product>;
    remove(id: string, req: RequestWithUser): Promise<void>;
}
export {};
