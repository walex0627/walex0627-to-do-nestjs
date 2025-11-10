import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './entities/task.entity';
import { TaskPriority } from './enums/task-priority.enum';
import { randomUUID } from 'crypto';

type ListQuery = {
  priority?: TaskPriority; 
  sort?: 'priority' | 'createdAt' | 'updatedAt';
  order?: 'asc' | 'desc';
};

@Injectable()
export class TaskService {
  private tasks: Task[] = [];

  create(dto: CreateTaskDto): Task {
    const now = new Date();
    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.push(task);
    return task;
  }

  findAll(query?: ListQuery): Task[] {
    let result = [...this.tasks];

    // filter by priority (enum vs enum)
    if (query?.priority) {
      result = result.filter((t) => t.priority === query.priority);
    }

    const sort = query?.sort;
    const order: 'asc' | 'desc' = query?.order ?? 'asc';

    if (sort === 'priority') {
      const rank: Record<TaskPriority, number> = {
        [TaskPriority.HIGH]: 3,
        [TaskPriority.MEDIUM]: 2,
        [TaskPriority.LOW]: 1,
      };
      result.sort((a, b) => {
        const diff = rank[a.priority] - rank[b.priority];
        return order === 'asc' ? diff : -diff;
      });
    } else if (sort === 'createdAt' || sort === 'updatedAt') {
      result.sort((a, b) => {
        const av = sort === 'createdAt' ? a.createdAt : a.updatedAt;
        const bv = sort === 'createdAt' ? b.createdAt : b.updatedAt;
        const diff = av.getTime() - bv.getTime();
        return order === 'asc' ? diff : -diff;
      });
    }

    return result;
  }

  findOne(id: string): Task {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) throw new NotFoundException(`Task with id "${id}" not found`);
    return task;
  }

  update(id: string, dto: UpdateTaskDto): Task {
    const task = this.findOne(id);
    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    if (dto.priority !== undefined) task.priority = dto.priority;
    task.updatedAt = new Date();
    return task;
  }

  remove(id: string): void {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new NotFoundException(`Task with id "${id}" not found`);
    this.tasks.splice(idx, 1);
  }
}