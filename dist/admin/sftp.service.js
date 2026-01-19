"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SftpService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SftpService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const Client = __importStar(require("ssh2-sftp-client"));
let SftpService = SftpService_1 = class SftpService {
    configService;
    logger = new common_1.Logger(SftpService_1.name);
    config;
    isConfigured;
    constructor(configService) {
        this.configService = configService;
        const host = this.configService.get('CSD_SFTP_HOST');
        const port = this.configService.get('CSD_SFTP_PORT', 22);
        const username = this.configService.get('CSD_SFTP_USERNAME');
        const password = this.configService.get('CSD_SFTP_PASSWORD');
        const uploadPath = this.configService.get('CSD_SFTP_UPLOAD_PATH', '/uploads');
        this.isConfigured = !!(host && username && (password || this.configService.get('CSD_SFTP_PRIVATE_KEY_PATH')));
        if (!this.isConfigured) {
            this.logger.warn('⚠️  CSD SFTP credentials not configured. File uploads will be simulated.');
            this.logger.warn('   Set CSD_SFTP_HOST, CSD_SFTP_USERNAME, and CSD_SFTP_PASSWORD environment variables.');
        }
        this.config = {
            host: host || 'sftp.csd.gov.gh',
            port,
            username: username || 'placeholder',
            password,
            uploadPath,
        };
    }
    isAvailable() {
        return this.isConfigured;
    }
    async uploadCsdFile(fileName, fileBuffer, batchId) {
        const uploadedAt = new Date();
        if (!this.isConfigured) {
            this.logger.warn(`SFTP not configured. Simulating upload of ${fileName}`);
            return {
                success: true,
                fileName,
                remotePath: `${this.config.uploadPath}/${fileName}`,
                uploadedAt,
                fileSize: fileBuffer.length,
                error: 'SIMULATED - SFTP not configured',
            };
        }
        const sftp = new Client();
        try {
            this.logger.log(`Connecting to CSD SFTP: ${this.config.host}:${this.config.port}`);
            await sftp.connect({
                host: this.config.host,
                port: this.config.port,
                username: this.config.username,
                password: this.config.password,
                privateKey: this.config.privateKey,
                readyTimeout: 30000,
            });
            this.logger.log('SFTP connection established');
            const remotePath = `${this.config.uploadPath}/${fileName}`;
            await sftp.mkdir(this.config.uploadPath, true);
            this.logger.log(`Uploading ${fileName} (${fileBuffer.length} bytes) to ${remotePath}`);
            await sftp.put(fileBuffer, remotePath);
            this.logger.log(`✅ Successfully uploaded ${fileName} to CSD SFTP`);
            return {
                success: true,
                fileName,
                remotePath,
                uploadedAt,
                fileSize: fileBuffer.length,
            };
        }
        catch (error) {
            this.logger.error(`Failed to upload ${fileName} to CSD SFTP:`, error.message);
            return {
                success: false,
                fileName,
                remotePath: `${this.config.uploadPath}/${fileName}`,
                uploadedAt,
                fileSize: fileBuffer.length,
                error: error.message,
            };
        }
        finally {
            await sftp.end();
        }
    }
    async listFiles(remotePath) {
        if (!this.isConfigured) {
            this.logger.warn('SFTP not configured. Cannot list files.');
            return [];
        }
        const sftp = new Client();
        try {
            await sftp.connect({
                host: this.config.host,
                port: this.config.port,
                username: this.config.username,
                password: this.config.password,
                privateKey: this.config.privateKey,
            });
            const path = remotePath || this.config.uploadPath;
            const files = await sftp.list(path);
            return files.map((file) => ({
                name: file.name,
                size: file.size,
                modifyTime: new Date(file.modifyTime),
            }));
        }
        catch (error) {
            this.logger.error('Failed to list SFTP files:', error.message);
            return [];
        }
        finally {
            await sftp.end();
        }
    }
    async downloadFile(remotePath) {
        if (!this.isConfigured) {
            this.logger.warn('SFTP not configured. Cannot download file.');
            return null;
        }
        const sftp = new Client();
        try {
            await sftp.connect({
                host: this.config.host,
                port: this.config.port,
                username: this.config.username,
                password: this.config.password,
                privateKey: this.config.privateKey,
            });
            const buffer = await sftp.get(remotePath);
            return buffer;
        }
        catch (error) {
            this.logger.error(`Failed to download ${remotePath}:`, error.message);
            return null;
        }
        finally {
            await sftp.end();
        }
    }
    async testConnection() {
        if (!this.isConfigured) {
            return {
                success: false,
                message: 'SFTP not configured',
            };
        }
        const sftp = new Client();
        try {
            await sftp.connect({
                host: this.config.host,
                port: this.config.port,
                username: this.config.username,
                password: this.config.password,
                privateKey: this.config.privateKey,
                readyTimeout: 10000,
            });
            await sftp.end();
            return {
                success: true,
                message: 'SFTP connection successful',
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }
    generateFileName(batchId, date = new Date()) {
        const pdCode = this.configService.get('BOG_PD_CODE', 'PD001');
        const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
        const batchShort = batchId.slice(0, 8);
        return `${pdCode}_SETTLEMENT_${dateStr}_${batchShort}.csv`;
    }
};
exports.SftpService = SftpService;
exports.SftpService = SftpService = SftpService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SftpService);
//# sourceMappingURL=sftp.service.js.map