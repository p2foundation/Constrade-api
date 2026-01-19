export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RegisterDto {
    email: string;
    password: string;
    accountType: string;
    title?: string;
    firstName?: string;
    lastName?: string;
    organizationName?: string;
    phone?: string;
}
export declare class ForgotPasswordDto {
    email: string;
}
export declare class ResetPasswordDto {
    token: string;
    newPassword: string;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}
export declare class VerifyEmailDto {
    token: string;
}
export declare class RegisterResponseDto {
    message: string;
    accessToken?: string;
    refreshToken?: string;
}
export declare class AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        firstName?: string;
        lastName?: string;
        accountType: string;
        isEmailVerified: boolean;
        isKycVerified: boolean;
        status: string;
    };
    expiresAt: Date;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
export declare class UserDto {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    accountType: string;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    isKycVerified: boolean;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}
