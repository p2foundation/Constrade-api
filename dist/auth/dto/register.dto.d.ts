import { AccountType } from '@prisma/client';
export declare class RegisterDto {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    organizationName?: string;
    registrationNumber?: string;
    jobTitle?: string;
    department?: string;
    phone?: string;
    dateOfBirth?: string;
    ghanaCardNumber?: string;
    tinNumber?: string;
    bvnNumber?: string;
    accountType: AccountType;
}
