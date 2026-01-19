import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Client from 'ssh2-sftp-client';

/**
 * Ghana CSD SFTP Upload Service
 * 
 * Handles secure file transfer to Ghana CSD via SFTP.
 * Files must be uploaded before 4:20pm daily cutoff for same-day settlement.
 * 
 * CONFIGURATION REQUIRED:
 * - CSD_SFTP_HOST: SFTP server hostname
 * - CSD_SFTP_PORT: SFTP port (default: 22)
 * - CSD_SFTP_USERNAME: SFTP username
 * - CSD_SFTP_PASSWORD: SFTP password (or use private key)
 * - CSD_SFTP_PRIVATE_KEY_PATH: Path to SSH private key (alternative to password)
 * - CSD_SFTP_UPLOAD_PATH: Remote directory path for uploads
 */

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

@Injectable()
export class SftpService {
  private readonly logger = new Logger(SftpService.name);
  private readonly config: SftpConfig;
  private readonly isConfigured: boolean;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('CSD_SFTP_HOST');
    const port = this.configService.get<number>('CSD_SFTP_PORT', 22);
    const username = this.configService.get<string>('CSD_SFTP_USERNAME');
    const password = this.configService.get<string>('CSD_SFTP_PASSWORD');
    const uploadPath = this.configService.get<string>('CSD_SFTP_UPLOAD_PATH', '/uploads');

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

  /**
   * Check if SFTP is configured
   */
  isAvailable(): boolean {
    return this.isConfigured;
  }

  /**
   * Upload CSD settlement file via SFTP
   */
  async uploadCsdFile(
    fileName: string,
    fileBuffer: Buffer,
    batchId: string,
  ): Promise<UploadResult> {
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

      // Connect to SFTP server
      await sftp.connect({
        host: this.config.host,
        port: this.config.port,
        username: this.config.username,
        password: this.config.password,
        privateKey: this.config.privateKey,
        readyTimeout: 30000,
      });

      this.logger.log('SFTP connection established');

      // Ensure upload directory exists
      const remotePath = `${this.config.uploadPath}/${fileName}`;
      await sftp.mkdir(this.config.uploadPath, true);

      // Upload file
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
    } catch (error: any) {
      this.logger.error(`Failed to upload ${fileName} to CSD SFTP:`, error.message);
      return {
        success: false,
        fileName,
        remotePath: `${this.config.uploadPath}/${fileName}`,
        uploadedAt,
        fileSize: fileBuffer.length,
        error: error.message,
      };
    } finally {
      await sftp.end();
    }
  }

  /**
   * List files in CSD SFTP directory
   */
  async listFiles(remotePath?: string): Promise<Array<{ name: string; size: number; modifyTime: Date }>> {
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

      return files.map((file: any) => ({
        name: file.name,
        size: file.size,
        modifyTime: new Date(file.modifyTime),
      }));
    } catch (error: any) {
      this.logger.error('Failed to list SFTP files:', error.message);
      return [];
    } finally {
      await sftp.end();
    }
  }

  /**
   * Download file from CSD SFTP
   */
  async downloadFile(remotePath: string): Promise<Buffer | null> {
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
      return buffer as Buffer;
    } catch (error: any) {
      this.logger.error(`Failed to download ${remotePath}:`, error.message);
      return null;
    } finally {
      await sftp.end();
    }
  }

  /**
   * Test SFTP connection
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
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
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  /**
   * Generate CSD-compliant filename
   * Format: PD{code}_SETTLEMENT_{date}_{batch}.csv
   */
  generateFileName(batchId: string, date: Date = new Date()): string {
    const pdCode = this.configService.get<string>('BOG_PD_CODE', 'PD001');
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const batchShort = batchId.slice(0, 8);
    return `${pdCode}_SETTLEMENT_${dateStr}_${batchShort}.csv`;
  }
}
