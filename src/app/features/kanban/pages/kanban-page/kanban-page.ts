import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { TASK_STATUS, Task, TaskStatus } from '../../../../core/models/task.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/ui';
import { TaskUpdateEvent } from '../../components/task-card/task-card';
import { TaskColumn } from '../../components/task-column/task-column';
import { TaskDialog, TaskDialogResult } from '../../components/task-dialog/task-dialog';
import { KanbanStore } from '../../state/kanban.store';

@Component({
  selector: 'app-kanban-page',
  imports: [MatButtonModule, MatDialogModule, MatIconModule, MatProgressSpinnerModule, TaskColumn],
  templateUrl: './kanban-page.html',
  styleUrl: './kanban-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KanbanPage implements OnInit {
  private readonly dialog = inject(MatDialog);

  protected readonly store = inject(KanbanStore);
  protected readonly TASK_STATUS = TASK_STATUS;
  protected readonly connectedDropLists = [
    `column-${TASK_STATUS.Todo}`,
    `column-${TASK_STATUS.InProgress}`,
    `column-${TASK_STATUS.Done}`
  ];

  ngOnInit(): void {
    void this.store.loadTasks();
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(TaskDialog, {
      width: '560px',
      maxWidth: '92vw',
      data: null
    });

    dialogRef.afterClosed().subscribe((result?: TaskDialogResult) => {
      if (!result) {
        return;
      }

      void this.store.addTask(result);
    });
  }

  onDrop(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    const movedTask = event.item.data as Task;
    const samePosition =
      event.previousContainer === event.container && event.previousIndex === event.currentIndex;

    if (samePosition) {
      return;
    }

    void this.store.moveTask(movedTask.id, targetStatus, event.currentIndex);
  }

  onDeleteTask(taskId: string): void {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '360px',
      maxWidth: '92vw',
      data: {
        title: 'Taak verwijderen?',
        message: 'Deze actie kan niet ongedaan worden gemaakt.',
        confirmLabel: 'Verwijderen'
      } satisfies ConfirmDialogData
    });

    dialogRef.afterClosed().subscribe((confirmed?: boolean) => {
      if (!confirmed) {
        return;
      }

      void this.store.deleteTask(taskId);
    });
  }

  onInlineTaskUpdate(event: TaskUpdateEvent): void {
    void this.store.updateTask(event.id, event.changes);
  }
}
