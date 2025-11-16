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
var PortalService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PortalService = void 0;
const common_1 = require("@nestjs/common");
const products_service_1 = require("../products/products.service");
const config_1 = require("@nestjs/config");
const generative_ai_1 = require("@google/generative-ai");
let PortalService = PortalService_1 = class PortalService {
    constructor(productsService, configService) {
        this.productsService = productsService;
        this.configService = configService;
        this.logger = new common_1.Logger(PortalService_1.name);
        this.aiSearchTimeoutMs = 3000;
        const apiKey = this.configService.get('GEMINI_API_KEY');
        if (apiKey) {
            this.genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        }
        else {
            this.logger.warn('GEMINI_API_KEY is not set. AI Search will always use fallback.');
        }
    }
    async getPublicCatalog(filters) {
        return this.productsService.findAllPublic(filters);
    }
    async aiSearch(query) {
        let aiFilters = null;
        let fallbackApplied = false;
        if (!this.genAI) {
            this.logger.warn('AI Service not available. Applying fallback.');
            fallbackApplied = true;
        }
        else {
            try {
                const aiPromise = this.callAi(query);
                const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), this.aiSearchTimeoutMs));
                const result = await Promise.race([aiPromise, timeoutPromise]);
                if (result === null) {
                    this.logger.warn(`AI Search for "${query}" timed out. Applying fallback.`);
                    fallbackApplied = true;
                }
                else {
                    this.logger.log(`AI Search for "${query}" successful.`);
                    aiFilters = result;
                }
            }
            catch (error) {
                this.logger.error(`AI Search for "${query}" failed: ${error.message}. Applying fallback.`);
                fallbackApplied = true;
            }
        }
        this.logger.log({
            context: 'AISearch',
            input_text: query,
            generated_filters: aiFilters,
            ai_success: !fallbackApplied,
            fallback_applied: fallbackApplied,
        }, 'AI Search Processed');
        let products = [];
        if (fallbackApplied) {
            products = await this.productsService.searchByText(query);
        }
        else {
            products = await this.productsService.findAllPublic({
                category: aiFilters?.category,
                price_min: aiFilters?.price_min,
                price_max: aiFilters?.price_max,
                keywords: aiFilters?.keywords,
            });
        }
        return {
            interpretation: fallbackApplied
                ? `Fallback: Buscando por "${query}"`
                : `Resultados para: ${this.formatInterpretation(aiFilters)}`,
            ai_success: !fallbackApplied,
            fallback_applied: fallbackApplied,
            data: products,
        };
    }
    async callAi(query) {
        const model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
        const prompt = `
      Converta a busca do usuário em um JSON com os campos: "category", "price_min", "price_max", "keywords".
      Use null se o campo não for mencionado.
      Exemplos:
      - "doces até 50 reais" -> {"category": "Alimentos", "price_min": null, "price_max": 50, "keywords": "doces"}
      - "vasos de cerâmica" -> {"category": "Decoração", "price_min": null, "price_max": null, "keywords": "vaso cerâmica"}
      - "produtos acima de 100" -> {"category": null, "price_min": 100, "price_max": null, "keywords": null}
      - "geleias" -> {"category": "Alimentos", "price_min": null, "price_max": null, "keywords": "geleia"}

      Extraia APENAS o JSON da sua resposta.
      Query do usuário: "${query}"
    `;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const jsonMatch = text.match(/\{.*\}/s);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return null;
    }
    formatInterpretation(filters) {
        const parts = [];
        if (filters.category)
            parts.push(`Categoria=${filters.category}`);
        if (filters.keywords)
            parts.push(`Termos=${filters.keywords}`);
        if (filters.price_min)
            parts.push(`Preço ≥ ${filters.price_min}`);
        if (filters.price_max)
            parts.push(`Preço ≤ ${filters.price_max}`);
        return parts.length > 0 ? parts.join('; ') : 'Todos os produtos';
    }
};
exports.PortalService = PortalService;
exports.PortalService = PortalService = PortalService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [products_service_1.ProductsService,
        config_1.ConfigService])
], PortalService);
//# sourceMappingURL=portal.service.js.map