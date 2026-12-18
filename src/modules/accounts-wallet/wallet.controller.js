import { Bind, Controller, Dependencies, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser } from '../../shared/auth/guards.js';
import { WalletService } from './wallet.service.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import { WalletDto, WalletTransactionDto } from './responses.js';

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
  @ApiOkResponse({ type: WalletDto })
  @ApiErrors(401, 404)
  @Bind(CurrentUser())
  overview(user) {
    return this.wallets.overview(user.id);
  }

  @Get('transactions')
  @ApiOkResponse({ type: [WalletTransactionDto], description: 'The newest first' })
  @ApiErrors(401, 404)
  @Bind(CurrentUser())
  history(user) {
    return this.wallets.history(user.id);
  }
}
