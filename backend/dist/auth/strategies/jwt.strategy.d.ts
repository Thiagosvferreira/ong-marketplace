import { ConfigService } from '@nestjs/config';
export interface JwtPayload {
    sub: string;
    email: string;
    organization_id: string;
}
declare const JwtStrategy_base: new (...args: any) => any;
export declare class JwtStrategy extends JwtStrategy_base {
    private configService;
    constructor(configService: ConfigService);
    validate(payload: JwtPayload): Promise<{
        userId: string;
        email: string;
        organizationId: string;
    }>;
}
export {};
