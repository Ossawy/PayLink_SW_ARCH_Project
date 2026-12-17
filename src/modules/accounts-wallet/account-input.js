import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { isUuid } from '../../shared/auth/tokens.js';

function allowFields(input, allowed) {
  if (!input || typeof input !== 'object' || Array.isArray(input)
    || Object.keys(input).some((field) => !allowed.includes(field))) {
    throw new BadRequestException('Invalid or unexpected fields');
  }
}

function validIdentifier(identifier) {
  return typeof identifier === 'string' && identifier.length <= 255 && /^[^\s\p{Cc}]+$/u.test(identifier);
}

function validPassword(password) {
  return typeof password === 'string' && Boolean(password.trim()) && Buffer.byteLength(password) <= 256;
}

export function parseLogin(input) {
  allowFields(input, ['identifier', 'password']);
  const { identifier, password } = input;
  if (!validIdentifier(identifier) || !validPassword(password)) {
    throw new UnauthorizedException('Invalid credentials');
  }
  return { identifier, password };
}

export function parseRegistration(input) {
  allowFields(input, ['identifier', 'password', 'email', 'phoneNumber']);
  const { identifier, password, email, phoneNumber } = input;
  if (!validIdentifier(identifier)) {
    throw new BadRequestException('Invalid identifier');
  }
  if (!validPassword(password) || [...password].length < 15) {
    throw new BadRequestException('Invalid password');
  }
  if (email !== undefined && (typeof email !== 'string' || email.length > 255
    || !/^[^\s@\p{Cc}]+@[^\s@\p{Cc}]+\.[^\s@\p{Cc}]+$/u.test(email))) {
    throw new BadRequestException('Invalid email');
  }
  if (phoneNumber !== undefined && (typeof phoneNumber !== 'string' || !/^\+?\d{7,15}$/.test(phoneNumber))) {
    throw new BadRequestException('Invalid phoneNumber');
  }
  return { identifier, password, email, phoneNumber };
}

export function targetId(id) {
  if (!isUuid(id)) {
    throw new BadRequestException('Invalid account id');
  }
  return id;
}

export function parseReason(input, defaultReason) {
  allowFields(input, ['reason']);
  const { reason = defaultReason } = input;
  if (typeof reason !== 'string' || reason.length > 500 || !reason.trim() || reason.includes('\u0000')) {
    throw new BadRequestException('A reason of 1 to 500 characters is required');
  }
  return reason.trim();
}
