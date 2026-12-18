import {
  Bind, Body, Controller, Dependencies, Get, HttpCode, Param, Post, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { Role } from '../../shared/auth/tokens.js';
import { parseLogin, parseRegistration, parseReason, targetId } from './account-input.js';
import { AccountsService } from './accounts.service.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import {
  AccountStatusDto, LoginDto, LoginRequestDto, OptionalReasonDto, ProfileDto, ReasonDto, RegisterRequestDto,
} from './responses.js';

@ApiTags('Accounts')
@Controller()
@Dependencies(AccountsService)
export class AccountsController {
  constructor(accounts) {
    this.accounts = accounts;
  }

  @Post('auth/register')
  @ApiBody({ type: RegisterRequestDto })
  @ApiCreatedResponse({ type: ProfileDto })
  @ApiErrors(400, 409)
  @Bind(Body())
  register(body) {
    return this.accounts.register(parseRegistration(body));
  }

  @Post('auth/login')
  @ApiBody({ type: LoginRequestDto })
  @ApiOkResponse({ type: LoginDto })
  @ApiErrors(400, 401)
  @HttpCode(200)
  @Bind(Body())
  login(body) {
    return this.accounts.login(parseLogin(body));
  }

  @Get('accounts/me')
  @ApiBearerAuth()
  @ApiOkResponse({ type: ProfileDto })
  @ApiErrors(401)
  @UseGuards(AuthenticationGuard)
  @Bind(CurrentUser())
  me(user) {
    return this.accounts.profile(user.id);
  }

  @Post('admin/accounts/:id/verify')
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: OptionalReasonDto })
  @ApiOkResponse({ type: AccountStatusDto })
  @ApiErrors(400, 401, 403, 404)
  @HttpCode(200)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(Role.Administrator)
  @Bind(Param('id'), CurrentUser(), Body())
  verify(id, user, body) {
    return this.accounts.verifyCustomer(targetId(id), user, parseReason(body ?? {}, 'Verification approved'));
  }

  @Post('support/accounts/:id/block')
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: ReasonDto })
  @ApiOkResponse({ type: AccountStatusDto })
  @ApiErrors(400, 401, 403, 404)
  @HttpCode(200)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(Role.Support)
  @Bind(Param('id'), CurrentUser(), Body())
  block(id, user, body) {
    return this.accounts.setManualBlock(targetId(id), true, user, parseReason(body));
  }

  @Post('support/accounts/:id/unblock')
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: ReasonDto })
  @ApiOkResponse({ type: AccountStatusDto })
  @ApiErrors(400, 401, 403, 404)
  @HttpCode(200)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(Role.Support)
  @Bind(Param('id'), CurrentUser(), Body())
  unblock(id, user, body) {
    return this.accounts.setManualBlock(targetId(id), false, user, parseReason(body));
  }
}
