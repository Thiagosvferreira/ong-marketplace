"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ProductsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const product_entity_1 = require("./entities/product.entity");
let ProductsService = ProductsService_1 = class ProductsService {
    constructor(productsRepository) {
        this.productsRepository = productsRepository;
        this.logger = new common_1.Logger(ProductsService_1.name);
    }
    create(createProductDto, organizationId) {
        const newProduct = this.productsRepository.create({
            ...createProductDto,
            organization_id: organizationId,
        });
        return this.productsRepository.save(newProduct);
    }
    findAll(organizationId) {
        return this.productsRepository.find({
            where: { organization_id: organizationId },
        });
    }
    findAllPublic(filters) {
        const { page = 1, limit = 10, category, price_min, price_max, keywords } = filters;
        const skip = (page - 1) * limit;
        const options = {
            skip: skip,
            take: limit,
            where: {},
        };
        if (category) {
            options.where['category'] = category;
        }
        if (keywords) {
            options.where['name'] = (0, typeorm_2.ILike)(`%${keywords}%`);
        }
        if (price_min && price_max) {
            options.where['price'] = (0, typeorm_2.Between)(price_min, price_max);
        }
        else if (price_min) {
            options.where['price'] = (0, typeorm_2.MoreThanOrEqual)(price_min);
        }
        else if (price_max) {
            options.where['price'] = (0, typeorm_2.LessThanOrEqual)(price_max);
        }
        return this.productsRepository.find(options);
    }
    findProductsByIds(ids) {
        return this.productsRepository.find({
            where: { id: (0, typeorm_2.In)(ids) },
        });
    }
    searchByText(text) {
        this.logger.log(`Executing ADVANCED Full-Text Search (FTS) for: "${text}"`);
        const formattedQuery = text.trim().split(' ').join(' & ');
        return this.productsRepository
            .createQueryBuilder('product')
            .where("product.search_vector @@ to_tsquery('portuguese', :query)", {
            query: formattedQuery,
        })
            .take(20)
            .getMany();
    }
    findOne(id) {
        return `This action returns a #${id} product`;
    }
    async update(id, organizationId, updateProductDto) {
        const result = await this.productsRepository.update({ id: id, organization_id: organizationId }, updateProductDto);
        if (result.affected === 0) {
            throw new common_1.NotFoundException('Produto não encontrado ou não pertence à organização');
        }
        return this.productsRepository.findOne({ where: { id: id } });
    }
    async remove(id, organizationId) {
        const result = await this.productsRepository.delete({
            id: id,
            organization_id: organizationId,
        });
        if (result.affected === 0) {
            throw new common_1.NotFoundException('Produto não encontrado ou não pertence à organização');
        }
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = ProductsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProductsService);
//# sourceMappingURL=products.service.js.map