import { UserRole, UserStatus, AccountType } from '@prisma/client';
export declare class UpdateUserDto {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    address?: string;
    city?: string;
    country?: string;
    postalCode?: string;
    organizationName?: string;
    registrationNumber?: string;
    jobTitle?: string;
    department?: string;
    ghanaCardNumber?: string;
    tinNumber?: string;
    bvnNumber?: string;
    role?: UserRole;
    accountType?: AccountType;
    status?: UserStatus;
    notes?: string;
}
