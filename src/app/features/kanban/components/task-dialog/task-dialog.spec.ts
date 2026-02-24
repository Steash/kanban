import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { TASK_STATUS } from '../../../../core/models/task.model';
import { TaskDialog } from './task-dialog';

describe('TaskDialog', () => {
  let closeSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    closeSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [TaskDialog],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: MatDialogRef, useValue: { close: closeSpy } }
      ]
    }).compileComponents();
  });

  it('uses default status when no task data is provided', () => {
    const fixture = TestBed.createComponent(TaskDialog);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.form.controls.status.value).toBe(TASK_STATUS.Todo);
  });

  it('does not close when submit is invalid and marks controls touched', () => {
    const fixture = TestBed.createComponent(TaskDialog);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.submit();

    expect(closeSpy).not.toHaveBeenCalled();
    expect(component.form.controls.title.touched).toBe(true);
    expect(component.form.controls.description.touched).toBe(true);
  });

  it('renders required validation messages after invalid submit', () => {
    const fixture = TestBed.createComponent(TaskDialog);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.submit();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('mat-error');
    expect(component.form.controls.title.hasError('required')).toBe(true);
    expect(component.form.controls.description.hasError('required')).toBe(true);
    expect(errors.length).toBe(2);
  });

  it('does not close when title exceeds max length', () => {
    const fixture = TestBed.createComponent(TaskDialog);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.form.setValue({
      title: 'x'.repeat(121),
      description: 'Valid description',
      status: TASK_STATUS.Todo
    });

    component.submit();

    expect(component.form.invalid).toBe(true);
    expect(closeSpy).not.toHaveBeenCalled();
  });

  it('closes with raw form value when submit is valid', () => {
    const fixture = TestBed.createComponent(TaskDialog);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.form.setValue({
      title: 'Task title',
      description: 'Task description',
      status: TASK_STATUS.InProgress
    });

    component.submit();

    expect(closeSpy).toHaveBeenCalledWith({
      title: 'Task title',
      description: 'Task description',
      status: TASK_STATUS.InProgress
    });
  });
});
