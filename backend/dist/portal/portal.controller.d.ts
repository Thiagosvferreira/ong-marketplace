import { PortalService } from './portal.service';
import { Response } from 'express';
export declare class PortalController {
    private portalService;
    constructor(portalService: PortalService);
    getProducts(category: string, price_min: number, price_max: number, page?: number, limit?: number): Promise<import("../products/entities/product.entity").Product[]>;
    search(query: string, res: Response): Promise<Response<any, Record<string, any>>>;
}
