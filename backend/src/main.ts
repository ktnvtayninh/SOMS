import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS cho frontend
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      process.env.FRONTEND_URL || '',
    ].filter(Boolean),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('SOMS API')
    .setDescription('Smart Operations Management System - Bưu điện Tây Ninh')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Xác thực', 'Đăng nhập, đăng ký, quản lý token')
    .addTag('Đơn vị', 'Quản lý TTVH, BCVH, BCP')
    .addTag('Người dùng', 'Quản lý nhân viên, bưu tá')
    .addTag('Giao hàng', 'Import, phân công, theo dõi đơn hàng')
    .addTag('GIS', 'Quản lý vùng phân phát')
    .addTag('KPI', 'Cấu hình và xác nhận KPI')
    .addTag('Ticket', 'Quản lý sự cố, khiếu nại')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║   🚀 SOMS Backend đang chạy!                              ║
  ║                                                           ║
  ║   📍 API:     http://localhost:${port}/api                   ║
  ║   📚 Swagger: http://localhost:${port}/api/docs              ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
}

bootstrap();
