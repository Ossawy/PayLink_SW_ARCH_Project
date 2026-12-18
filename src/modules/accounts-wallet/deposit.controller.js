import { BadRequestException, Bind, Body, Controller, Dependencies, Headers, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiHeader, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { isUuid, Role } from '../../shared/auth/tokens.js';
import { Money } from '../../shared/money/money.js';
import { DepositService } from './deposit.service.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import { DepositDto } from './responses.js';

function depositAmount(body, allowedFields) {
  if (!body || Object.keys(body).some((field) => !allowedFields.includes(field))
    || typeof body.amount !== 'string' || !/^\d{1,16}(?:\.\d{1,2})?$/.test(body.amount)) {
    throw new BadRequestException('Provide a positive EGP amount as a decimal string.');
  }
  const amount = new Money(body.amount);
  if (amount.compare(new Money('0')) <= 0) throw new BadRequestException('Amount must be positive.');
  return amount.toString();
}

function depositKey(key) {
  if (key !== undefined && (typeof key !== 'string' || !/^[!-~]{1,128}$/.test(key))) {
    throw new BadRequestException('Invalid Idempotency-Key.');
  }
  return key;
}

const AMOUNT = { type: 'string', example: '100.00' };

@ApiTags('Wallet')
@ApiBearerAuth()
@Controller()
@UseGuards(AuthenticationGuard, RolesGuard)
@Dependencies(DepositService)
export class DepositController {
  constructor(deposits) {
    this.deposits = deposits;
  }

  @Post('wallet/top-ups')
  @ApiHeader({ name: 'Idempotency-Key', required: false, description: 'Reuse the same key when retrying a deposit.' })
  @ApiCreatedResponse({ type: DepositDto, description: 'Check the status: simulateDecline gives Rejected' })
  @ApiErrors(400, 401, 403, 404, 409)
  @Roles(Role.Customer)
  @ApiBody({ schema: { type: 'object', required: ['amount'], properties: { amount: AMOUNT, simulateDecline: { type: 'boolean' } } } })
  @Bind(CurrentUser(), Body(), Headers('idempotency-key'))
  card(actor, body, key) {
    const amount = depositAmount(body, ['amount', 'simulateDecline']);
    if (body.simulateDecline !== undefined && typeof body.simulateDecline !== 'boolean') {
      throw new BadRequestException('simulateDecline must be a boolean.');
    }
    return this.deposits.deposit(actor, {
      ownerId: actor.id, amount, method: 'SimulatedCard',
      status: body.simulateDecline ? 'Rejected' : 'Confirmed', key: depositKey(key),
    });
  }

  @Post('agent/cash-deposits')
  @ApiHeader({ name: 'Idempotency-Key', required: false, description: 'Reuse the same key when retrying a deposit.' })
  @ApiCreatedResponse({ type: DepositDto })
  @ApiErrors(400, 401, 403, 404, 409)
  @Roles(Role.Agent)
  @ApiBody({ schema: { type: 'object', required: ['amount', 'customerId'], properties: { amount: AMOUNT, customerId: { type: 'string', format: 'uuid' } } } })
  @Bind(CurrentUser(), Body(), Headers('idempotency-key'))
  cash(actor, body, key) {
    const amount = depositAmount(body, ['amount', 'customerId']);
    if (!isUuid(body.customerId)) throw new BadRequestException('Invalid customerId.');
    return this.deposits.deposit(actor, {
      ownerId: body.customerId, amount, method: 'AgentCash', status: 'Confirmed', key: depositKey(key),
    });
  }
}
