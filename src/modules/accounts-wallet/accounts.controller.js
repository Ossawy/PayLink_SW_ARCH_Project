import {
  Bind, Body, Controller, Dependencies, Get, HttpCode, Param, Post, UseGuards,
} from '@nestjs/common';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { Role } from '../../shared/auth/tokens.js';
import { parseLogin, parseRegistration, parseReason, targetId } from './account-input.js';
import { AccountsService } from './accounts.service.js';

@Controller()
@Dependencies(AccountsService)
export class AccountsController {
  constructor(accounts) {
    this.accounts = accounts;
  }

  @Post('auth/register')
  @Bind(Body())
  register(body) {
    return this.accounts.register(parseRegistration(body));
  }

  @Post('auth/login')
  @HttpCode(200)
  @Bind(Body())
  login(body) {
    return this.accounts.login(parseLogin(body));
  }

  @Get('accounts/me')
  @UseGuards(AuthenticationGuard)
  @Bind(CurrentUser())
  me(user) {
    return this.accounts.profile(user.id);
  }

  @Post('admin/accounts/:id/verify')
  @HttpCode(200)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(Role.Administrator)
  @Bind(Param('id'), CurrentUser(), Body())
  verify(id, user, body) {
    return this.accounts.verifyCustomer(targetId(id), user, parseReason(body ?? {}, 'Verification approved'));
  }

  @Post('support/accounts/:id/block')
  @HttpCode(200)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(Role.Support)
  @Bind(Param('id'), CurrentUser(), Body())
  block(id, user, body) {
    return this.accounts.setManualBlock(targetId(id), true, user, parseReason(body));
  }

  @Post('support/accounts/:id/unblock')
  @HttpCode(200)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(Role.Support)
  @Bind(Param('id'), CurrentUser(), Body())
  unblock(id, user, body) {
    return this.accounts.setManualBlock(targetId(id), false, user, parseReason(body));
  }
}
