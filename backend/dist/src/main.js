"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: [
            'http://localhost:3000',
            'http://localhost:3001',
            process.env.FRONTEND_URL || '',
        ].filter(Boolean),
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        credentials: true,
    });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const config = new swagger_1.DocumentBuilder()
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
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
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
//# sourceMappingURL=main.js.map