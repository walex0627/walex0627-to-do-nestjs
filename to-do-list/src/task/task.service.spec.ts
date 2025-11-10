import { TaskService } from './task.service';
import { TaskPriority } from './enums/task-priority.enum';
import { NotFoundException } from '@nestjs/common';

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    service = new TaskService(); 
  });

  it('creates a task', () => {
    const created = service.create({
      title: 'A',
      description: 'B',
      priority: TaskPriority.MEDIUM,
    } as any);

    expect(created.id).toBeDefined();
    expect(created.title).toBe('A');
    expect(created.priority).toBe(TaskPriority.MEDIUM);
  });

  it('findAll without query returns all', () => {
    service.create({ title: 'L1', description: 'x', priority: TaskPriority.LOW } as any);
    service.create({ title: 'H1', description: 'y', priority: TaskPriority.HIGH } as any);

    const list = service.findAll();
    expect(list).toHaveLength(2);
  });

  it('filters by priority', () => {
    service.create({ title: 'low', description: 'x', priority: TaskPriority.LOW } as any);
    service.create({ title: 'high', description: 'x', priority: TaskPriority.HIGH } as any);

    const onlyHigh = service.findAll({ priority: TaskPriority.HIGH });
    expect(onlyHigh).toHaveLength(1);
    expect(onlyHigh[0].priority).toBe(TaskPriority.HIGH);
  });

  it('sorts by priority desc (HIGH → MEDIUM → LOW)', () => {
    service.create({ title: 'low', description: 'x', priority: TaskPriority.LOW } as any);
    service.create({ title: 'high', description: 'x', priority: TaskPriority.HIGH } as any);
    service.create({ title: 'med', description: 'x', priority: TaskPriority.MEDIUM } as any);

    const sorted = service.findAll({ sort: 'priority', order: 'desc' });
    expect(sorted.map(t => t.priority)).toEqual([
      TaskPriority.HIGH, TaskPriority.MEDIUM, TaskPriority.LOW,
    ]);
  });

  it('sorts by priority asc (LOW → MEDIUM → HIGH)', () => {
    service.create({ title: 'low', description: 'x', priority: TaskPriority.LOW } as any);
    service.create({ title: 'high', description: 'x', priority: TaskPriority.HIGH } as any);
    service.create({ title: 'med', description: 'x', priority: TaskPriority.MEDIUM } as any);

    const sorted = service.findAll({ sort: 'priority', order: 'asc' });
    expect(sorted.map(t => t.priority)).toEqual([
      TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH,
    ]);
  });

  it('sorts by createdAt desc (newest first)', () => {
    const a = service.create({ title: 'A', description: 'A', priority: TaskPriority.LOW } as any);
    const b = service.create({ title: 'B', description: 'B', priority: TaskPriority.LOW } as any);
    const c = service.create({ title: 'C', description: 'C', priority: TaskPriority.LOW } as any);

    // make it deterministic
    a.createdAt = new Date(1);
    b.createdAt = new Date(2);
    c.createdAt = new Date(3);

    const sorted = service.findAll({ sort: 'createdAt', order: 'desc' });
    expect(sorted.map(t => t.id)).toEqual([c.id, b.id, a.id]);
  });

  it('findOne returns the task or throws', () => {
    const created = service.create({ title: 'A', description: 'B', priority: TaskPriority.LOW } as any);
    expect(service.findOne(created.id)).toEqual(created);

    expect(() => service.findOne('00000000-0000-0000-0000-000000000000'))
      .toThrow(NotFoundException);
  });

  it('update modifies fields and bumps updatedAt', () => {
    const t = service.create({ title: 'A', description: 'B', priority: TaskPriority.LOW } as any);
    const before = t.updatedAt.getTime();

    const updated = service.update(t.id, { title: 'A2', priority: TaskPriority.HIGH } as any);
    expect(updated.title).toBe('A2');
    expect(updated.priority).toBe(TaskPriority.HIGH);
    expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(before);
  });

  it('remove deletes and then findOne throws', () => {
    const t = service.create({ title: 'X', description: 'Y', priority: TaskPriority.MEDIUM } as any);
    service.remove(t.id);
    expect(() => service.findOne(t.id)).toThrow(NotFoundException);
  });
});