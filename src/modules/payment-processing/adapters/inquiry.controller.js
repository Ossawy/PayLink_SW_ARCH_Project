import { Bind, Controller, Dependencies, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsObject, IsOptional, IsUUID, Matches } from 'class-validator';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { validBody } from '../../../shared/errors/valid-body.js';
import { InquiryService } from '../application/inquiry.service.js';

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
@Dependencies(InquiryService)
export class InquiryController {
  constructor(inquiries) {
    this.inquiries = inquiries;
  }

  // The login guard from #21 sets request.user. Without it, this endpoint refuses everyone.
  @Post()
  @ApiBody({ type: CreateInquiryDto })
  @Bind(Req(), validBody(CreateInquiryDto))
  create(request, dto) {
    if (!request.user) {
      throw new DomainError(ERROR_KINDS.UNAUTHORIZED, 'UNAUTHORIZED', 'Please log in first.');
    }
    return this.inquiries.create(request.user.id, dto);
  }
}
