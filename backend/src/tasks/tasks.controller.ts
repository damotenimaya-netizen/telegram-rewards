import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CompleteTaskDto } from './dto/complete-task.dto';

@ApiTags('tasks')
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async listTasks() {
    return this.tasksService.listTasks();
  }

  @Get(':id')
  async getTask(@Param('id') id: string) {
    return this.tasksService.getTask(id);
  }

  @Post(':id/complete')
  async completeTask(@Param('id') id: string, @Body() dto: CompleteTaskDto) {
    return this.tasksService.completeTask(id, dto.telegramId);
  }

  @Get('user/:telegramId')
  async getUserTasks(@Param('telegramId') telegramId: string) {
    return this.tasksService.getUserCompletions(telegramId);
  }
}
