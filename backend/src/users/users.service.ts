import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
// import { CreateUserDto } from './dto/create-user.dto';
// import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  // Injeção de Dependência: Pede ao TypeORM o "repositório"
  // para a tabela 'User'.
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) { }

  // Este é o método que o AuthService vai precisar
  async findOneByEmail(email: string): Promise<User | undefined> {
    return this.usersRepository.findOne({
      where: { email: email },
    });
  }

  // O resto do CRUD que o Nest gerou (não vamos usar agora)
  create(/* createUserDto: CreateUserDto */) {
    return 'This action adds a new user';
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: string) {
    return `This action returns a #${id} user`;
  }

  update(id: string /* updateUserDto: UpdateUserDto */) {
    return `This action updates a #${id} user`;
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }
}