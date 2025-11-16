// Não precisamos de 'class-validator' para o prazo de 2 dias
// Vamos apenas definir a estrutura

export class CreateProductDto {
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  stock_qty: number;
  weight_grams: number;
  // Note: O DTO *não* pede o organization_id.
  // Isso é por segurança. Vamos forçar isso no backend.
}