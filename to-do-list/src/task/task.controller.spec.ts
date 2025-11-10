import { Test, TestingModule } from '@nestjs/testing';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { TaskPriority } from './enums/task-priority.enum';
import { NotFoundException } from '@nestjs/common';

describe('TaskController', () => {
  let controller: TaskController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TaskController],
      providers: [TaskService], 
    }).compile();

    controller = module.get<TaskController>(TaskController);
  });

  it('creates and returns a task', () => {
    const dto = { title: 'A', description: 'B', priority: TaskPriority.MEDIUM };
    const created = controller.create(dto as any);
    expect(created).toMatchObject(dto);
    expect(created.id).toBeDefined();
  });

  it('lists tasks (no query)', () => {
    controller.create({ title: 'L1', description: 'X', priority: TaskPriority.LOW } as any);
    controller.create({ title: 'H1', description: 'Y', priority: TaskPriority.HIGH } as any);
    const all = controller.findAll({} as any);
    expect(all).toHaveLength(2);
  });

  it('lists tasks sorted by priority desc (HIGH → MEDIUM → LOW)', () => {
    controller.create({ title: 'L', description: 'x', priority: TaskPriority.LOW } as any);
    controller.create({ title: 'H', description: 'x', priority: TaskPriority.HIGH } as any);
    controller.create({ title: 'M', description: 'x', priority: TaskPriority.MEDIUM } as any);

    const sorted = controller.findAll({ sort: 'priority', order: 'desc' } as any);
    expect(sorted.map(t => t.priority)).toEqual([
      TaskPriority.HIGH, TaskPriority.MEDIUM, TaskPriority.LOW,
    ]);
  });

  it('filters by priority (only HIGH)', () => {
    controller.create({ title: 'low', description: 'x', priority: TaskPriority.LOW } as any);
    controller.create({ title: 'high', description: 'x', priority: TaskPriority.HIGH } as any);
    const onlyHigh = controller.findAll({ priority: TaskPriority.HIGH } as any);
    expect(onlyHigh).toHaveLength(1);
    expect(onlyHigh[0].priority).toBe(TaskPriority.HIGH);
  });

  it('gets one by id & deletes', () => {
    const created = controller.create({ title: 'A', description: 'B', priority: TaskPriority.LOW } as any);

    const got = controller.findOne(created.id);
    expect(got.id).toBe(created.id);

    const result = controller.remove(created.id);
    expect(result).toEqual({ message: 'Task deleted' });

    expect(() => controller.findOne(created.id)).toThrow(NotFoundException);
  });

  it('updates a task', () => {
    const created = controller.create({ title: 'A', description: 'B', priority: TaskPriority.LOW } as any);
    const updated = controller.update(created.id, { description: 'B2', priority: TaskPriority.HIGH } as any);
    expect(updated.description).toBe('B2');
    expect(updated.priority).toBe(TaskPriority.HIGH);
  });
});