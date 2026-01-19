import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { createObjectCsvStringifier } from 'csv-writer';

/**
 * Ghana CSD Settlement File Generation Service
 * 
 * Generates CSV files in Ghana CSD format for settlement instructions.
 * Files must be uploaded via SFTP before 4:20pm daily cutoff.
 * 
 * CSD File Format:
 * - Header row with column names
 * - One row per settlement instruction
 * - Specific field order and format required by Ghana CSD
 */

export interface CsdFileRecord {
  SETTLEMENT_DATE: string;           // YYYY-MM-DD
  TRANSACTION_TYPE: string;          // BUY or SELL
  SECURITY_CODE: string;             // ISIN or local code
  CSD_ACCOUNT_NUMBER: string;        // 'Client' CSD account
  QUANTITY: string;                  // Number of securities
  CASH_AMOUNT: string;               // Settlement amount in GHS
  REFERENCE_NUMBER: string;          // Unique transaction reference
  PD_CODE: string;                   // Primary Dealer code
  SETTLEMENT_BANK: string;           // Settlement bank code
  BANK_ACCOUNT: string;              // Bank account number
}

@Injectable()
export class CsdFileService {
  private readonly logger = new Logger(CsdFileService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generate CSD CSV file for a settlement batch
   */
  async generateCsdFile(csdBatchId: string): Promise<Buffer> {
    this.logger.log(`Generating CSD file for batch: ${csdBatchId}`);

    // Fetch settlement instructions for the batch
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
      throw new NotFoundException(`No settlement instructions found for batch ${csdBatchId}`);
    }

    this.logger.log(`Found ${instructions.length} settlement instructions for batch ${csdBatchId}`);

    // Transform to CSD format
    const csdRecords: CsdFileRecord[] = instructions.map((inst: any) => ({
      SETTLEMENT_DATE: this.formatDate(inst.settlementDate),
      TRANSACTION_TYPE: 'BUY', // Primary market is always BUY
      SECURITY_CODE: inst.securityCode,
      CSD_ACCOUNT_NUMBER: inst.csdAccountNumber,
      QUANTITY: this.calculateQuantity(inst.amount, inst.allotment?.auction?.security?.faceValue || 100).toString(),
      CASH_AMOUNT: inst.cashAmount.toFixed(2),
      REFERENCE_NUMBER: inst.reference,
      PD_CODE: 'PD001', // TODO: Get from config
      SETTLEMENT_BANK: inst.settlementBankAccount || 'GCB001',
      BANK_ACCOUNT: inst.settlementBankAccount || '',
    }));

    // Generate CSV
    const csvBuffer = this.createCsvBuffer(csdRecords);

    this.logger.log(`Generated CSD file with ${csdRecords.length} records (${csvBuffer.length} bytes)`);

    // Update batch status
    await this.updateBatchStatus(csdBatchId, 'GENERATED');

    return csvBuffer;
  }

  /**
   * Create CSV buffer from CSD records
   */
  private createCsvBuffer(records: CsdFileRecord[]): Buffer {
    const csvStringifier = createObjectCsvStringifier({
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

  /**
   * Calculate security quantity from cash amount and face value
   */
  private calculateQuantity(cashAmount: number, faceValue: number): number {
    return Math.floor(cashAmount / faceValue);
  }

  /**
   * Format date for CSD (YYYY-MM-DD)
   */
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Update settlement batch status
   */
  private async updateBatchStatus(csdBatchId: string, status: string): Promise<void> {
    // Update all instructions in the batch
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

  /**
   * Get CSD file download URL
   */
  async getCsdFileUrl(csdBatchId: string): Promise<string> {
    // Generate file and store temporarily
    const fileBuffer = await this.generateCsdFile(csdBatchId);
    
    // In production, upload to S3 or file storage and return URL
    // For now, return a data URL
    const base64 = fileBuffer.toString('base64');
    return `data:text/csv;base64,${base64}`;
  }

  /**
   * Validate CSD file format
   */
  async validateCsdFile(fileBuffer: Buffer): Promise<{
    valid: boolean;
    errors: string[];
    recordCount: number;
  }> {
    const errors: string[] = [];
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

    // Validate header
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
}
