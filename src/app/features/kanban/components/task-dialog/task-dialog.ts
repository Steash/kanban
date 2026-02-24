import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';

import {
  TASK_STATUS,
  Task,
  TaskStatus
} from '../../../../core/models/task.model';

export interface TaskDialogData {
  task?: Task;
}

export interface TaskDialogResult {
  title: string;
  description: string;
  status: TaskStatus;
}

@Component({
  selector: 'app-task-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule
  ],
  templateUrl: './task-dialog.html',
  styleUrl: './task-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskDialog {
  private readonly formBuilder = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<TaskDialog, TaskDialogResult>);

  readonly data = inject<TaskDialogData>(MAT_DIALOG_DATA, { optional: true }) ?? {};
  protected readonly TASK_STATUS = TASK_STATUS;

  readonly form = this.formBuilder.nonNullable.group({
    title: [this.data.task?.title ?? '', [Validators.required, Validators.maxLength(120)]],
    description: [this.data.task?.description ?? '', [Validators.required, Validators.maxLength(240)]],
    status: [this.data.task?.status ?? TASK_STATUS.Todo, Validators.required]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.getRawValue());
  }
}
