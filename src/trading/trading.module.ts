import { Module } from '@nestjs/common';
import { TradingService } from './trading.service';
import { MatchingEngineService } from './matching-engine.service';
import { PositionService } from './position.service';
import { MarketDataService } from './market-data.service';
import { TradingController } from './trading.controller';
import { MarketDataController } from './market-data.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ContractsModule } from '../admin/contracts/contracts.module';

@Module({
  imports: [PrismaModule, ContractsModule],
  controllers: [TradingController, MarketDataController],
  providers: [
    TradingService,
    MatchingEngineService,
    PositionService,
    MarketDataService,
  ],
  exports: [TradingService, PositionService, MarketDataService],
})
export class TradingModule {}
