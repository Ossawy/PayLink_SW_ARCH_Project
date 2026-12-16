import { Catch, HttpException, Logger } from '@nestjs/common';
import { DomainError, ERROR_KINDS } from './domain-error.js';

const STATUS_OF_KIND = {
  [ERROR_KINDS.INVALID]: 400,
  [ERROR_KINDS.UNAUTHORIZED]: 401,
  [ERROR_KINDS.FORBIDDEN]: 403,
  [ERROR_KINDS.NOT_FOUND]: 404,
  [ERROR_KINDS.CONFLICT]: 409,
  [ERROR_KINDS.RULE_VIOLATION]: 422,
  [ERROR_KINDS.UNAVAILABLE]: 503,
};

const CODE_OF_STATUS = {
  400: 'BAD_REQUEST', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT_FOUND',
  409: 'CONFLICT', 413: 'REQUEST_TOO_LARGE', 429: 'TOO_MANY_REQUESTS',
};

function describe(error) {
  if (error instanceof DomainError) {
    return { status: STATUS_OF_KIND[error.kind], code: error.code, message: error.message, details: error.details };
  }
  // Errors from NestJS, and from Express when it cannot read the request body.
  const status = error instanceof HttpException ? error.getStatus() : error?.statusCode;
  if (status >= 400 && status < 500) {
    return { status, code: CODE_OF_STATUS[status] ?? 'REQUEST_FAILED', message: error.message };
  }
  return { status: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again later.' };
}

/** Gives every error the ApiError shape. Unexpected errors are logged, and their text stays private. */
@Catch()
export class ApiErrorFilter {
  logger = new Logger('ApiErrorFilter');

  catch(error, host) {
    const http = host.switchToHttp();
    const requestId = http.getRequest().id;
    const { status, code, message, details } = describe(error);
    if (status === 500) {
      this.logger.error(`Request ${requestId} failed`, error?.stack);
    }
    http.getResponse().status(status).json({ code, message, details, requestId });
  }
}
