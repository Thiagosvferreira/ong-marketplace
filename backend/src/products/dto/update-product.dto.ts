// O '?' na frente de cada campo significa que ele é opcional.
// O usuário pode enviar só o 'price' ou só o 'name', por exemplo.

export class UpdateProductDto {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  image_url?: string;
  stock_qty?: number;
  weight_grams?: number;
}