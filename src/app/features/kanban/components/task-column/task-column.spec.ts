import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';

import { TASK_STATUS, Task } from '../../../../core/models/task.model';
import { TaskColumn } from './task-column';

describe('TaskColumn', () => {
  let component: TaskColumn;
  let fixture: ComponentFixture<TaskColumn>;

  const tasks: Task[] = [
    {
      id: 'task-1',
      title: 'Task one',
      description: 'Description one',
      status: TASK_STATUS.Todo,
      order: 0,
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: '2026-01-01T10:00:00.000Z'
    },
    {
      id: 'task-2',
      title: 'Task two',
      description: 'Description two',
      status: TASK_STATUS.Todo,
      order: 1,
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: '2026-01-01T10:00:00.000Z'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskColumn]
    }).compileComponents();
  });

  it('renders title and task count', () => {
    fixture = TestBed.createComponent(TaskColumn);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'To Do');
    fixture.componentRef.setInput('status', TASK_STATUS.Todo);
    fixture.componentRef.setInput('tasks', tasks);
    fixture.componentRef.setInput('connectedTo', [
      `column-${TASK_STATUS.InProgress}`,
      `column-${TASK_STATUS.Done}`
    ]);
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('h2');
    const badge = fixture.nativeElement.querySelector('app-status-badge .badge');

    expect(title?.textContent?.trim()).toBe('To Do');
    expect(badge?.textContent?.trim()).toBe('2');
    expect(component.listId()).toBe(`column-${TASK_STATUS.Todo}`);
  });

  it('shows empty state when there are no tasks', () => {
    fixture = TestBed.createComponent(TaskColumn);
    fixture.componentRef.setInput('title', 'Done');
    fixture.componentRef.setInput('status', TASK_STATUS.Done);
    fixture.componentRef.setInput('tasks', []);
    fixture.componentRef.setInput('connectedTo', []);
    fixture.detectChanges();

    const emptyState = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState).not.toBeNull();
  });

  it('binds drop list id and connected lists from inputs', () => {
    fixture = TestBed.createComponent(TaskColumn);
    fixture.componentRef.setInput('title', 'To Do');
    fixture.componentRef.setInput('status', TASK_STATUS.Todo);
    fixture.componentRef.setInput('tasks', tasks);
    fixture.componentRef.setInput('connectedTo', [
      `column-${TASK_STATUS.InProgress}`,
      `column-${TASK_STATUS.Done}`
    ]);
    fixture.detectChanges();

    const dropList = fixture.debugElement.query(By.directive(CdkDropList)).injector.get(CdkDropList);
    expect(dropList.id).toBe(`column-${TASK_STATUS.Todo}`);
    expect(dropList.connectedTo).toEqual([
      `column-${TASK_STATUS.InProgress}`,
      `column-${TASK_STATUS.Done}`
    ]);
  });

  it('emits dropped output when cdkDropListDropped fires', () => {
    fixture = TestBed.createComponent(TaskColumn);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'To Do');
    fixture.componentRef.setInput('status', TASK_STATUS.Todo);
    fixture.componentRef.setInput('tasks', tasks);
    fixture.componentRef.setInput('connectedTo', []);
    fixture.detectChanges();

    const droppedSpy = vi.fn();
    component.dropped.subscribe(droppedSpy);
    const dropListDebugEl = fixture.debugElement.query(By.directive(CdkDropList));
    const event = { currentIndex: 0, previousIndex: 0 } as CdkDragDrop<Task[]>;

    dropListDebugEl.triggerEventHandler('cdkDropListDropped', event);

    expect(droppedSpy).toHaveBeenCalledWith(event);
  });
});
