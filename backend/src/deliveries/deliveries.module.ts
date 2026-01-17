import { Module } from '@nestjs/common';
import { DeliveriesController } from './deliveries.controller';
import { DeliveriesService } from './deliveries.service';
import { LatencyCalculationService } from './latency-calculation.service';
import { ExcelImportService } from './excel-import.service';

@Module({
    controllers: [DeliveriesController],
    providers: [DeliveriesService, LatencyCalculationService, ExcelImportService],
    exports: [DeliveriesService, LatencyCalculationService],
})
export class DeliveriesModule { }
