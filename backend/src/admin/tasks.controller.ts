import { Controller, Post, Patch, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TasksService } from '../tasks/tasks.service';
import { AuditService } from '../audit/audit.service';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';
import { UpdateTaskDto } from '../tasks/dto/update-task.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/tasks')
export class AdminTasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly auditService: AuditService,
  ) {}

  @Post()
  async createTask(@Request() req: any, @Body() dto: CreateTaskDto) {
    const task = await this.tasksService.createTask(dto);
    await this.auditService.logAdminAction({
      adminUserId: req.user?.userId,
      action: 'Create task',
      targetType: 'Task',
      targetId: task.id,
      metadata: { title: task.title, rewardCoins: task.rewardCoins, status: task.status },
    });
    return task;
  }

  @Patch(':id')
  async updateTask(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
    const existingTask = await this.tasksService.getTask(id);
    const task = await this.tasksService.updateTask(id, dto);
    const changedFields = Object.keys(dto).filter((key) => (dto as any)[key] !== undefined);
    await this.auditService.logAdminAction({
      adminUserId: req.user?.userId,
      action: 'Edit task',
      targetType: 'Task',
      targetId: task.id,
      metadata: {
        changedFields,
        oldValues: changedFields.reduce((acc, key) => ({
          ...acc,
          [key]: (existingTask as any)[key],
        }), {}),
        newValues: changedFields.reduce((acc, key) => ({
          ...acc,
          [key]: (dto as any)[key],
        }), {}),
      },
    });
    return task;
  }

  @Delete(':id')
  async deleteTask(@Request() req: any, @Param('id') id: string) {
    const task = await this.tasksService.getTask(id);
    const deleted = await this.tasksService.deleteTask(id);
    await this.auditService.logAdminAction({
      adminUserId: req.user?.userId,
      action: 'Delete task',
      targetType: 'Task',
      targetId: task.id,
      metadata: { title: task.title, rewardCoins: task.rewardCoins },
    });
    return deleted;
  }

  @Post('completions/:completionId/verify')
  async verifyCompletion(@Request() req: any, @Param('completionId') completionId: string) {
    const result = await this.tasksService.verifyTaskCompletion(completionId);
    await this.auditService.logAdminAction({
      adminUserId: req.user?.userId,
      action: 'Verify task completion',
      targetType: 'TaskCompletion',
      targetId: completionId,
      metadata: { taskId: result.taskId, userId: result.userId },
    });
    return result;
  }
}
