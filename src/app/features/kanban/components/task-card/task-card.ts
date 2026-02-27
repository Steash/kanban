import { ChangeDetectionStrategy, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

import { Task, UpdateTaskPayload } from '../../../../core/models/task.model';

export interface TaskUpdateEvent {
  id: string;
  changes: UpdateTaskPayload;
}

@Component({
  selector: 'app-task-card',
  imports: [MatButtonModule, MatCardModule, MatIconModule],
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskCard {
  readonly task = input.required<Task>();

  readonly update = output<TaskUpdateEvent>();
  readonly delete = output<string>();

  protected editingTitle = false;
  protected editingDescription = false;
  protected titleDraft = '';
  protected descriptionDraft = '';
  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');
  private readonly descriptionInput = viewChild<ElementRef<HTMLTextAreaElement>>('descriptionInput');

  onDelete(): void {
    this.delete.emit(this.task().id);
  }

  startTitleEdit(): void {
    this.editingTitle = true;
    this.titleDraft = this.task().title;
    setTimeout(() => {
      const input = this.titleInput()?.nativeElement;
      if (!input) {
        return;
      }

      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  }

  startDescriptionEdit(): void {
    this.editingDescription = true;
    this.descriptionDraft = this.task().description;
    setTimeout(() => {
      const textarea = this.descriptionInput()?.nativeElement;
      if (!textarea) {
        return;
      }

      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    });
  }

  onTitleEnter(event: Event): void {
    event.preventDefault();
    this.commitTitle();
  }

  onDescriptionKeydown(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.key !== 'Enter') {
      return;
    }

    event.preventDefault();
    this.commitDescription();
  }

  commitTitle(): void {
    this.editingTitle = false;
    const nextTitle = this.titleDraft.trim();
    if (!nextTitle || nextTitle === this.task().title) {
      return;
    }

    this.update.emit({
      id: this.task().id,
      changes: { title: nextTitle }
    });
  }

  cancelTitle(): void {
    this.editingTitle = false;
    this.titleDraft = this.task().title;
  }

  commitDescription(): void {
    this.editingDescription = false;
    const nextDescription = this.normalizeDescription(this.descriptionDraft);
    if (!nextDescription || nextDescription === this.task().description) {
      return;
    }

    this.update.emit({
      id: this.task().id,
      changes: { description: nextDescription }
    });
  }

  cancelDescription(): void {
    this.editingDescription = false;
    this.descriptionDraft = this.task().description;
  }

  private normalizeDescription(value: string): string {
    return value.replace(/\s+/g, ' ').trim();
  }
}
