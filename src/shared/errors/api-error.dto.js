import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiResponse } from '@nestjs/swagger';

/** How every error looks in /docs. */
export class ApiErrorDto {
  @ApiProperty({ type: String, example: 'VALIDATION_FAILED' })
  code;

  @ApiProperty({ type: String, example: 'Some fields are missing or wrong.' })
  message;

  @ApiProperty({ type: Object, required: false })
  details;

  @ApiProperty({ type: String, format: 'uuid' })
  requestId;
}

const MEANINGS = {
  400: 'Something in the request is wrong',
  401: 'Not logged in',
  403: 'This role is not allowed',
  404: 'Not found',
  409: 'It conflicts with an earlier request',
  503: 'The biller is not available',
};

/** Adds error answers to /docs, for example @ApiErrors(400, 401). */
export const ApiErrors = (...statuses) => applyDecorators(
  ...statuses.map((status) => ApiResponse({ status, type: ApiErrorDto, description: MEANINGS[status] })),
);
