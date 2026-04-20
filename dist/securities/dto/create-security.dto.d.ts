import { SecurityType } from '@prisma/client';
export declare class CreateSecurityDto {
    name: string;
    code: string;
    sector?: string;
    prospectusUrl?: string;
    type: SecurityType;
    issueDate: Date;
    maturityDate: Date;
    couponRate?: number;
    faceValue: number;
    minDenomination: number;
    description?: string;
}
