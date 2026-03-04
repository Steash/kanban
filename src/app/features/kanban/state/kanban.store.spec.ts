import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { TaskApiService } from '../../../core/api/task-api.service';
import { TASK_STATUS, Task } from '../../../core/models/task.model';
import { KanbanStore } from './kanban.store';

const sampleTasks: Task[] = [
  {
    id: '1',
    title: 'Todo task',
    description: 'Todo description',
    status: TASK_STATUS.Todo,
    order: 0,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z'
  },
  {
    id: '2',
    title: 'In progress task',
    description: 'In progress description',
    status: TASK_STATUS.InProgress,
    order: 0,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z'
  },
  {
    id: '3',
    title: 'Done task',
    description: 'Done description',
    status: TASK_STATUS.Done,
    order: 0,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z'
  }
];

describe('KanbanStore', () => {
  let store: InstanceType<typeof KanbanStore>;
  let api: {
    listTasks: ReturnType<typeof vi.fn>;
    createTask: ReturnType<typeof vi.fn>;
    updateTask: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
    moveTask: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    const movedTasks: Task[] = [
      { ...sampleTasks[0], status: TASK_STATUS.Done, order: 1 },
      ...sampleTasks.slice(1)
    ];

    api = {
      listTasks: vi.fn().mockReturnValue(of(sampleTasks)),
      createTask: vi.fn().mockReturnValue(of(sampleTasks[0])),
      updateTask: vi.fn().mockReturnValue(of(sampleTasks[0])),
      deleteTask: vi.fn().mockReturnValue(of(void 0)),
      moveTask: vi.fn().mockReturnValue(of(movedTasks))
    };

    TestBed.configureTestingModule({
      providers: [{ provide: TaskApiService, useValue: api }]
    });

    store = TestBed.inject(KanbanStore);
  });

  it('loads tasks and computes counts', async () => {
    await store.loadTasks();

    expect(store.tasks().length).toBe(3);
    expect(store.todoCount()).toBe(1);
    expect(store.inProgressCount()).toBe(1);
    expect(store.doneCount()).toBe(1);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('sets error when loadTasks fails', async () => {
    api.listTasks.mockReturnValueOnce(throwError(() => new Error('List failed')));

    await store.loadTasks();

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('List failed');
    expect(store.tasks()).toEqual([]);
  });

  it('uses fallback error when loadTasks throws non-Error', async () => {
    api.listTasks.mockReturnValueOnce(throwError(() => 'bad'));

    await store.loadTasks();

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Could not load tasks');
  });

  it('adds task optimistically and replaces with server response', async () => {
    const payload = {
      title: 'Created task',
      description: 'Created description',
      status: TASK_STATUS.Todo
    };

    await store.addTask(payload);

    expect(api.createTask).toHaveBeenCalledWith(payload);
    expect(api.listTasks).not.toHaveBeenCalled();
    expect(store.tasks().length).toBe(1);
    expect(store.tasks()[0].id).toBe(sampleTasks[0].id);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('sets error when addTask fails', async () => {
    api.createTask.mockReturnValueOnce(throwError(() => new Error('Create failed')));

    await store.addTask({
      title: 'Created task',
      description: 'Created description',
      status: TASK_STATUS.Todo
    });

    expect(api.listTasks).not.toHaveBeenCalled();
    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Create failed');
  });

  it('uses fallback error when addTask throws non-Error', async () => {
    api.createTask.mockReturnValueOnce(throwError(() => 'bad'));

    await store.addTask({
      title: 'Created task',
      description: 'Created description',
      status: TASK_STATUS.Todo
    });

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Could not create task');
  });

  it('updates task optimistically and confirms with server response', async () => {
    await store.loadTasks();
    await store.updateTask('1', { title: 'Updated title' });

    expect(api.updateTask).toHaveBeenCalledWith('1', { title: 'Updated title' });
    expect(api.listTasks).toHaveBeenCalledTimes(1);
    expect(store.tasks().length).toBe(3);
    expect(store.tasks().find((t) => t.id === '1')?.title).toBe(sampleTasks[0].title);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('uses fallback error when updateTask throws non-Error', async () => {
    api.updateTask.mockReturnValueOnce(throwError(() => 'bad'));

    await store.updateTask('1', { title: 'Updated title' });

    expect(api.listTasks).not.toHaveBeenCalled();
    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Could not update task');
  });

  it('deletes task optimistically without a follow-up fetch', async () => {
    await store.loadTasks();
    await store.deleteTask('1');

    expect(api.deleteTask).toHaveBeenCalledWith('1');
    expect(api.listTasks).toHaveBeenCalledTimes(1);
    expect(store.tasks().length).toBe(2);
    expect(store.tasks().find((t) => t.id === '1')).toBeUndefined();
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('sets error when deleteTask fails', async () => {
    api.deleteTask.mockReturnValueOnce(throwError(() => new Error('Delete failed')));

    await store.deleteTask('1');

    expect(api.listTasks).not.toHaveBeenCalled();
    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Delete failed');
  });

  it('uses fallback error when deleteTask throws non-Error', async () => {
    api.deleteTask.mockReturnValueOnce(throwError(() => 'bad'));

    await store.deleteTask('1');

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Could not delete task');
  });

  it('moves task using API and updates state', async () => {
    await store.moveTask('1', TASK_STATUS.Done, 0);

    expect(api.moveTask).toHaveBeenCalledWith('1', TASK_STATUS.Done, 0);
    expect(api.listTasks).not.toHaveBeenCalled();
    expect(store.tasks().length).toBe(3);
    expect(store.doneCount()).toBe(2);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('sets error when moveTask fails', async () => {
    api.moveTask.mockReturnValueOnce(throwError(() => new Error('Move failed')));

    await store.moveTask('1', TASK_STATUS.Done, 0);

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Move failed');
  });

  it('uses fallback error when moveTask throws non-Error', async () => {
    api.moveTask.mockReturnValueOnce(throwError(() => 'bad'));

    await store.moveTask('1', TASK_STATUS.Done, 0);

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Could not move task');
  });
});
