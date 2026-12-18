import 'reflect-metadata';
import { afterAll, beforeAll, expect, test } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { AquaCoAdapter } from '../aquaco/index.js';
import { ElectroCoAdapter } from '../electroco/index.js';
import { BillerGatewayFactory, BillerIntegrationModule } from '../index.js';
import { NetCoAdapter } from '../netco/index.js';
import { TopUpNetAdapter } from '../topupnet/index.js';

let testingModule;
let factory;

beforeAll(async () => {
  testingModule = await Test.createTestingModule({ imports: [BillerIntegrationModule] }).compile();
  factory = testingModule.get(BillerGatewayFactory);
});

afterAll(() => testingModule?.close());

// The codes are written out because they must match billers.adapter_code in the seed data.
test.each([
  ['ELECTROCO', ElectroCoAdapter],
  ['AQUACO', AquaCoAdapter],
  ['TOPUPNET', TopUpNetAdapter],
  ['NETCO', NetCoAdapter],
])('finds the adapter for %s', (code, Adapter) => {
  expect(factory.get(code)).toBeInstanceOf(Adapter);
});

test.each(['GASCO', 'electroco', '', undefined])('refuses the unknown code %p with a clear error', (code) => {
  expect(() => factory.get(code)).toThrow(expect.objectContaining({ kind: 'Unavailable', code: 'BILLER_NOT_SUPPORTED' }));
});
