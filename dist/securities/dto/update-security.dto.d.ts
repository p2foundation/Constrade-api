import { CreateSecurityDto } from './create-security.dto';
declare const UpdateSecurityDto_base: import("@nestjs/common").Type<Partial<CreateSecurityDto>>;
export declare class UpdateSecurityDto extends UpdateSecurityDto_base {
    sector?: string;
    prospectusUrl?: string;
    isActive?: boolean;
}
export {};
