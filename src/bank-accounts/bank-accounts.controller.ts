import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BankAccountService } from './bank-accounts.service';
import { CreateBankAccountDto } from './dto/create-bank-account.dto';
import { UpdateBankAccountDto } from './dto/update-bank-account.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Bank Accounts')
@ApiBearerAuth()
@Controller('bank-accounts')
@UseGuards(JwtAuthGuard)
export class BankAccountController {
  constructor(private readonly bankAccountService: BankAccountService) {}

  @Post()
  @ApiOperation({ summary: 'Add bank account', description: 'Link a new bank account for deposits and withdrawals' })
  @ApiResponse({ status: 201, description: 'Bank account created successfully' })
  @HttpCode(HttpStatus.CREATED)
  createBankAccount(
    @Body() createBankAccountDto: CreateBankAccountDto,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.createBankAccount(userId, createBankAccountDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user bank accounts', description: 'Get all linked bank accounts for the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of bank accounts' })
  getUserBankAccounts(@GetCurrentUserId() userId: string) {
    return this.bankAccountService.getUserBankAccounts(userId);
  }

  @Get('supported-banks')
  @ApiOperation({ summary: 'Get supported banks', description: 'Get list of supported banks in Ghana' })
  @ApiResponse({ status: 200, description: 'List of supported banks' })
  getSupportedBanks() {
    return this.bankAccountService.getSupportedBanks();
  }

  @Get('limits')
  @ApiOperation({ summary: 'Check bank account limits', description: 'Check how many bank accounts the user can add' })
  @ApiResponse({ status: 200, description: 'Bank account limits' })
  checkBankAccountLimits(@GetCurrentUserId() userId: string) {
    return this.bankAccountService.checkBankAccountLimits(userId);
  }

  @Get('validate')
  @ApiOperation({ summary: 'Validate bank account', description: 'Validate a bank account number with a specific bank' })
  @ApiResponse({ status: 200, description: 'Validation result' })
  validateBankAccount(
    @Query('bankName') bankName: string,
    @Query('accountNumber') accountNumber: string,
  ) {
    return this.bankAccountService.validateBankAccount(bankName, accountNumber);
  }

  @Get(':accountId')
  @ApiOperation({ summary: 'Get bank account by ID', description: 'Get details of a specific linked bank account' })
  @ApiResponse({ status: 200, description: 'Bank account details' })
  getBankAccountById(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.getBankAccountById(accountId, userId);
  }

  @Get(':accountId/transactions')
  @ApiOperation({ summary: 'Get bank account transactions', description: 'Get transaction history for a specific bank account' })
  @ApiResponse({ status: 200, description: 'List of transactions' })
  getBankAccountTransactions(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.getBankAccountTransactions(accountId, userId);
  }

  @Put(':accountId')
  @ApiOperation({ summary: 'Update bank account', description: 'Update details of a linked bank account' })
  @ApiResponse({ status: 200, description: 'Bank account updated' })
  @HttpCode(HttpStatus.OK)
  updateBankAccount(
    @Param('accountId') accountId: string,
    @Body() updateBankAccountDto: UpdateBankAccountDto,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.updateBankAccount(accountId, userId, updateBankAccountDto);
  }

  @Put(':accountId/set-default')
  @ApiOperation({ summary: 'Set default bank account', description: 'Set a bank account as the default for transactions' })
  @ApiResponse({ status: 200, description: 'Default bank account updated' })
  @HttpCode(HttpStatus.OK)
  setDefaultBankAccount(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.setDefaultBankAccount(accountId, userId);
  }

  @Delete(':accountId')
  @ApiOperation({ summary: 'Delete bank account', description: 'Remove a linked bank account' })
  @ApiResponse({ status: 200, description: 'Bank account deleted' })
  @HttpCode(HttpStatus.OK)
  deleteBankAccount(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.deleteBankAccount(accountId, userId);
  }

  // Admin endpoints
  @Get('admin/:accountId')
  @ApiOperation({ summary: 'Get bank account for review (Admin)', description: 'Admin endpoint to review any bank account' })
  @ApiResponse({ status: 200, description: 'Bank account details' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getBankAccountForReview(@Param('accountId') accountId: string) {
    return this.bankAccountService.getBankAccountById(accountId, undefined, true);
  }
}
