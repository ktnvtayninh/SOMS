import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { TaskController } from './task.controller';
import { WorkCategoryService } from './work-category.service';
import { TaskService } from './task.service';
import { SubmissionService } from './submission.service';

@Module({
    imports: [PrismaModule],
    controllers: [TaskController],
    providers: [WorkCategoryService, TaskService, SubmissionService],
    exports: [WorkCategoryService, TaskService, SubmissionService],
})
export class TaskModule { }
