import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { UsersModule } from './users/users.module';
import { DeliveriesModule } from './deliveries/deliveries.module';
import { GisModule } from './gis/gis.module';
import { PermissionsModule } from './permissions/permissions.module';
import { TicketsModule } from './tickets/tickets.module';
import { ReportsModule } from './reports/reports.module';
import { KpiModule } from './kpi/kpi.module';
import { AlertsModule } from './alerts/alerts.module';
import { TaskModule } from './task/task.module';

@Module({
  imports: [
    // Config module - load .env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    // Database
    PrismaModule,
    // Feature modules
    AuthModule,
    OrganizationsModule,
    UsersModule,
    DeliveriesModule,
    GisModule,
    PermissionsModule,
    TicketsModule,
    ReportsModule,
    KpiModule,
    AlertsModule,
    TaskModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
