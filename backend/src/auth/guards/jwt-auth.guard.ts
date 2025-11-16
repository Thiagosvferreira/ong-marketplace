import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Isto diz ao NestJS para usar a "estratégia" de JWT
// (o "leitor de crachá") que já criámos antes.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}