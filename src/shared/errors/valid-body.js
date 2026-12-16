import { Body, ValidationPipe } from '@nestjs/common';
import { DomainError, ERROR_KINDS } from './domain-error.js';

/**
 * Reads the request body and checks it with the class-validator rules on a DTO class.
 * Unknown fields are refused. Use it inside @Bind:
 *
 *   @Post()
 *   @ApiBody({ type: CreateInquiryDto })
 *   @Bind(validBody(CreateInquiryDto))
 *   create(dto) {}
 */
export function validBody(DtoClass) {
  return Body(new ValidationPipe({
    expectedType: DtoClass,
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) => new DomainError(
      ERROR_KINDS.INVALID,
      'VALIDATION_FAILED',
      'Some fields are missing or wrong.',
      { fields: Object.fromEntries(errors.map((error) => [error.property, Object.values(error.constraints ?? {})])) },
    ),
  }));
}
