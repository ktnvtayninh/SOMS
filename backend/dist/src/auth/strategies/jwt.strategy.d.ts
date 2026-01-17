import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService, JwtPayload } from '../auth.service';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private authService;
    constructor(configService: ConfigService, authService: AuthService);
    validate(payload: JwtPayload): Promise<{
        id: string;
        isActive: boolean;
        organization: {
            id: string;
            name: string;
            orgType: import(".prisma/client").$Enums.OrgType;
        };
        fullName: string;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        orgId: string;
    }>;
}
export {};
