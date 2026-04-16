import { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { GlobalExceptionFilter } from '../filters/global-exception.filter';
import { CBDBServerValidationPipe } from '../pipes/logging-validation.pipe';
import { DocsModule } from '../../docs/docs.module';
import { envConfig } from '../../config/env.config';

/**
 * Common bootstrap configuration for both server and desktop apps
 * Ensures consistent setup across environments
 */
export function setupCommonAppFeatures(app: INestApplication, port: number): void {
  // Set global API prefix - MUST be done before documentation setup
  app.setGlobalPrefix('api');

  // Security headers via helmet
  app.use(helmet({
    // Allow Swagger/Scalar UI to load inline scripts and styles
    contentSecurityPolicy: false,
  }));

  // Global exception filter to return error details
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global CBDB Server validation pipe with logging and transformation
  app.useGlobalPipes(new CBDBServerValidationPipe());

  // Enable CORS with restricted origins from environment configuration
  const corsOrigin = envConfig.CORS_ORIGIN;
  app.enableCors({
    origin: corsOrigin.split(',').map(o => o.trim()),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Graph-Strategy'],
    credentials: true,
  });

  // Setup API documentation with proper /api prefix handling and actual port
  DocsModule.setup(app, port);
}
