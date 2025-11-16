import { Injectable, Logger } from '@nestjs/common'; // <-- O Logger padrão do NestJS
import { ProductsService } from 'src/products/products.service';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Interface para definir a "forma" dos nossos filtros
export interface CatalogFilters {
  category?: string;
  price_min?: number;
  price_max?: number;
  page?: number;
  limit?: number;
  keywords?: string; // Para a busca de texto
}

// Estrutura da resposta da AI que esperamos
interface AiFilters {
  category: string | null;
  price_max: number | null;
  price_min: number | null;
  keywords: string | null;
}

@Injectable()
export class PortalService {
  // USA O LOGGER INJETADO (o Pino, por baixo dos panos)
  private readonly logger = new Logger(PortalService.name);
  private genAI: GoogleGenerativeAI;
  private aiSearchTimeoutMs = 3000;

  constructor(
    private productsService: ProductsService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    } else {
      this.logger.warn('GEMINI_API_KEY is not set. AI Search will always use fallback.');
    }
  }

  // Busca manual (como antes)
  async getPublicCatalog(filters: CatalogFilters) {
    return this.productsService.findAllPublic(filters);
  }

  // Nova Busca AI
  async aiSearch(query: string) {
    let aiFilters: AiFilters | null = null;
    let fallbackApplied = false;

    if (!this.genAI) {
      this.logger.warn('AI Service not available. Applying fallback.');
      fallbackApplied = true;
    } else {
      try {
        const aiPromise = this.callAi(query);
        const timeoutPromise = new Promise<null>((resolve) =>
          setTimeout(() => resolve(null), this.aiSearchTimeoutMs),
        );

        const result = await Promise.race([aiPromise, timeoutPromise]);

        if (result === null) {
          this.logger.warn(`AI Search for "${query}" timed out. Applying fallback.`);
          fallbackApplied = true;
        } else {
          this.logger.log(`AI Search for "${query}" successful.`);
          aiFilters = result;
        }
      } catch (error) {
        this.logger.error(`AI Search for "${query}" failed: ${error.message}. Applying fallback.`);
        fallbackApplied = true;
      }
    }
    
    // --- LOG ESPECIAL (REQUISITO DO DESAFIO) ---
    this.logger.log(
      {
        context: 'AISearch', // Contexto especial
        input_text: query,
        generated_filters: aiFilters,
        ai_success: !fallbackApplied,
        fallback_applied: fallbackApplied,
      },
      'AI Search Processed', // Mensagem do Log
    );
    // --- FIM DO LOG ESPECIAL ---

    let products = [];
    if (fallbackApplied) {
      products = await this.productsService.searchByText(query);
    } else {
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

  // --- Funções Auxiliares ---

  private async callAi(query: string): Promise<AiFilters | null> {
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
      return JSON.parse(jsonMatch[0]) as AiFilters;
    }
    return null;
  }

  private formatInterpretation(filters: AiFilters): string {
    const parts = [];
    if (filters.category) parts.push(`Categoria=${filters.category}`);
    if (filters.keywords) parts.push(`Termos=${filters.keywords}`);
    if (filters.price_min) parts.push(`Preço ≥ ${filters.price_min}`);
    if (filters.price_max) parts.push(`Preço ≤ ${filters.price_max}`);
    return parts.length > 0 ? parts.join('; ') : 'Todos os produtos';
  }
}