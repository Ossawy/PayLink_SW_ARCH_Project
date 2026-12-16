import {
  createParamDecorator, Dependencies, ForbiddenException, Injectable, SetMetadata, UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthTokens } from './tokens.js';

const REQUIRED_ROLES = Symbol('requiredRoles');
export const Roles = (...roles) => SetMetadata(REQUIRED_ROLES, roles);
export const CurrentUser = createParamDecorator((_data, context) => context.switchToHttp().getRequest().user);

@Injectable()
@Dependencies(AuthTokens)
export class AuthenticationGuard {
  constructor(tokens) {
    this.tokens = tokens;
  }

  async canActivate(context) {
    const request = context.switchToHttp().getRequest();
    const match = /^Bearer ([^\s,]+)$/i.exec(request.headers.authorization ?? '');
    if (!match) {
      throw new UnauthorizedException('Bearer token required');
    }
    request.user = await this.tokens.verify(match[1]);
    return true;
  }
}

@Injectable()
@Dependencies(Reflector)
export class RolesGuard {
  constructor(reflector) {
    this.reflector = reflector;
  }

  canActivate(context) {
    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      throw new UnauthorizedException('Bearer token required');
    }
    const roles = this.reflector.getAllAndOverride(REQUIRED_ROLES, [context.getHandler(), context.getClass()]);
    if (roles && !roles.includes(user.role)) {
      throw new ForbiddenException('Role is not allowed');
    }
    return true;
  }
}
