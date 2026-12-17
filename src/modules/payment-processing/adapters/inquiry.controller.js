import { Bind, Controller, Dependencies, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsObject, IsOptional, IsUUID, Matches } from 'class-validator';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../../shared/auth/guards.js';
import { Role } from '../../../shared/auth/tokens.js';
import { ApiErrors } from '../../../shared/errors/api-error.dto.js';
import { validBody } from '../../../shared/errors/valid-body.js';
import { InquiryService } from '../application/inquiry.service.js';
import { InquiryDto } from './responses.js';

export class CreateInquiryDto {
  @ApiProperty({ type: String, format: 'uuid' })
  @IsUUID()
  serviceId;

  @ApiProperty({ type: Object, example: { meterNumber: '12345678' } })
  @IsObject()
  inputs;

  @ApiProperty({ type: String, required: false, example: '50.00', description: 'Only for mobile top-up' })
  @IsOptional()
  @Matches(/^(?!0+(\.0+)?$)\d{1,7}(\.\d{1,2})?$/, { message: 'amount must be a positive EGP amount, such as "50.00"' })
  amount;
}

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('inquiries')
@UseGuards(AuthenticationGuard, RolesGuard)
@Dependencies(InquiryService)
export class InquiryController {
  constructor(inquiries) {
    this.inquiries = inquiries;
  }

  @Post()
  @Roles(Role.Customer, Role.Agent)
  @ApiBody({ type: CreateInquiryDto })
  @ApiCreatedResponse({ type: InquiryDto })
  @ApiErrors(400, 401, 403, 404, 503)
  @Bind(CurrentUser(), validBody(CreateInquiryDto))
  create(user, dto) {
    return this.inquiries.create(user.id, dto);
  }
}
