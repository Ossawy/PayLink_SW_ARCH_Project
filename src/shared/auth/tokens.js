import { randomBytes } from 'node:crypto';
import { Dependencies, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export const Role = Object.freeze({
  Customer: 'Customer',
  Agent: 'Agent',
  Administrator: 'Administrator',
  Support: 'Support',
});
export const isUuid = (id) => typeof id === 'string'
  && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);

const TOKEN_CONTEXT = { issuer: 'PayLink', audience: 'paylink-api' };
const TOKEN_LIFETIME_SECONDS = 15 * 60;

export function jwtSettings(environment = process.env) {
  const secret = environment.JWT_SECRET;
  if (secret && (secret.trim() !== secret || Buffer.byteLength(secret) < 32)) {
    throw new Error('JWT_SECRET must contain at least 32 bytes without surrounding whitespace');
  }
  if (!secret && !['development', 'test'].includes(environment.NODE_ENV)) {
    throw new Error('JWT_SECRET is required outside development and test');
  }
  return {
    secret: secret || randomBytes(32),
    signOptions: { ...TOKEN_CONTEXT, algorithm: 'HS256', expiresIn: TOKEN_LIFETIME_SECONDS },
    verifyOptions: { ...TOKEN_CONTEXT, algorithms: ['HS256'] },
  };
}

@Injectable()
@Dependencies(JwtService)
export class AuthTokens {
  constructor(jwt) {
    this.jwt = jwt;
  }

  issue({ id, role }) {
    return this.jwt.signAsync({ role }, { subject: id });
  }

  async verify(token) {
    let claims;
    try {
      claims = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Invalid bearer token');
    }

    if (!isUuid(claims?.sub) || !Object.values(Role).includes(claims.role) || !Number.isSafeInteger(claims.exp)) {
      throw new UnauthorizedException('Invalid bearer token');
    }
    return { id: claims.sub, role: claims.role };
  }
}
