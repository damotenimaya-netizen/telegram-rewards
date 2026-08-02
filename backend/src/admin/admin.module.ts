import { Module, forwardRef } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { TasksModule } from '../tasks/tasks.module';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AdminTasksController } from './tasks.controller';

@Module({
  imports: [PrismaModule, forwardRef(() => AuthModule), TasksModule],
  providers: [AdminService],
  controllers: [AdminController, AdminTasksController],
  exports: [AdminService],
})
export class AdminModule {}
