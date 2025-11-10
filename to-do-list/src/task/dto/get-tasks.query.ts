import { IsEnum, IsIn, IsOptional } from 'class-validator';
import { TaskPriority } from '../enums/task-priority.enum';

export class GetTasksQueryDto {
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority; // filter

  @IsOptional()
  @IsIn(['priority', 'createdAt', 'updatedAt'])
  sort?: 'priority' | 'createdAt' | 'updatedAt'; // sort by

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc'; // sort order
}