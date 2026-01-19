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
import { BankAccountService } from './bank-accounts.service';
import { CreateBankAccountDto } from './dto/create-bank-account.dto';
import { UpdateBankAccountDto } from './dto/update-bank-account.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('bank-accounts')
@UseGuards(JwtAuthGuard)
export class BankAccountController {
  constructor(private readonly bankAccountService: BankAccountService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createBankAccount(
    @Body() createBankAccountDto: CreateBankAccountDto,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.createBankAccount(userId, createBankAccountDto);
  }

  @Get()
  getUserBankAccounts(@GetCurrentUserId() userId: string) {
    return this.bankAccountService.getUserBankAccounts(userId);
  }

  @Get('supported-banks')
  getSupportedBanks() {
    return this.bankAccountService.getSupportedBanks();
  }

  @Get('limits')
  checkBankAccountLimits(@GetCurrentUserId() userId: string) {
    return this.bankAccountService.checkBankAccountLimits(userId);
  }

  @Get('validate')
  validateBankAccount(
    @Query('bankName') bankName: string,
    @Query('accountNumber') accountNumber: string,
  ) {
    return this.bankAccountService.validateBankAccount(bankName, accountNumber);
  }

  @Get(':accountId')
  getBankAccountById(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.getBankAccountById(accountId, userId);
  }

  @Get(':accountId/transactions')
  getBankAccountTransactions(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.getBankAccountTransactions(accountId, userId);
  }

  @Put(':accountId')
  @HttpCode(HttpStatus.OK)
  updateBankAccount(
    @Param('accountId') accountId: string,
    @Body() updateBankAccountDto: UpdateBankAccountDto,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.updateBankAccount(accountId, userId, updateBankAccountDto);
  }

  @Put(':accountId/set-default')
  @HttpCode(HttpStatus.OK)
  setDefaultBankAccount(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.setDefaultBankAccount(accountId, userId);
  }

  @Delete(':accountId')
  @HttpCode(HttpStatus.OK)
  deleteBankAccount(
    @Param('accountId') accountId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.bankAccountService.deleteBankAccount(accountId, userId);
  }

  // Admin endpoints
  @Get('admin/:accountId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getBankAccountForReview(@Param('accountId') accountId: string) {
    return this.bankAccountService.getBankAccountById(accountId, undefined, true);
  }
}
