import { TaskPriority } from '../enums/task-priority.enum';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  createdAt: Date;
  updatedAt: Date;
}