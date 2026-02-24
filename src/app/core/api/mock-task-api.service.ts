import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';

import {
  CreateTaskPayload,
  TASK_STATUS,
  Task,
  TaskStatus,
  UpdateTaskPayload
} from '../models/task.model';
import { TaskApiService } from './task-api.service';

@Injectable({ providedIn: 'root' })
export class MockTaskApiService implements TaskApiService {
  private tasks: Task[] = this.withNormalizedOrder(this.seedTasks());
  private readonly latencyMs = 220;

  listTasks(): Observable<Task[]> {
    return of(this.cloneTasks(this.tasks)).pipe(delay(this.latencyMs));
  }

  createTask(payload: CreateTaskPayload): Observable<Task> {
    const now = new Date().toISOString();
    const status = payload.status ?? TASK_STATUS.Todo;
    const nextOrder = this.tasks.filter((task) => task.status === status).length;

    const task: Task = {
      id: this.generateId(),
      title: payload.title.trim(),
      description: payload.description.trim(),
      status,
      createdAt: now,
      updatedAt: now,
      order: nextOrder
    };

    this.tasks = this.withNormalizedOrder([...this.tasks, task]);
    return of({ ...task }).pipe(delay(this.latencyMs));
  }

  updateTask(id: string, payload: UpdateTaskPayload): Observable<Task> {
    const existing = this.tasks.find((task) => task.id === id);
    if (!existing) {
      return throwError(() => new Error('Task not found'));
    }

    const updated: Task = {
      ...existing,
      ...payload,
      title: payload.title?.trim() ?? existing.title,
      description: payload.description?.trim() ?? existing.description,
      updatedAt: new Date().toISOString()
    };

    this.tasks = this.withNormalizedOrder(
      this.tasks.map((task) => {
        return task.id === id ? updated : task;
      })
    );

    return of({ ...updated }).pipe(delay(this.latencyMs));
  }

  deleteTask(id: string): Observable<void> {
    const exists = this.tasks.some((task) => task.id === id);
    if (!exists) {
      return throwError(() => new Error('Task not found'));
    }

    this.tasks = this.withNormalizedOrder(this.tasks.filter((task) => task.id !== id));
    return of(void 0).pipe(delay(this.latencyMs));
  }

  moveTask(id: string, toStatus: TaskStatus, toOrder: number): Observable<Task[]> {
    const movingTask = this.tasks.find((task) => task.id === id);
    if (!movingTask) {
      return throwError(() => new Error('Task not found'));
    }

    const groups = {
      todo: this.tasks
        .filter((task) => task.status === TASK_STATUS.Todo && task.id !== id)
        .sort((a, b) => a.order - b.order),
      inProgress: this.tasks
        .filter((task) => task.status === TASK_STATUS.InProgress && task.id !== id)
        .sort((a, b) => a.order - b.order),
      done: this.tasks
        .filter((task) => task.status === TASK_STATUS.Done && task.id !== id)
        .sort((a, b) => a.order - b.order)
    } satisfies Record<TaskStatus, Task[]>;

    const destinationTasks = groups[toStatus];
    const boundedOrder = Math.max(0, Math.min(toOrder, destinationTasks.length));

    destinationTasks.splice(boundedOrder, 0, {
      ...movingTask,
      status: toStatus,
      order: boundedOrder,
      updatedAt: new Date().toISOString()
    });

    const merged = [...groups.todo, ...groups.inProgress, ...groups.done];
    this.tasks = this.withNormalizedOrder(merged);

    return of(this.cloneTasks(this.tasks)).pipe(delay(this.latencyMs));
  }

  private withNormalizedOrder(tasks: Task[]): Task[] {
    const normalizedByStatus = (status: TaskStatus) => {
      return tasks
        .filter((task) => task.status === status)
        .sort((a, b) => a.order - b.order)
        .map((task, index) => ({ ...task, order: index }));
    };

    return [
      ...normalizedByStatus(TASK_STATUS.Todo),
      ...normalizedByStatus(TASK_STATUS.InProgress),
      ...normalizedByStatus(TASK_STATUS.Done)
    ];
  }

  private cloneTasks(tasks: Task[]): Task[] {
    return tasks.map((task) => ({ ...task }));
  }

  private seedTasks(): Task[] {
    const now = new Date().toISOString();
    return [
      this.seedTask(
        '2e interview met PinkRoccade',
        'Technische interview met PinkRoccade',
        TASK_STATUS.Todo,
        0,
        now
      ),
      this.seedTask(
        'Compliment',
        'Complimenteer gesprekspartners op hun mooie kapsel',
        TASK_STATUS.Todo,
        1,
        now
      ),
      this.seedTask(
        'Team ontmoeten',
        'Ontmoet het development team van PinkRoccade',
        TASK_STATUS.Todo,
        2,
        now
      ),
      this.seedTask(
        'Solliciteren bij PinkRoccade',
        'Ontdek de wederzijdse fit tussen Jim en PinkRoccade',
        TASK_STATUS.InProgress,
        0,
        now
      ),
      this.seedTask(
        'Kanban opdracht bespreking',
        'Bespreek de architectuur van de applicatie',
        TASK_STATUS.InProgress,
        1,
        now
      ),
      this.seedTask(
        '1e interview met PinkRoccade',
        'Eerste kennismaking met PinkRoccade',
        TASK_STATUS.Done,
        0,
        now
      ),
      this.seedTask(
        'Kanban opdracht',
        'Maak een Kanban board met Angular volgens de specificaties',
        TASK_STATUS.Done,
        1,
        now
      )
    ];
  }

  private seedTask(
    title: string,
    description: string,
    status: TaskStatus,
    order: number,
    now: string
  ): Task {
    return {
      id: this.generateId(),
      title,
      description,
      status,
      order,
      createdAt: now,
      updatedAt: now
    };
  }

  private generateId(): string {
    if ('randomUUID' in crypto) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  }
}
