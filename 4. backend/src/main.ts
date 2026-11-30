import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { StructuredLogger } from './observability/structured-logger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.useLogger(app.get(StructuredLogger));
  app.enableShutdownHooks();

  // Allow only the known frontend origins.
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'https://event-driven-booking-system.onrender.com',
      'https://dannychen27.github.io',
    ],
  });

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
