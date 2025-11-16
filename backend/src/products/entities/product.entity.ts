import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// @Entity('products') diz ao TypeORM que esta classe
// representa a tabela 'products' do seu banco de dados.
@Entity('products')
export class Product {
  // @PrimaryGeneratedColumn('uuid') diz que a coluna 'id'
  // é a chave primária e é um UUID gerado automaticamente.
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // @Column() mapeia esta propriedade para uma coluna com o mesmo nome.
  @Column()
  name: string;

  // { type: 'text', nullable: true } diz que é um campo de texto
  // longo e que pode ser nulo (opcional).
  @Column({ type: 'text', nullable: true })
  description: string;

  // Mapeamento especial para 'decimal'
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column()
  category: string;

  // { name: '...' } é usado quando o nome da coluna no
  // banco (snake_case) é diferente da propriedade (camelCase).
  @Column({ name: 'image_url', nullable: true })
  image_url: string; // Vamos manter snake_case por simplicidade e velocidade

  @Column()
  stock_qty: number; // Idem

  @Column()
  weight_grams: number; // Idem

  @Column()
  organization_id: string; // Idem
}