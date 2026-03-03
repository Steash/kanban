import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';

import { TASK_STATUS, Task, TaskStatus } from '../../../../core/models/task.model';
import { EmptyState, StatusBadge } from '../../../../shared/ui';
import { TaskCard, TaskUpdateEvent } from '../task-card/task-card';

@Component({
  selector: 'app-task-column',
  imports: [CdkDropList, CdkDrag, TaskCard, StatusBadge, EmptyState],
  templateUrl: './task-column.html',
  styleUrl: './task-column.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskColumn {
  readonly TASK_STATUS = TASK_STATUS;
  readonly title = input.required<string>();
  readonly status = input.required<TaskStatus>();
  readonly tasks = input<Task[]>([]);
  readonly connectedTo = input<string[]>([]);

  readonly dropped = output<CdkDragDrop<Task[]>>();
  readonly updateTask = output<TaskUpdateEvent>();
  readonly deleteTask = output<string>();

  readonly listId = computed(() => `column-${this.status()}`);
}
