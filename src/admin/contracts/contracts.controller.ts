import { Controller, Get, Post, Body, Param, Query, HttpException, HttpStatus, Logger, Res } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { GenerateContractDto, TransactionReportDto, ContractType } from './dto/contracts.dto';

@ApiTags('Admin Contracts')
@Controller('api/v1/admin/contracts')
export class ContractsController {
  private readonly logger = new Logger(ContractsController.name);

  constructor(private readonly contractsService: ContractsService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Generate contract for transaction' })
  @ApiResponse({ status: 200, description: 'Contract generated successfully' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async generateContract(@Body() generateContractDto: GenerateContractDto) {
    try {
      this.logger.log(`Generating contract for transaction: ${generateContractDto.transactionId}`);
      
      const contract = await this.contractsService.generateContract(generateContractDto);
      
      return {
        success: true,
        message: 'Contract generated successfully',
        data: contract
      };
    } catch (error) {
      this.logger.error('Failed to generate contract:', error);
      throw new HttpException(
        error.message || 'Failed to generate contract',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('transaction/:transactionId')
  @ApiOperation({ summary: 'Get transaction contract' })
  @ApiParam({ name: 'transactionId', description: 'Transaction ID' })
  @ApiResponse({ status: 200, description: 'Contract retrieved successfully' })
  async getTransactionContract(@Param('transactionId') transactionId: string) {
    try {
      const contract = await this.contractsService.getTransactionContract(transactionId);
      
      if (!contract) {
        throw new HttpException('Contract not found', HttpStatus.NOT_FOUND);
      }
      
      return {
        success: true,
        data: contract
      };
    } catch (error) {
      this.logger.error('Failed to get transaction contract:', error);
      throw new HttpException(
        error.message || 'Failed to retrieve contract',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('user/:userId/contracts')
  @ApiOperation({ summary: 'Get all contracts for a user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  async getUserContracts(
    @Param('userId') userId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ) {
    try {
      const contracts = await this.contractsService.getUserContracts(userId, page, limit);
      
      return {
        success: true,
        data: contracts
      };
    } catch (error) {
      this.logger.error('Failed to get user contracts:', error);
      throw new HttpException(
        error.message || 'Failed to retrieve user contracts',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('report/transactions')
  @ApiOperation({ summary: 'Generate transaction report' })
  @ApiResponse({ status: 200, description: 'Report generated successfully' })
  async generateTransactionReport(@Body() reportDto: TransactionReportDto) {
    try {
      this.logger.log(`Generating transaction report for period: ${reportDto.startDate} to ${reportDto.endDate}`);
      
      const report = await this.contractsService.generateTransactionReport(reportDto);
      
      return {
        success: true,
        message: 'Report generated successfully',
        data: report
      };
    } catch (error) {
      this.logger.error('Failed to generate transaction report:', error);
      throw new HttpException(
        error.message || 'Failed to generate report',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('report/compliance')
  @ApiOperation({ summary: 'Generate compliance report' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date' })
  @ApiQuery({ name: 'userId', required: false, description: 'Specific user ID' })
  async generateComplianceReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('userId') userId?: string
  ) {
    try {
      this.logger.log('Generating compliance report');
      
      const report = await this.contractsService.generateComplianceReport({
        startDate,
        endDate,
        userId
      });
      
      return {
        success: true,
        message: 'Compliance report generated successfully',
        data: report
      };
    } catch (error) {
      this.logger.error('Failed to generate compliance report:', error);
      throw new HttpException(
        error.message || 'Failed to generate compliance report',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('batch/generate')
  @ApiOperation({ summary: 'Generate contracts for multiple transactions' })
  async generateBatchContracts(@Body() body: { transactionIds: string[]; contractType: string }) {
    try {
      this.logger.log(`Generating batch contracts for ${body.transactionIds.length} transactions`);
      
      const results = await this.contractsService.generateBatchContracts(
        body.transactionIds,
        body.contractType as ContractType
      );
      
      return {
        success: true,
        message: `Generated ${results.successful} contracts successfully`,
        data: results
      };
    } catch (error: any) {
      this.logger.error('Failed to generate batch contracts:', error);
      throw new HttpException(
        error.message || 'Failed to generate batch contracts',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('auction/:auctionId/generate-allocation-contracts')
  @ApiOperation({ summary: 'Generate allocation contracts for all winning bids in an auction' })
  @ApiParam({ name: 'auctionId', description: 'Auction ID' })
  async generateAuctionContracts(@Param('auctionId') auctionId: string) {
    try {
      this.logger.log(`Generating allocation contracts for auction ${auctionId}`);
      
      const results = await this.contractsService.generateAuctionAllocationContracts(auctionId);
      
      return {
        success: true,
        message: `Generated ${results.successful} allocation contracts`,
        data: results
      };
    } catch (error: any) {
      this.logger.error('Failed to generate auction contracts:', error);
      throw new HttpException(
        error.message || 'Failed to generate auction contracts',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('download/:contractId')
  @ApiOperation({ summary: 'Download contract PDF' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  async downloadContract(@Param('contractId') contractId: string, @Res() res: Response) {
    try {
      const pdfBuffer = await this.contractsService.downloadContractPDF(contractId);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="contract-${contractId}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      this.logger.error('Failed to download contract:', error);
      throw new HttpException(
        error.message || 'Failed to download contract',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get(':contractId')
  @ApiOperation({ summary: 'Get contract by ID' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  async getContract(@Param('contractId') contractId: string) {
    try {
      const contract = await this.contractsService.getContractById(contractId);
      
      return {
        success: true,
        data: contract
      };
    } catch (error) {
      this.logger.error('Failed to get contract:', error);
      throw new HttpException(
        error.message || 'Failed to retrieve contract',
        HttpStatus.NOT_FOUND
      );
    }
  }
}
