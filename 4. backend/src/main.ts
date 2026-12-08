import type { Application } from 'express';
import { createAppValidationPipe } from './config/validation';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { StructuredLogger } from './observability/structured-logger';
import { resolveFrontendOrigin } from './config/frontend-origin';

async function bootstrap() {
  console.log(`[Runtime] Node.js ${process.version}`);

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Render proxy chain verified with a three-hop trust configuration.
  const expressInstance: unknown = app.getHttpAdapter().getInstance();
  const expressApp = expressInstance as Application;
  expressApp.set('trust proxy', 3);

  app.useLogger(app.get(StructuredLogger));

  app.useGlobalPipes(createAppValidationPipe());
  app.enableShutdownHooks();

  const frontendOrigin = resolveFrontendOrigin();

  app.enableCors({
    origin: [frontendOrigin],
  });

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}

void bootstrap();
