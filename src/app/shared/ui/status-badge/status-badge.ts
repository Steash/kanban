import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TASK_STATUS, TaskStatus } from '../../../core/models/task.model';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatusBadge {
  readonly status = input.required<TaskStatus>();
  readonly count = input.required<number>();

  protected readonly TASK_STATUS = TASK_STATUS;
}
