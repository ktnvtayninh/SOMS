import { PrismaService } from '../prisma/prisma.service';
export interface ImportResult {
    totalRows: number;
    successRows: number;
    failedRows: number;
    errors: {
        row: number;
        message: string;
    }[];
    batchId: string;
}
export declare class ExcelImportService {
    private prisma;
    constructor(prisma: PrismaService);
    importDeliveries(buffer: Buffer, fileName: string, userId: string): Promise<ImportResult>;
    private mapRowToDelivery;
    private findColumnValue;
    private mapDeliveryType;
    private parseNumber;
    private parseDate;
    private createOrUpdateDelivery;
}
