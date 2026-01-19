import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        firstName: string | null;
        lastName: string | null;
        phone: string | null;
        accountType: import(".prisma/client").$Enums.AccountType;
        isEmailVerified: boolean;
        isPhoneVerified: boolean;
        isKycVerified: boolean;
        status: import(".prisma/client").$Enums.UserStatus;
        role: import(".prisma/client").$Enums.UserRole;
        lastLoginAt: Date | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        firstName: string | null;
        lastName: string | null;
        organizationName: string | null;
        registrationNumber: string | null;
        jobTitle: string | null;
        department: string | null;
        phone: string | null;
        dateOfBirth: Date | null;
        ghanaCardNumber: string | null;
        tinNumber: string | null;
        bvnNumber: string | null;
        accountType: import(".prisma/client").$Enums.AccountType;
        address: string | null;
        city: string | null;
        country: string;
        postalCode: string | null;
        isEmailVerified: boolean;
        isPhoneVerified: boolean;
        isKycVerified: boolean;
        status: import(".prisma/client").$Enums.UserStatus;
        updatedAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
        lastLoginAt: Date | null;
    }>;
    updateStatus(id: string, body: {
        status: string;
    }): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        status: import(".prisma/client").$Enums.UserStatus;
    }>;
    updateRole(id: string, body: {
        role: string;
    }): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
