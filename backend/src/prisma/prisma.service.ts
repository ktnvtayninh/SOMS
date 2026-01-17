import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Prisma Service - Kết nối Database Supabase
 * Singleton pattern để quản lý connection pool
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        super({
            log: process.env.NODE_ENV === 'development'
                ? ['query', 'info', 'warn', 'error']
                : ['error'],
            datasources: {
                db: {
                    url: process.env.DATABASE_URL,
                },
            },
        });
    }

    async onModuleInit() {
        await this.$connect();
        console.log('✅ Kết nối Database Supabase thành công');
    }

    async onModuleDestroy() {
        await this.$disconnect();
        console.log('🔌 Đã ngắt kết nối Database');
    }

    /**
     * Xử lý graceful shutdown cho Vercel serverless
     */
    async enableShutdownHooks() {
        process.on('beforeExit', async () => {
            await this.$disconnect();
        });
    }
}
