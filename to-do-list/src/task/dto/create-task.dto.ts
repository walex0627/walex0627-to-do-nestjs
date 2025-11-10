import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { TaskPriority } from '../enums/task-priority.enum';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsEnum(TaskPriority, { message: 'priority must be one of: high, medium, low' })
  priority!: TaskPriority;
}