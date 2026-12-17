import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { CATALOG_PORT } from '../../shared/contracts/ports.js';
import { AuditModule } from '../audit/index.js';
import { BillerIntegrationModule } from '../biller-integration/index.js';
import { CatalogAdminController } from './catalog-admin.controller.js';
import { CatalogAdminService } from './catalog-admin.service.js';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';

/** Billers and their services. Provides CATALOG_PORT. Owner: Hamza. */
@Module({
  imports: [AuthModule, AuditModule, BillerIntegrationModule],
  controllers: [CatalogController, CatalogAdminController],
  providers: [CatalogService, CatalogAdminService, { provide: CATALOG_PORT, useExisting: CatalogService }],
  exports: [CATALOG_PORT],
})
export class BillerCatalogModule {}
