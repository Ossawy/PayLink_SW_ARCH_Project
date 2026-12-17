import 'reflect-metadata';
import { randomBytes } from 'node:crypto';
import { describe, expect, test } from '@jest/globals';
import { JwtService } from '@nestjs/jwt';
import { AuthTokens, jwtSettings, Role } from './tokens.js';

describe('PayLink bearer tokens', () => {
  const secret = randomBytes(32).toString('hex');
  const settings = jwtSettings({ JWT_SECRET: secret });
  const signer = new JwtService({ secret });
  const tokens = new AuthTokens(new JwtService(settings));
  const user = { id: '00000000-0000-4000-8000-000000000021', role: Role.Customer };

  test('verifies identity and role from a signed expiring token', async () => {
    const accessToken = await tokens.issue(user);
    await expect(tokens.verify(accessToken)).resolves.toEqual(user);
  });

  test.each([
    ['expired', { expiresIn: -1 }],
    ['wrong algorithm', { algorithm: 'HS384' }],
    ['wrong issuer', { issuer: 'other-issuer' }],
    ['wrong audience', { audience: 'other-api' }],
    ['missing expiry', { expiresIn: undefined }],
  ])('rejects a token with %s', async (_case, changes) => {
    const options = { ...settings.signOptions, subject: user.id, ...changes };
    if (options.expiresIn === undefined) {
      delete options.expiresIn;
    }
    const token = await signer.signAsync({ role: user.role }, options);
    await expect(tokens.verify(token)).rejects.toMatchObject({ status: 401 });
  });

  test('rejects a token signed with another key', async () => {
    const otherSigner = new JwtService({ secret: randomBytes(32), signOptions: settings.signOptions });
    const token = await otherSigner.signAsync({ role: user.role }, { subject: user.id });
    await expect(tokens.verify(token)).rejects.toMatchObject({ status: 401 });
  });

  test('requires a production key while allowing an ephemeral test key', () => {
    expect(() => jwtSettings({ NODE_ENV: 'production' })).toThrow('JWT_SECRET is required');
    expect(() => jwtSettings({ NODE_ENV: 'production', JWT_SECRET: 'too-short' })).toThrow('JWT_SECRET');
    expect(jwtSettings({ NODE_ENV: 'test', JWT_SECRET: '' }).secret).toHaveLength(32);
  });
});
