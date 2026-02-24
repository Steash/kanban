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
      patchState(store, { loading: true, error: null });
      try {
        await firstValueFrom(api.createTask(payload));
        const tasks = await firstValueFrom(api.listTasks());
        patchState(store, { tasks, loading: false });
      } catch (error) {
        patchState(store, {
          loading: false,
          error: error instanceof Error ? error.message : 'Could not create task'
        });
      }
    },

    async updateTask(id: string, payload: UpdateTaskPayload): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        await firstValueFrom(api.updateTask(id, payload));
        const tasks = await firstValueFrom(api.listTasks());
        patchState(store, { tasks, loading: false });
      } catch (error) {
        patchState(store, {
          loading: false,
          error: error instanceof Error ? error.message : 'Could not update task'
        });
      }
    },

    async deleteTask(id: string): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        await firstValueFrom(api.deleteTask(id));
        const tasks = await firstValueFrom(api.listTasks());
        patchState(store, { tasks, loading: false });
      } catch (error) {
        patchState(store, {
          loading: false,
          error: error instanceof Error ? error.message : 'Could not delete task'
        });
      }
    },

    async moveTask(id: string, toStatus: TaskStatus, toOrder: number): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const tasks = await firstValueFrom(api.moveTask(id, toStatus, toOrder));
        patchState(store, { tasks, loading: false });
      } catch (error) {
        patchState(store, {
          loading: false,
          error: error instanceof Error ? error.message : 'Could not move task'
        });
      }
    }
  }))
);
