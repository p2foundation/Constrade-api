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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var BogApiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BogApiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
const https = __importStar(require("https"));
const fs = __importStar(require("fs"));
let BogApiService = BogApiService_1 = class BogApiService {
    configService;
    logger = new common_1.Logger(BogApiService_1.name);
    apiClient;
    isConfigured;
    constructor(configService) {
        this.configService = configService;
        const bogApiUrl = this.configService.get('BOG_API_URL');
        const pdCode = this.configService.get('BOG_PD_CODE');
        const apiKey = this.configService.get('BOG_API_KEY');
        this.isConfigured = !!(bogApiUrl && pdCode && apiKey);
        if (!this.isConfigured) {
            this.logger.warn('⚠️  BoG API credentials not configured. Running in MANUAL mode only.');
            this.logger.warn('   Set BOG_API_URL, BOG_PD_CODE, and BOG_API_KEY environment variables to enable API mode.');
        }
        this.apiClient = axios_1.default.create({
            baseURL: bogApiUrl || 'https://api.bog.gov.gh/treasury',
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
                'X-PD-Code': pdCode || 'PD001',
                'X-API-Key': apiKey || 'placeholder',
            },
            httpsAgent: this.createHttpsAgent(),
        });
        this.apiClient.interceptors.request.use((config) => {
            this.logger.debug(`BoG API Request: ${config.method?.toUpperCase()} ${config.url}`);
            return config;
        }, (error) => {
            this.logger.error('BoG API Request Error:', error);
            return Promise.reject(error);
        });
        this.apiClient.interceptors.response.use((response) => {
            this.logger.debug(`BoG API Response: ${response.status} ${response.config.url}`);
            return response;
        }, (error) => {
            this.logger.error('BoG API Response Error:', {
                status: error.response?.status,
                message: error.message,
                url: error.config?.url,
            });
            return Promise.reject(error);
        });
    }
    createHttpsAgent() {
        const certPath = this.configService.get('BOG_CLIENT_CERT_PATH');
        const keyPath = this.configService.get('BOG_CLIENT_KEY_PATH');
        const caPath = this.configService.get('BOG_CA_CERT_PATH');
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
        }
        catch (error) {
            this.logger.error('Failed to load mTLS certificates:', error);
            return undefined;
        }
    }
    isAvailable() {
        return this.isConfigured;
    }
    async getAuctionCalendar(params) {
        if (!this.isConfigured) {
            throw new Error('BoG API not configured. Use manual auction creation.');
        }
        try {
            const response = await this.apiClient.get('/auctions/calendar', { params });
            this.logger.log(`Fetched ${response.data.length} auctions from BoG calendar`);
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to fetch BoG auction calendar:', error.message);
            throw error;
        }
    }
    async submitPdOrder(request) {
        if (!this.isConfigured) {
            throw new Error('BoG API not configured. Use manual PD submission.');
        }
        try {
            const response = await this.apiClient.post('/submissions', request);
            this.logger.log(`PD submission accepted by BoG: ${response.data.submissionId}`);
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to submit PD order to BoG:', error.message);
            throw error;
        }
    }
    async getAuctionResults(auctionId) {
        if (!this.isConfigured) {
            throw new Error('BoG API not configured. Use manual result entry.');
        }
        try {
            const response = await this.apiClient.get(`/auctions/${auctionId}/results`);
            this.logger.log(`Fetched auction results for ${auctionId} from BoG`);
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to fetch auction results from BoG:', error.message);
            throw error;
        }
    }
    async getSubmissionStatus(submissionId) {
        if (!this.isConfigured) {
            throw new Error('BoG API not configured.');
        }
        try {
            const response = await this.apiClient.get(`/submissions/${submissionId}`);
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to get submission status from BoG:', error.message);
            throw error;
        }
    }
    async healthCheck() {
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
        }
        catch (error) {
            return {
                status: 'DOWN',
                message: error.message,
            };
        }
    }
};
exports.BogApiService = BogApiService;
exports.BogApiService = BogApiService = BogApiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], BogApiService);
//# sourceMappingURL=bog-api.service.js.map