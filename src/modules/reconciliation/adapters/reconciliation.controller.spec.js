import 'reflect-metadata';
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { setupApp } from '../../../app.setup.js';
import { AuthModule } from '../../../shared/auth/auth.module.js';
import { AuthTokens, Role } from '../../../shared/auth/tokens.js';
import { ReconciliationService } from '../application/reconciliation.service.js';
import { ReconciliationController } from './reconciliation.controller.js';

describe('ReconciliationController access and validation', () => {
  const billerId = '00000000-0000-4000-8000-000000000020';
  const reportId = '00000000-0000-4000-8000-000000000099';
  const service = {
    runForBiller: jest.fn(async () => ({ id: reportId, billerId, reportDate: '2026-12-17', results: [] })),
    listReports: jest.fn(async () => [{ id: reportId, billerId, reportDate: '2026-12-17' }]),
    getReport: jest.fn(async () => ({ id: reportId, billerId, reportDate: '2026-12-17', results: [] })),
  };

  let app;
  let api;
  let adminToken;
  let supportToken;
  let customerToken;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      imports: [AuthModule],
      controllers: [ReconciliationController],
      providers: [{ provide: ReconciliationService, useValue: service }],
    }).compile();
    app = setupApp(testingModule.createNestApplication());
    await app.init();
    api = request(app.getHttpServer());

    const tokens = app.get(AuthTokens);
    adminToken = await tokens.issue({ id: '00000000-0000-4000-8000-000000000001', role: Role.Administrator });
    supportToken = await tokens.issue({ id: '00000000-0000-4000-8000-000000000002', role: Role.Support });
    customerToken = await tokens.issue({ id: '00000000-0000-4000-8000-000000000003', role: Role.Customer });
  });

  afterAll(async () => {
    await app?.close();
  });

  it('rejects unauthenticated and Customer requests', async () => {
    await api.get('/admin/reconciliation/reports').expect(401);
    await api.get('/admin/reconciliation/reports').auth(customerToken, { type: 'bearer' }).expect(403);
    await api.post('/admin/reconciliation/runs')
      .auth(customerToken, { type: 'bearer' })
      .send({ billerId, settlementDate: '2026-12-17' })
      .expect(403);
  });

  it('allows Support to read reports but restricts triggering runs to Administrators', async () => {
    await api.get('/admin/reconciliation/reports')
      .auth(supportToken, { type: 'bearer' })
      .expect(200);
    await api.get(`/admin/reconciliation/reports/${reportId}`)
      .auth(supportToken, { type: 'bearer' })
      .expect(200);
    await api.post('/admin/reconciliation/runs')
      .auth(supportToken, { type: 'bearer' })
      .send({ billerId, settlementDate: '2026-12-17' })
      .expect(403);
  });

  it('allows Administrators to trigger a reconciliation run and validates inputs', async () => {
    const res = await api.post('/admin/reconciliation/runs')
      .auth(adminToken, { type: 'bearer' })
      .send({ billerId, settlementDate: '2026-12-17' })
      .expect(201);
    expect(res.body.id).toBe(reportId);

    await api.post('/admin/reconciliation/runs')
      .auth(adminToken, { type: 'bearer' })
      .send({ billerId: 'not-a-uuid', settlementDate: '2026-12-17' })
      .expect(400);

    await api.get('/admin/reconciliation/reports/not-a-uuid')
      .auth(adminToken, { type: 'bearer' })
      .expect(400);
  });
});
