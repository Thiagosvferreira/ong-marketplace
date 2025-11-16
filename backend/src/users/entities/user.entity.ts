import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// @Entity('users') diz ao TypeORM que esta classe
// representa a tabela 'users' do teu banco.
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true }) // O email deve ser único
  email: string;

  // Não selecionamos a password por defeito por segurança
  @Column({ name: 'password_hash' })
  password_hash: string;

  @Column({ name: 'organization_id' })
  organization_id: string;

  // NOTA: No futuro, vamos adicionar aqui a relação com a Organização
}