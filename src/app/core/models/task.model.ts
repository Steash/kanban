export const TASK_STATUS = {
  Todo: 'todo',
  InProgress: 'inProgress',
  Done: 'done'
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  order: number;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  status?: TaskStatus;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
}
