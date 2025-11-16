import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { JwtPayload } from './strategies/jwt.strategy';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  // Injeta os serviços que precisamos
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  /**
   * Valida um utilizador comparando a senha
   * @param email O email do utilizador
   * @param pass A senha em texto puro
   */
  async validateUser(email: string, pass: string): Promise<any> {
    
    console.log('--- DENTRO DO VALIDATEUSER ---'); // <-- ADICIONADO

    // 1. Encontra o utilizador pelo email
    const user = await this.usersService.findOneByEmail(email);

    console.log('UTILIZADOR ENCONTRADO:', user); // <-- ADICIONADO

    if (!user) {
      console.log('Erro: Utilizador não encontrado'); // <-- ADICIONADO
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // 2. Compara a senha enviada com a hash no banco
    const isPasswordMatching = await bcrypt.compare(
      pass,
      user.password_hash,
    );
    
    console.log('SENHA CORRESPONDE:', isPasswordMatching); // <-- ADICIONADO

    if (user && isPasswordMatching) {
      // Se a senha for válida, remove a hash antes de retornar
      const { password_hash, ...result } = user;
      return result;
    }

    // Se a senha for inválida
    console.log('Erro: Senha não corresponde'); // <-- ADICIONADO
    throw new UnauthorizedException('Credenciais inválidas');
  }

  /**
   * Gera um token de acesso JWT para um utilizador
   * @param user O objeto do utilizador (já validado)
   */
  async login(user: any) {
    // 3. Define o "conteúdo" (payload) do nosso token
    const payload: JwtPayload = {
      email: user.email,
      sub: user.id, // 'sub' (subject) é o ID do utilizador
      organization_id: user.organization_id, // CRÍTICO para o Multi-Tenancy!
    };

    // 4. Gera o token assinado
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}