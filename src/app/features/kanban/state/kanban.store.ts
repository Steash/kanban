import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';

import { TaskApiService } from '../../../core/api/task-api.service';
import {
  CreateTaskPayload,
  TASK_STATUS,
  Task,
  TaskStatus,
  UpdateTaskPayload
} from '../../../core/models/task.model';

interface KanbanState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

const initialState: KanbanState = {
  tasks: [],
  loading: false,
  error: null
};

const sortByOrder = (tasks: Task[]): Task[] => {
  return [...tasks].sort((a, b) => a.order - b.order);
};

const applyOptimisticMove = (tasks: Task[], id: string, toStatus: TaskStatus, toOrder: number): Task[] => {
  const movingTask = tasks.find((t) => t.id === id);
  if (!movingTask) return tasks;

  const filterGroup = (status: TaskStatus) =>
    tasks.filter((t) => t.status === status && t.id !== id).sort((a, b) => a.order - b.order);

  const groups: Record<TaskStatus, Task[]> = {
    [TASK_STATUS.Todo]: filterGroup(TASK_STATUS.Todo),
    [TASK_STATUS.InProgress]: filterGroup(TASK_STATUS.InProgress),
    [TASK_STATUS.Done]: filterGroup(TASK_STATUS.Done)
  };

  const destination = groups[toStatus];
  const bounded = Math.max(0, Math.min(toOrder, destination.length));
  destination.splice(bounded, 0, {
    ...movingTask,
    status: toStatus,
    order: bounded,
    updatedAt: new Date().toISOString()
  });

  return [
    ...groups[TASK_STATUS.Todo].map((t, i) => ({ ...t, order: i })),
    ...groups[TASK_STATUS.InProgress].map((t, i) => ({ ...t, order: i })),
    ...groups[TASK_STATUS.Done].map((t, i) => ({ ...t, order: i }))
  ];
};

export const KanbanStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    todoTasks: computed(() =>
      sortByOrder(store.tasks().filter((task) => task.status === TASK_STATUS.Todo))
    ),
    inProgressTasks: computed(() =>
      sortByOrder(store.tasks().filter((task) => task.status === TASK_STATUS.InProgress))
    ),
    doneTasks: computed(() =>
      sortByOrder(store.tasks().filter((task) => task.status === TASK_STATUS.Done))
    ),
    todoCount: computed(() => store.tasks().filter((task) => task.status === TASK_STATUS.Todo).length),
    inProgressCount: computed(() =>
      store.tasks().filter((task) => task.status === TASK_STATUS.InProgress).length
    ),
    doneCount: computed(() => store.tasks().filter((task) => task.status === TASK_STATUS.Done).length)
  })),
  withMethods((store, api = inject(TaskApiService)) => ({
    async loadTasks(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const tasks = await firstValueFrom(api.listTasks());
        patchState(store, { tasks, loading: false });
      } catch (error) {
        patchState(store, {
          loading: false,
          error: error instanceof Error ? error.message : 'Could not load tasks'
        });
      }
    },

    async addTask(payload: CreateTaskPayload): Promise<void> {
      const status = payload.status ?? TASK_STATUS.Todo;
      const tempId = `temp-${Date.now()}`;
      const now = new Date().toISOString();
      const optimisticTask: Task = {
        id: tempId,
        title: payload.title.trim(),
        description: payload.description.trim(),
        status,
        createdAt: now,
        updatedAt: now,
        order: store.tasks().filter((t) => t.status === status).length
      };

      patchState(store, { tasks: [...store.tasks(), optimisticTask], error: null });

      try {
        const saved = await firstValueFrom(api.createTask(payload));
        patchState(store, { tasks: store.tasks().map((t) => (t.id === tempId ? saved : t)) });
      } catch (error) {
        patchState(store, {
          tasks: store.tasks().filter((t) => t.id !== tempId),
          error: error instanceof Error ? error.message : 'Could not create task'
        });
      }
    },

    async updateTask(id: string, payload: UpdateTaskPayload): Promise<void> {
      const previousTasks = store.tasks();
      patchState(store, {
        tasks: store
          .tasks()
          .map((t) => (t.id === id ? { ...t, ...payload, updatedAt: new Date().toISOString() } : t)),
        error: null
      });

      try {
        const updated = await firstValueFrom(api.updateTask(id, payload));
        patchState(store, { tasks: store.tasks().map((t) => (t.id === id ? updated : t)) });
      } catch (error) {
        patchState(store, {
          tasks: previousTasks,
          error: error instanceof Error ? error.message : 'Could not update task'
        });
      }
    },

    async deleteTask(id: string): Promise<void> {
      const previousTasks = store.tasks();
      patchState(store, { tasks: store.tasks().filter((t) => t.id !== id), error: null });

      try {
        await firstValueFrom(api.deleteTask(id));
      } catch (error) {
        patchState(store, {
          tasks: previousTasks,
          error: error instanceof Error ? error.message : 'Could not delete task'
        });
      }
    },

    async moveTask(id: string, toStatus: TaskStatus, toOrder: number): Promise<void> {
      const previousTasks = store.tasks();
      patchState(store, {
        tasks: applyOptimisticMove(store.tasks(), id, toStatus, toOrder),
        error: null
      });

      try {
        const tasks = await firstValueFrom(api.moveTask(id, toStatus, toOrder));
        patchState(store, { tasks });
      } catch (error) {
        patchState(store, {
          tasks: previousTasks,
          error: error instanceof Error ? error.message : 'Could not move task'
        });
      }
    }
  }))
);
