import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix - all routes: /api/...
  app.setGlobalPrefix('api');

  // CORS - Angular frontend connect wenna
  app.enableCors({
    origin: 'http://localhost:4200', // Angular default port
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  });

  // Global validation pipe - DTO validation auto karanna
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,       // Extra fields remove karanna
      forbidNonWhitelisted: true,
      transform: true,       // Auto type conversion
    }),
  );

  // Swagger API docs - http://localhost:3000/api/docs
  const config = new DocumentBuilder()
    .setTitle('E-Commerce API')
    .setDescription('Full Stack E-Commerce REST API')
    .setVersion('1.0')
    .addBearerAuth() // JWT auth swagger waladi
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();