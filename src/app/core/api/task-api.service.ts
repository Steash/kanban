import { Observable } from 'rxjs';

import { CreateTaskPayload, Task, TaskStatus, UpdateTaskPayload } from '../models/task.model';

export abstract class TaskApiService {
  abstract listTasks(): Observable<Task[]>;
  abstract createTask(payload: CreateTaskPayload): Observable<Task>;
  abstract updateTask(id: string, payload: UpdateTaskPayload): Observable<Task>;
  abstract deleteTask(id: string): Observable<void>;
  abstract moveTask(id: string, toStatus: TaskStatus, toOrder: number): Observable<Task[]>;
}
