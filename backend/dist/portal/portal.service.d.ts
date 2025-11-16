import { ProductsService } from 'src/products/products.service';
import { ConfigService } from '@nestjs/config';
export interface CatalogFilters {
    category?: string;
    price_min?: number;
    price_max?: number;
    page?: number;
    limit?: number;
    keywords?: string;
}
export declare class PortalService {
    private productsService;
    private configService;
    private readonly logger;
    private genAI;
    private aiSearchTimeoutMs;
    constructor(productsService: ProductsService, configService: ConfigService);
    getPublicCatalog(filters: CatalogFilters): Promise<import("../products/entities/product.entity").Product[]>;
    aiSearch(query: string): Promise<{
        interpretation: string;
        ai_success: boolean;
        fallback_applied: boolean;
        data: any[];
    }>;
    private callAi;
    private formatInterpretation;
}
