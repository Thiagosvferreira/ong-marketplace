"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcryptjs");
let AuthService = class AuthService {
    constructor(usersService, jwtService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
    }
    async validateUser(email, pass) {
        console.log('--- DENTRO DO VALIDATEUSER ---');
        const user = await this.usersService.findOneByEmail(email);
        console.log('UTILIZADOR ENCONTRADO:', user);
        if (!user) {
            console.log('Erro: Utilizador não encontrado');
            throw new common_1.UnauthorizedException('Credenciais inválidas');
        }
        const isPasswordMatching = await bcrypt.compare(pass, user.password_hash);
        console.log('SENHA CORRESPONDE:', isPasswordMatching);
        if (user && isPasswordMatching) {
            const { password_hash, ...result } = user;
            return result;
        }
        console.log('Erro: Senha não corresponde');
        throw new common_1.UnauthorizedException('Credenciais inválidas');
    }
    async login(user) {
        const payload = {
            email: user.email,
            sub: user.id,
            organization_id: user.organization_id,
        };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map