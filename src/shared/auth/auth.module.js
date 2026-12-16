import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthenticationGuard, RolesGuard } from './guards.js';
import { AuthTokens, jwtSettings } from './tokens.js';

@Module({
  imports: [JwtModule.registerAsync({ useFactory: () => jwtSettings() })],
  providers: [AuthTokens, AuthenticationGuard, RolesGuard],
  exports: [AuthTokens, AuthenticationGuard, RolesGuard],
})
export class AuthModule {}
