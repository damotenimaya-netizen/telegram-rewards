import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { RequestLoggingMiddleware } from './common/request-logging.middleware';
import { AllExceptionsFilter } from './common/exception.filter';
import { RateLimitMiddleware } from './common/rate-limit.middleware';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const requiredEnv = ['JWT_SECRET', 'TELEGRAM_BOT_TOKEN', 'CORS_ALLOWED_ORIGINS', 'DATABASE_URL'];
  const missing = requiredEnv.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS!.split(',').map((origin) => origin.trim());

  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('CORS policy: Origin not allowed'), false);
      }
    },
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  const requestLogger = new RequestLoggingMiddleware();
  const rateLimiter = new RateLimitMiddleware();
  app.use(requestLogger.use.bind(requestLogger));
  app.use(rateLimiter.use.bind(rateLimiter));

  const config = new DocumentBuilder()
    .setTitle('Damo Rewards API')
    .setDescription('API for Telegram rewards platform')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`Application started on port ${port}`);

  process.on('SIGTERM', async () => {
    logger.log('SIGTERM received, shutting down');
    await app.close();
    logger.log('Application shutdown complete');
  });

  process.on('SIGINT', async () => {
    logger.log('SIGINT received, shutting down');
    await app.close();
    logger.log('Application shutdown complete');
  });
}
bootstrap();
