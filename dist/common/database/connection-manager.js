"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectionManager = exports.DatabaseConnectionManager = void 0;
const database_config_1 = require("./database.config");
class DatabaseConnectionManager {
    static instance;
    prisma = null;
    isConnected = false;
    connectionAttempts = 0;
    constructor() { }
    static getInstance() {
        if (!DatabaseConnectionManager.instance) {
            DatabaseConnectionManager.instance = new DatabaseConnectionManager();
        }
        return DatabaseConnectionManager.instance;
    }
    async getConnection(options = {}) {
        const { maxRetries = 3, retryDelay = 1000, timeout = 30000, usePooling = true } = options;
        if (this.prisma && this.isConnected) {
            return this.prisma;
        }
        const { PrismaClient } = require('@prisma/client');
        const databaseUrl = usePooling && database_config_1.databaseManager.isSupabase()
            ? database_config_1.databaseManager.getDatabaseUrl()
            : database_config_1.databaseManager.getDirectDatabaseUrl();
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                this.connectionAttempts = attempt;
                this.prisma = new PrismaClient({
                    datasources: {
                        db: {
                            url: databaseUrl
                        }
                    },
                    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
                    errorFormat: 'pretty'
                });
                await Promise.race([
                    this.prisma.$connect(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout')), timeout))
                ]);
                await this.prisma.$queryRaw `SELECT 1 as test`;
                this.isConnected = true;
                console.log(`✅ Database connected (attempt ${attempt})`);
                return this.prisma;
            }
            catch (error) {
                console.warn(`❌ Connection attempt ${attempt} failed: ${error.message}`);
                if (this.prisma) {
                    try {
                        await this.prisma.$disconnect();
                    }
                    catch (disconnectError) {
                        console.error('Error disconnecting:', disconnectError.message);
                    }
                    this.prisma = null;
                }
                if (attempt < maxRetries) {
                    const delay = retryDelay * Math.pow(2, attempt - 1);
                    console.log(`⏳ Retrying in ${delay}ms...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
                else {
                    throw new Error(`Failed to connect after ${maxRetries} attempts: ${error.message}`);
                }
            }
        }
        throw new Error('Connection failed');
    }
    async disconnect() {
        if (this.prisma) {
            try {
                await this.prisma.$disconnect();
                this.prisma = null;
                this.isConnected = false;
                console.log('✅ Database disconnected');
            }
            catch (error) {
                console.error('❌ Error disconnecting:', error.message);
                throw error;
            }
        }
    }
    async healthCheck() {
        if (!this.prisma || !this.isConnected) {
            return { connected: false, error: 'Not connected' };
        }
        try {
            const start = Date.now();
            await this.prisma.$queryRaw `SELECT 1 as health_check`;
            const latency = Date.now() - start;
            return { connected: true, latency };
        }
        catch (error) {
            return { connected: false, error: error.message };
        }
    }
    async executeWithRetry(operation, options = {}) {
        const { maxRetries = 3, retryDelay = 1000 } = options;
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const prisma = await this.getConnection(options);
                return await operation(prisma);
            }
            catch (error) {
                if (error.code === 'P2002' || error.code === 'P2025') {
                    throw error;
                }
                if (attempt < maxRetries) {
                    const delay = retryDelay * Math.pow(2, attempt - 1);
                    console.warn(`⚠️ Operation failed (attempt ${attempt}), retrying in ${delay}ms: ${error.message}`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
                else {
                    throw new Error(`Operation failed after ${maxRetries} attempts: ${error.message}`);
                }
            }
        }
        throw new Error('Operation failed');
    }
    async executeBogOperation(operation, timeoutMs = 120000) {
        return this.executeWithRetry(operation, {
            maxRetries: 2,
            retryDelay: 2000,
            timeout: timeoutMs
        });
    }
}
exports.DatabaseConnectionManager = DatabaseConnectionManager;
exports.connectionManager = DatabaseConnectionManager.getInstance();
//# sourceMappingURL=connection-manager.js.map