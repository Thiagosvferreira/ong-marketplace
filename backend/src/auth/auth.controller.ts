import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth') // Define o prefixo da rota para /auth
export class AuthController {
  constructor(private authService: AuthService) {}

  // Define o endpoint para POST /auth/login
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    // 1. Tenta validar o utilizador
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );

    // Se o validateUser não disparou um erro, o utilizador é válido
    // 2. Gera o token
    return this.authService.login(user);
  }
}