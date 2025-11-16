import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config'; // <-- 1. IMPORTAR O CONFIGSERVICE

// Define como será o "payload" (o conteúdo) do nosso token
export interface JwtPayload {
  sub: string; // 'sub' (subject) é o ID do usuário
  email: string;
  organization_id: string; // CRÍTICO para o Multi-Tenancy
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  // 2. INJETAR O CONFIGSERVICE NO CONSTRUTOR
  constructor(private configService: ConfigService) {
    super({
      // Diz ao Passport para extrair o token do cabeçalho "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // 3. LER O SEGREDO DO .ENV (A CORREÇÃO)
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  // Esta função é chamada DEPOIS que o token é validado.
  // Ela injeta o 'payload' em todas as requisições (no 'request.user')
  async validate(payload: JwtPayload) {
    if (!payload) {
      throw new UnauthorizedException();
    }
    // O que retornarmos aqui será injetado no 'request.user'
    return {
      userId: payload.sub,
      email: payload.email,
      organizationId: payload.organization_id, // A parte mais importante
    };
  }
}