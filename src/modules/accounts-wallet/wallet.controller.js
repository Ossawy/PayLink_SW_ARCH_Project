import { Bind, Controller, Dependencies, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser } from '../../shared/auth/guards.js';
import { WalletService } from './wallet.service.js';

@ApiTags('Wallet')
@ApiBearerAuth()
@Controller('wallet')
@UseGuards(AuthenticationGuard)
@Dependencies(WalletService)
export class WalletController {
  constructor(wallets) {
    this.wallets = wallets;
  }

  @Get()
  @Bind(CurrentUser())
  overview(user) {
    return this.wallets.overview(user.id);
  }

  @Get('transactions')
  @Bind(CurrentUser())
  history(user) {
    return this.wallets.history(user.id);
  }
}
