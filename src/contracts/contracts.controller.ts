import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { ContractsService } from '../admin/contracts/contracts.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { Response } from 'express';

@ApiTags('Contracts')
@Controller('api/v1/contracts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class UserContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user contracts' })
  @ApiResponse({ status: 200, description: 'Contracts retrieved successfully' })
  async getUserContracts(@GetCurrentUserId() userId: string) {
    const contracts = await this.contractsService.getUserContracts(userId, 1, 50);
    return contracts;
  }

  @Get(':contractId')
  @ApiOperation({ summary: 'Get contract by ID' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  @ApiResponse({ status: 200, description: 'Contract retrieved successfully' })
  async getContract(@Param('contractId') contractId: string, @GetCurrentUserId() userId: string) {
    const contract = await this.contractsService.getContractById(contractId, userId);
    return contract;
  }

  @Get(':contractId/pdf')
  @ApiOperation({ summary: 'Download contract PDF' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  @ApiResponse({ status: 200, description: 'PDF downloaded successfully' })
  async downloadContractPDF(@Param('contractId') contractId: string, @GetCurrentUserId() userId: string, @Res() res: Response) {
    // Verify ownership
    await this.contractsService.getContractById(contractId, userId);
    
    const pdfBuffer = await this.contractsService.downloadContractPDF(contractId);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="contract-${contractId}.pdf"`);
    res.send(pdfBuffer);
  }
}
