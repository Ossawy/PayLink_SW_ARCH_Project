import { BadRequestException, Bind, Body, Controller, Dependencies, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { isUuid, Role } from '../../shared/auth/tokens.js';
import { FeeAdminService } from './fee-admin.service.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import { CreatePromotionDto, FeeRuleDto, PromotionDto, ReplaceFeeRuleDto } from './responses.js';

const FIELDS = new Map([
  ['Fixed', ['fee']], ['Percentage', ['rate', 'minimumFee']],
  ['Tiered', ['threshold', 'atOrBelowFee', 'aboveFee']], ['Zero', []],
]);

function reasonFrom(body) {
  if (typeof body?.reason !== 'string' || !body.reason.trim() || body.reason.length > 500 || body.reason.includes('\u0000')) {
    throw new BadRequestException('A reason of 1 to 500 characters is required.');
  }
  return body.reason.trim();
}

function feeRule(body) {
  const fields = FIELDS.get(body?.strategy);
  const values = body?.values;
  if (!fields || !values || Array.isArray(values) || Object.keys(values).length !== fields.length
    || !fields.every((key) => typeof values[key] === 'string' && (key === 'rate'
      ? /^(?:0(?:\.\d{1,8})?|1(?:\.0{1,8})?)$/.test(values[key])
      : /^\d{1,16}(?:\.\d{1,2})?$/.test(values[key])))) {
    throw new BadRequestException('Provide the strategy’s fee fields as non-negative decimal strings.');
  }
  return { strategy: body.strategy, values, reason: reasonFrom(body) };
}

@ApiTags('Fees')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AuthenticationGuard, RolesGuard)
@Roles(Role.Administrator)
@Dependencies(FeeAdminService)
export class FeeAdminController {
  constructor(fees) {
    this.fees = fees;
  }

  @Get('fee-rules')
  @ApiOkResponse({ type: [FeeRuleDto], description: 'The rule in use for each category' })
  @ApiErrors(401, 403)
  list() {
    return this.fees.list();
  }

  @Put('fee-rules/:categoryId')
  @ApiParam({ name: 'categoryId', type: String, format: 'uuid' })
  @ApiBody({ type: ReplaceFeeRuleDto })
  @ApiOkResponse({ type: FeeRuleDto })
  @ApiErrors(400, 401, 403, 404)
  @Bind(Param('categoryId'), Body(), CurrentUser())
  replace(categoryId, body, actor) {
    if (!isUuid(categoryId)) throw new BadRequestException('Invalid categoryId.');
    return this.fees.replace(categoryId, feeRule(body), actor);
  }

  @Post('promotions')
  @ApiBody({ type: CreatePromotionDto })
  @ApiCreatedResponse({ type: PromotionDto })
  @ApiErrors(400, 401, 403, 404, 409)
  @Bind(Body(), CurrentUser())
  promote(body, actor) {
    const { billerId, startAt, endAt } = body ?? {};
    const start = typeof startAt === 'string' ? new Date(startAt) : null;
    const end = typeof endAt === 'string' ? new Date(endAt) : null;
    if (!isUuid(billerId) || !start || !end || !(start < end)) {
      throw new BadRequestException('Provide a valid biller and an increasing promotion period.');
    }
    return this.fees.createPromotion({ billerId, startAt: start, endAt: end, reason: reasonFrom(body) }, actor);
  }
}
