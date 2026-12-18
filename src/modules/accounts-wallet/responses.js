import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class AccountDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, enum: ['Customer', 'Agent', 'Support', 'Administrator'] })
  role;

  @ApiProperty({ type: String, enum: ['Basic', 'Verified'] })
  verificationLevel;

  @ApiProperty({ type: Boolean, description: 'Blocked by support' })
  manualBlocked;

  @ApiProperty({ type: String, format: 'date-time', nullable: true, description: 'The end of an automatic block' })
  blockedUntil;

  @ApiProperty({ type: Boolean, description: 'Blocked now, by support or automatically' })
  blocked;
}

export class ProfileDto extends AccountDto {
  @ApiProperty({ type: String, example: 'mona@example.test' })
  identifier;

  @ApiProperty({ type: String, nullable: true, example: 'mona@example.test' })
  email;

  @ApiProperty({ type: String, nullable: true, example: '+201000000000' })
  phoneNumber;
}

export class AccountStatusDto extends AccountDto {
  @ApiProperty({ type: String, format: 'uuid' })
  walletId;
}

export class LoginDto {
  @ApiProperty({ type: String, description: 'Send it as "Authorization: Bearer <token>"' })
  accessToken;

  @ApiProperty({ type: String, example: 'Bearer' })
  tokenType;
}

export class RegisterRequestDto {
  @ApiProperty({ type: String, example: 'mona@example.test', description: 'The name for the login' })
  identifier;

  @ApiProperty({ type: String, description: 'At least 15 characters' })
  password;

  @ApiProperty({ type: String, required: false, example: 'mona@example.test' })
  email;

  @ApiProperty({ type: String, required: false, example: '+201000000000' })
  phoneNumber;
}

export class LoginRequestDto {
  @ApiProperty({ type: String, example: 'mona@example.test' })
  identifier;

  @ApiProperty({ type: String })
  password;
}

export class ReasonDto {
  @ApiProperty({ type: String, example: 'The customer called us', description: '1 to 500 characters, saved in the audit log' })
  reason;
}

export class OptionalReasonDto {
  @ApiProperty({ type: String, required: false, example: 'Documents checked' })
  reason;
}

export class WalletDto {
  @ApiProperty({ type: String, format: 'uuid' })
  walletId;

  @ApiProperty({ type: String, example: 'EGP' })
  currency;

  @ApiProperty({ type: String, example: '647.50', description: 'The customer can spend this' })
  available;

  @ApiProperty({ type: String, example: '352.50', description: 'Reserved for payments that are not finished' })
  held;
}

export class WalletTransactionDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, example: 'PL-A58D0470DCDC2C54', description: 'The payment or the deposit' })
  reference;

  @ApiProperty({ type: String, enum: ['WalletTopUp', 'FundHold', 'HoldCapture', 'HoldRelease', 'CommissionCredit'] })
  type;

  @ApiProperty({ type: String, example: '352.50' })
  amount;

  @ApiProperty({ type: String, example: '-352.50' })
  availableDelta;

  @ApiProperty({ type: String, example: '352.50' })
  heldDelta;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt;

  @ApiProperty({ type: String, example: 'Completed', description: 'The status of the payment or the deposit' })
  status;
}

export class DepositDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String })
  reference;

  @ApiProperty({ type: String, example: '100.00' })
  amount;

  @ApiProperty({ type: String, enum: ['Confirmed', 'Rejected'] })
  status;
}
