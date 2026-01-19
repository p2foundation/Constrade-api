import { ConfigService } from '@nestjs/config';
export interface SftpConfig {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: Buffer;
    uploadPath: string;
}
export interface UploadResult {
    success: boolean;
    fileName: string;
    remotePath: string;
    uploadedAt: Date;
    fileSize: number;
    error?: string;
}
export declare class SftpService {
    private readonly configService;
    private readonly logger;
    private readonly config;
    private readonly isConfigured;
    constructor(configService: ConfigService);
    isAvailable(): boolean;
    uploadCsdFile(fileName: string, fileBuffer: Buffer, batchId: string): Promise<UploadResult>;
    listFiles(remotePath?: string): Promise<Array<{
        name: string;
        size: number;
        modifyTime: Date;
    }>>;
    downloadFile(remotePath: string): Promise<Buffer | null>;
    testConnection(): Promise<{
        success: boolean;
        message: string;
    }>;
    generateFileName(batchId: string, date?: Date): string;
}
