export declare class EncryptionUtil {
    private static readonly ALGORITHM;
    private static readonly IV_LENGTH;
    private static readonly SALT_LENGTH;
    private static readonly TAG_LENGTH;
    private static readonly KEY_LENGTH;
    private static readonly ITERATIONS;
    private static getKey;
    static encrypt(text: string): string;
    static decrypt(encryptedData: string): string;
    static hash(data: string, salt?: string): {
        hash: string;
        salt: string;
    };
    static verify(data: string, hash: string, salt: string): boolean;
    static mask(data: string, type?: 'email' | 'account' | 'phone' | 'generic'): string;
}
