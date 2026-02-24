import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { TASK_STATUS } from '../models/task.model';
import { MockTaskApiService } from './mock-task-api.service';

describe('MockTaskApiService', () => {
  let service: MockTaskApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MockTaskApiService);
  });

  it('seeds mocked tasks', async () => {
    const tasks = await firstValueFrom(service.listTasks());

    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.some((task) => task.status === TASK_STATUS.Todo)).toBe(true);
    expect(tasks.some((task) => task.status === TASK_STATUS.InProgress)).toBe(true);
    expect(tasks.some((task) => task.status === TASK_STATUS.Done)).toBe(true);
  });

  it('creates and persists a task', async () => {
    await firstValueFrom(
      service.createTask({
        title: 'New item',
        description: 'Created from test',
        status: TASK_STATUS.Todo
      })
    );

    const tasks = await firstValueFrom(service.listTasks());
    expect(tasks.some((task) => task.title === 'New item')).toBe(true);
  });

  it('moves a task to another column', async () => {
    const initial = await firstValueFrom(service.listTasks());
    const task = initial.find((item) => item.status === TASK_STATUS.Todo);

    expect(task).toBeDefined();

    if (!task) {
      return;
    }

    const updated = await firstValueFrom(service.moveTask(task.id, TASK_STATUS.Done, 0));
    const moved = updated.find((item) => item.id === task.id);

    expect(moved?.status).toBe(TASK_STATUS.Done);
    expect(moved?.order).toBe(0);
  });

  it('inserts at requested index when moving to another column', async () => {
    const initial = await firstValueFrom(service.listTasks());
    const task = initial.find((item) => item.status === TASK_STATUS.Todo && item.order === 2);

    expect(task).toBeDefined();

    if (!task) {
      return;
    }

    const updated = await firstValueFrom(service.moveTask(task.id, TASK_STATUS.Done, 0));
    const doneTasks = updated
      .filter((item) => item.status === TASK_STATUS.Done)
      .sort((a, b) => a.order - b.order);

    expect(doneTasks[0]?.id).toBe(task.id);
  });

  it('reorders within the same column', async () => {
    const initial = await firstValueFrom(service.listTasks());
    const task = initial.find((item) => item.status === TASK_STATUS.Todo && item.order === 0);

    expect(task).toBeDefined();

    if (!task) {
      return;
    }

    const updated = await firstValueFrom(service.moveTask(task.id, TASK_STATUS.Todo, 2));
    const todoTasks = updated
      .filter((item) => item.status === TASK_STATUS.Todo)
      .sort((a, b) => a.order - b.order);

    expect(todoTasks[2]?.id).toBe(task.id);
  });

  it('throws when updating a missing task', async () => {
    await expect(
      firstValueFrom(
        service.updateTask('missing', {
          title: 'No task'
        })
      )
    ).rejects.toThrow('Task not found');
  });

  it('throws when deleting a missing task', async () => {
    await expect(firstValueFrom(service.deleteTask('missing'))).rejects.toThrow('Task not found');
  });

  it('trims title and description when updating a task', async () => {
    const initial = await firstValueFrom(service.listTasks());
    const task = initial[0];

    const updated = await firstValueFrom(
      service.updateTask(task.id, {
        title: '  Trimmed title  ',
        description: '  Trimmed description  '
      })
    );

    expect(updated.title).toBe('Trimmed title');
    expect(updated.description).toBe('Trimmed description');
  });

  it('clamps move order below zero to index 0', async () => {
    const initial = await firstValueFrom(service.listTasks());
    const task = initial.find((item) => item.status === TASK_STATUS.Todo && item.order === 2);

    expect(task).toBeDefined();
    if (!task) {
      return;
    }

    const updated = await firstValueFrom(service.moveTask(task.id, TASK_STATUS.Done, -5));
    const doneTasks = updated
      .filter((item) => item.status === TASK_STATUS.Done)
      .sort((a, b) => a.order - b.order);

    expect(doneTasks[0]?.id).toBe(task.id);
  });

  it('clamps move order above max to last index', async () => {
    const initial = await firstValueFrom(service.listTasks());
    const task = initial.find((item) => item.status === TASK_STATUS.Todo && item.order === 0);

    expect(task).toBeDefined();
    if (!task) {
      return;
    }

    const updated = await firstValueFrom(service.moveTask(task.id, TASK_STATUS.Done, 999));
    const doneTasks = updated
      .filter((item) => item.status === TASK_STATUS.Done)
      .sort((a, b) => a.order - b.order);

    expect(doneTasks[doneTasks.length - 1]?.id).toBe(task.id);
  });

  it('normalizes source column order after moving task out', async () => {
    const initial = await firstValueFrom(service.listTasks());
    const task = initial.find((item) => item.status === TASK_STATUS.Todo && item.order === 1);

    expect(task).toBeDefined();
    if (!task) {
      return;
    }

    const updated = await firstValueFrom(service.moveTask(task.id, TASK_STATUS.Done, 0));
    const todoTasks = updated
      .filter((item) => item.status === TASK_STATUS.Todo)
      .sort((a, b) => a.order - b.order);

    expect(todoTasks.map((item) => item.order)).toEqual([0, 1]);
  });

  it('uses fallback id generation when crypto.randomUUID is unavailable', async () => {
    const originalCrypto = globalThis.crypto;
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.123456789);

    Object.defineProperty(globalThis, 'crypto', {
      value: {},
      configurable: true
    });

    try {
      const created = await firstValueFrom(
        service.createTask({
          title: 'Fallback ID task',
          description: 'Fallback path',
          status: TASK_STATUS.Todo
        })
      );

      expect(created.id).toContain('1700000000000-');
    } finally {
      Object.defineProperty(globalThis, 'crypto', {
        value: originalCrypto,
        configurable: true
      });
      nowSpy.mockRestore();
      randomSpy.mockRestore();
    }
  });
});
