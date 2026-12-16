import { randomUUID } from 'node:crypto';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ApiErrorFilter } from './shared/errors/api-error.filter.js';

/** HTTP settings that main.js and the API tests share. Call it before app.init() or app.listen(). */
export function setupApp(app) {
  app.use((request, response, next) => {
    request.id = randomUUID();
    response.setHeader('X-Request-Id', request.id);
    next();
  });
  app.useGlobalFilters(new ApiErrorFilter());

  const description = new DocumentBuilder()
    .setTitle('PayLink API')
    .setDescription('Pay bills from a digital wallet. Amounts are strings in EGP, such as "352.50".')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, description));
  return app;
}
