"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CsdFileService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CsdFileService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const csv_writer_1 = require("csv-writer");
let CsdFileService = CsdFileService_1 = class CsdFileService {
    prisma;
    logger = new common_1.Logger(CsdFileService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateCsdFile(csdBatchId) {
        this.logger.log(`Generating CSD file for batch: ${csdBatchId}`);
        const instructions = await this.prisma.settlementInstruction.findMany({
            where: {
                csdBatchId,
            },
            include: {
                user: {
                    select: {
                        csdAccountNumber: true,
                    },
                },
                allotment: {
                    include: {
                        auction: {
                            include: {
                                security: {
                                    select: {
                                        code: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
        if (instructions.length === 0) {
            throw new common_1.NotFoundException(`No settlement instructions found for batch ${csdBatchId}`);
        }
        this.logger.log(`Found ${instructions.length} settlement instructions for batch ${csdBatchId}`);
        const csdRecords = instructions.map((inst) => ({
            SETTLEMENT_DATE: this.formatDate(inst.settlementDate),
            TRANSACTION_TYPE: 'BUY',
            SECURITY_CODE: inst.securityCode,
            CSD_ACCOUNT_NUMBER: inst.csdAccountNumber,
            QUANTITY: this.calculateQuantity(inst.amount, inst.allotment?.auction?.security?.faceValue || 100).toString(),
            CASH_AMOUNT: inst.cashAmount.toFixed(2),
            REFERENCE_NUMBER: inst.reference,
            PD_CODE: 'PD001',
            SETTLEMENT_BANK: inst.settlementBankAccount || 'GCB001',
            BANK_ACCOUNT: inst.settlementBankAccount || '',
        }));
        const csvBuffer = this.createCsvBuffer(csdRecords);
        this.logger.log(`Generated CSD file with ${csdRecords.length} records (${csvBuffer.length} bytes)`);
        await this.updateBatchStatus(csdBatchId, 'GENERATED');
        return csvBuffer;
    }
    createCsvBuffer(records) {
        const csvStringifier = (0, csv_writer_1.createObjectCsvStringifier)({
            header: [
                { id: 'SETTLEMENT_DATE', title: 'SETTLEMENT_DATE' },
                { id: 'TRANSACTION_TYPE', title: 'TRANSACTION_TYPE' },
                { id: 'SECURITY_CODE', title: 'SECURITY_CODE' },
                { id: 'CSD_ACCOUNT_NUMBER', title: 'CSD_ACCOUNT_NUMBER' },
                { id: 'QUANTITY', title: 'QUANTITY' },
                { id: 'CASH_AMOUNT', title: 'CASH_AMOUNT' },
                { id: 'REFERENCE_NUMBER', title: 'REFERENCE_NUMBER' },
                { id: 'PD_CODE', title: 'PD_CODE' },
                { id: 'SETTLEMENT_BANK', title: 'SETTLEMENT_BANK' },
                { id: 'BANK_ACCOUNT', title: 'BANK_ACCOUNT' },
            ],
        });
        const headerString = csvStringifier.getHeaderString();
        const recordsString = csvStringifier.stringifyRecords(records);
        return Buffer.from(headerString + recordsString);
    }
    calculateQuantity(cashAmount, faceValue) {
        return Math.floor(cashAmount / faceValue);
    }
    formatDate(date) {
        return date.toISOString().split('T')[0];
    }
    async updateBatchStatus(csdBatchId, status) {
        await this.prisma.settlementInstruction.updateMany({
            where: {
                csdBatchId,
            },
            data: {
                status,
                sentAt: status === 'SENT' ? new Date() : undefined,
                confirmedAt: status === 'CONFIRMED' ? new Date() : undefined,
            },
        });
    }
    async getCsdFileUrl(csdBatchId) {
        const fileBuffer = await this.generateCsdFile(csdBatchId);
        const base64 = fileBuffer.toString('base64');
        return `data:text/csv;base64,${base64}`;
    }
    async validateCsdFile(fileBuffer) {
        const errors = [];
        const content = fileBuffer.toString('utf-8');
        const lines = content.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
            errors.push('File must contain header and at least one record');
            return { valid: false, errors, recordCount: 0 };
        }
        const header = lines[0].split(',');
        const requiredColumns = [
            'SETTLEMENT_DATE',
            'TRANSACTION_TYPE',
            'SECURITY_CODE',
            'CSD_ACCOUNT_NUMBER',
            'QUANTITY',
            'CASH_AMOUNT',
            'REFERENCE_NUMBER',
            'PD_CODE',
            'SETTLEMENT_BANK',
            'BANK_ACCOUNT',
        ];
        for (const col of requiredColumns) {
            if (!header.includes(col)) {
                errors.push(`Missing required column: ${col}`);
            }
        }
        const recordCount = lines.length - 1;
        return {
            valid: errors.length === 0,
            errors,
            recordCount,
        };
    }
};
exports.CsdFileService = CsdFileService;
exports.CsdFileService = CsdFileService = CsdFileService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CsdFileService);
//# sourceMappingURL=csd-file.service.js.map