import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import * as https from 'https';
import * as fs from 'fs';

/**
 * Bank of Ghana API Integration Service
 * 
 * This service handles all communication with the Bank of Ghana's
 * Treasury auction API system.
 * 
 * CONFIGURATION REQUIRED:
 * - BOG_API_URL: Base URL for BoG API
 * - BOG_PD_CODE: Primary Dealer code (e.g., PD001)
 * - BOG_API_KEY: API authentication key
 * - BOG_CLIENT_CERT_PATH: Path to mTLS client certificate
 * - BOG_CLIENT_KEY_PATH: Path to mTLS client private key
 * - BOG_CA_CERT_PATH: Path to BoG CA certificate
 */

export interface BogAuctionCalendar {
  auctionId: string;
  securityType: string;
  auctionDate: string;
  settlementDate: string;
  targetAmount: number;
  minBidAmount: number;
  maxBidAmount?: number;
}

export interface BogSubmissionRequest {
  auctionId: string;
  pdCode: string;
  omnibusReference: string;
  submissionType: 'COMPETITIVE' | 'NON_COMPETITIVE' | 'MIXED';
  totalAmount: number;
  bidCount: number;
  bids: Array<{
    amount: number;
    yield?: number;
    type: 'COMPETITIVE' | 'NON_COMPETITIVE';
  }>;
  signature: string;
}

export interface BogSubmissionResponse {
  submissionId: string;
  status: 'RECEIVED' | 'ACCEPTED' | 'REJECTED';
  timestamp: string;
  message?: string;
}

export interface BogAuctionResult {
  auctionId: string;
  status: 'COMPLETED';
  cutoffYield: number;
  weightedAvgYield: number;
  totalAccepted: number;
  totalRejected: number;
  allocations: Array<{
    omnibusReference: string;
    allocatedAmount: number;
    clearingYield: number;
  }>;
}

@Injectable()
export class BogApiService {
  private readonly logger = new Logger(BogApiService.name);
  private readonly apiClient: AxiosInstance;
  private readonly isConfigured: boolean;

  constructor(private readonly configService: ConfigService) {
    const bogApiUrl = this.configService.get<string>('BOG_API_URL');
    const pdCode = this.configService.get<string>('BOG_PD_CODE');
    const apiKey = this.configService.get<string>('BOG_API_KEY');

    // Check if BoG API is configured
    this.isConfigured = !!(bogApiUrl && pdCode && apiKey);

    if (!this.isConfigured) {
      this.logger.warn('⚠️  BoG API credentials not configured. Running in MANUAL mode only.');
      this.logger.warn('   Set BOG_API_URL, BOG_PD_CODE, and BOG_API_KEY environment variables to enable API mode.');
    }

    // Initialize API client with mTLS if configured
    this.apiClient = axios.create({
      baseURL: bogApiUrl || 'https://api.bog.gov.gh/treasury',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'X-PD-Code': pdCode || 'PD001',
        'X-API-Key': apiKey || 'placeholder',
      },
      httpsAgent: this.createHttpsAgent(),
    });

    // Request interceptor for logging
    this.apiClient.interceptors.request.use(
      (config) => {
        this.logger.debug(`BoG API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        this.logger.error('BoG API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    this.apiClient.interceptors.response.use(
      (response) => {
        this.logger.debug(`BoG API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        this.logger.error('BoG API Response Error:', {
          status: error.response?.status,
          message: error.message,
          url: error.config?.url,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Create HTTPS agent with mTLS certificates
   */
  private createHttpsAgent(): https.Agent | undefined {
    const certPath = this.configService.get<string>('BOG_CLIENT_CERT_PATH');
    const keyPath = this.configService.get<string>('BOG_CLIENT_KEY_PATH');
    const caPath = this.configService.get<string>('BOG_CA_CERT_PATH');

    if (!certPath || !keyPath || !caPath) {
      this.logger.warn('mTLS certificates not configured. Using standard HTTPS.');
      return undefined;
    }

    try {
      return new https.Agent({
        cert: fs.readFileSync(certPath),
        key: fs.readFileSync(keyPath),
        ca: fs.readFileSync(caPath),
        rejectUnauthorized: true,
      });
    } catch (error) {
      this.logger.error('Failed to load mTLS certificates:', error);
      return undefined;
    }
  }

  /**
   * Check if BoG API is configured and available
   */
  isAvailable(): boolean {
    return this.isConfigured;
  }

  /**
   * Fetch auction calendar from BoG
   */
  async getAuctionCalendar(params?: {
    from?: string;
    to?: string;
    securityType?: string;
  }): Promise<BogAuctionCalendar[]> {
    if (!this.isConfigured) {
      throw new Error('BoG API not configured. Use manual auction creation.');
    }

    try {
      const response = await this.apiClient.get('/auctions/calendar', { params });
      this.logger.log(`Fetched ${response.data.length} auctions from BoG calendar`);
      return response.data;
    } catch (error: any) {
      this.logger.error('Failed to fetch BoG auction calendar:', error.message);
      throw error;
    }
  }

  /**
   * Submit PD omnibus order to BoG
   */
  async submitPdOrder(request: BogSubmissionRequest): Promise<BogSubmissionResponse> {
    if (!this.isConfigured) {
      throw new Error('BoG API not configured. Use manual PD submission.');
    }

    try {
      const response = await this.apiClient.post('/submissions', request);
      this.logger.log(`PD submission accepted by BoG: ${response.data.submissionId}`);
      return response.data;
    } catch (error: any) {
      this.logger.error('Failed to submit PD order to BoG:', error.message);
      throw error;
    }
  }

  /**
   * Get auction results from BoG
   */
  async getAuctionResults(auctionId: string): Promise<BogAuctionResult> {
    if (!this.isConfigured) {
      throw new Error('BoG API not configured. Use manual result entry.');
    }

    try {
      const response = await this.apiClient.get(`/auctions/${auctionId}/results`);
      this.logger.log(`Fetched auction results for ${auctionId} from BoG`);
      return response.data;
    } catch (error: any) {
      this.logger.error('Failed to fetch auction results from BoG:', error.message);
      throw error;
    }
  }

  /**
   * Get submission status from BoG
   */
  async getSubmissionStatus(submissionId: string): Promise<BogSubmissionResponse> {
    if (!this.isConfigured) {
      throw new Error('BoG API not configured.');
    }

    try {
      const response = await this.apiClient.get(`/submissions/${submissionId}`);
      return response.data;
    } catch (error: any) {
      this.logger.error('Failed to get submission status from BoG:', error.message);
      throw error;
    }
  }

  /**
   * Health check for BoG API
   */
  async healthCheck(): Promise<{ status: 'UP' | 'DOWN'; message: string }> {
    if (!this.isConfigured) {
      return {
        status: 'DOWN',
        message: 'BoG API not configured',
      };
    }

    try {
      await this.apiClient.get('/health');
      return {
        status: 'UP',
        message: 'BoG API is reachable',
      };
    } catch (error: any) {
      return {
        status: 'DOWN',
        message: error.message,
      };
    }
  }
}
