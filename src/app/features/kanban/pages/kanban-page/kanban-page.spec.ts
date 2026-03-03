import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { MatDialog } from '@angular/material/dialog';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

import { TASK_STATUS, Task } from '../../../../core/models/task.model';
import { TaskDialogResult } from '../../components/task-dialog/task-dialog';
import { TaskColumn } from '../../components/task-column/task-column';
import { KanbanStore } from '../../state/kanban.store';
import { KanbanPage } from './kanban-page';

const tasks: Task[] = [
  {
    id: 'todo-1',
    title: 'Todo',
    description: 'Todo item',
    status: TASK_STATUS.Todo,
    order: 0,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z'
  },
  {
    id: 'done-1',
    title: 'Done',
    description: 'Done item',
    status: TASK_STATUS.Done,
    order: 0,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z'
  }
];

describe('KanbanPage', () => {
  const storeMock = {
    tasks: signal(tasks),
    loading: signal(false),
    error: signal<string | null>(null),
    todoTasks: signal(tasks.filter((task) => task.status === TASK_STATUS.Todo)),
    inProgressTasks: signal([] as Task[]),
    doneTasks: signal(tasks.filter((task) => task.status === TASK_STATUS.Done)),
    todoCount: signal(1),
    inProgressCount: signal(0),
    doneCount: signal(1),
    loadTasks: vi.fn().mockResolvedValue(undefined),
    addTask: vi.fn().mockResolvedValue(undefined),
    updateTask: vi.fn().mockResolvedValue(undefined),
    deleteTask: vi.fn().mockResolvedValue(undefined),
    moveTask: vi.fn().mockResolvedValue(undefined)
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    storeMock.tasks.set(tasks);
    storeMock.todoTasks.set(tasks.filter((task) => task.status === TASK_STATUS.Todo));
    storeMock.inProgressTasks.set([]);
    storeMock.doneTasks.set(tasks.filter((task) => task.status === TASK_STATUS.Done));
    storeMock.loading.set(false);
    storeMock.error.set(null);
    storeMock.todoCount.set(1);
    storeMock.inProgressCount.set(0);
    storeMock.doneCount.set(1);

    await TestBed.configureTestingModule({
      imports: [KanbanPage],
      providers: [{ provide: KanbanStore, useValue: storeMock }]
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads tasks on init', () => {
    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    expect(storeMock.loadTasks).toHaveBeenCalled();
  });

  it('shows task counts in columns', () => {
    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    const columnDebugEls = fixture.debugElement.queryAll(By.directive(TaskColumn));
    const columns = columnDebugEls.map((debugEl) => debugEl.componentInstance as TaskColumn);

    expect(columns.length).toBe(3);
    expect(columns[0].tasks().length).toBe(1);
    expect(columns[1].tasks().length).toBe(0);
    expect(columns[2].tasks().length).toBe(1);
  });

  it('renders loading spinner when loading and no tasks', () => {
    storeMock.tasks.set([]);
    storeMock.todoTasks.set([]);
    storeMock.inProgressTasks.set([]);
    storeMock.doneTasks.set([]);
    storeMock.todoCount.set(0);
    storeMock.inProgressCount.set(0);
    storeMock.doneCount.set(0);
    storeMock.loading.set(true);

    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();
  });

  it('does not render loading spinner when tasks already exist', () => {
    storeMock.loading.set(true);

    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
  });

  it('renders error message when store has error', () => {
    storeMock.error.set('Could not load tasks');

    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    // Why not errorMessage like below
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Could not load tasks');
  });

  it('does not render error message when store has no error', () => {
    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    const errorMessage = fixture.nativeElement.querySelector('.error');
    expect(errorMessage).toBeNull();
  });

  it('passes expected status and tasks to each column', () => {
    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    const columnDebugEls = fixture.debugElement.queryAll(By.directive(TaskColumn));
    const columns = columnDebugEls.map((debugEl) => debugEl.componentInstance as TaskColumn);

    expect(columns.length).toBe(3);
    expect(columns[0].status()).toBe(TASK_STATUS.Todo);
    expect(columns[1].status()).toBe(TASK_STATUS.InProgress);
    expect(columns[2].status()).toBe(TASK_STATUS.Done);
    expect(columns[0].tasks().length).toBe(1);
    expect(columns[1].tasks().length).toBe(0);
    expect(columns[2].tasks().length).toBe(1);
  });

  it('creates a task from dialog result', () => {
    const dialogResult: TaskDialogResult = {
      title: 'Created',
      description: 'From dialog',
      status: TASK_STATUS.Todo
    };

    vi.spyOn(MatDialog.prototype, 'open').mockReturnValue({
      afterClosed: () => of(dialogResult)
    } as never);

    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    fixture.componentInstance.openCreateDialog();

    expect(storeMock.addTask).toHaveBeenCalledWith(dialogResult);
  });

  it('does not create a task when dialog closes without result', () => {
    vi.spyOn(MatDialog.prototype, 'open').mockReturnValue({
      afterClosed: () => of(undefined)
    } as never);

    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    fixture.componentInstance.openCreateDialog();

    expect(storeMock.addTask).not.toHaveBeenCalled();
  });

  it('moves a task when dropped to a different index in the same column', () => {
    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    const task = tasks[0];
    const event = {
      item: { data: task },
      previousContainer: {},
      container: {},
      previousIndex: 0,
      currentIndex: 1
    } as unknown as CdkDragDrop<Task[]>;

    fixture.componentInstance.onDrop(event, TASK_STATUS.Todo);

    expect(storeMock.moveTask).toHaveBeenCalledWith(task.id, TASK_STATUS.Todo, 1);
  });

  it('updates a task from inline card edits', () => {
    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    fixture.componentInstance.onInlineTaskUpdate({
      id: 'todo-1',
      changes: { title: 'Updated title' }
    });

    expect(storeMock.updateTask).toHaveBeenCalledWith('todo-1', { title: 'Updated title' });
  });

  it('deletes a task when delete confirmation is accepted', () => {
    vi.spyOn(MatDialog.prototype, 'open').mockReturnValue({
      afterClosed: () => of(true)
    } as never);

    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    fixture.componentInstance.onDeleteTask('todo-1');

    expect(storeMock.deleteTask).toHaveBeenCalledWith('todo-1');
  });

  it('does not delete a task when delete confirmation is canceled', () => {
    vi.spyOn(MatDialog.prototype, 'open').mockReturnValue({
      afterClosed: () => of(false)
    } as never);

    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    fixture.componentInstance.onDeleteTask('todo-1');

    expect(storeMock.deleteTask).not.toHaveBeenCalled();
  });

  it('does not call moveTask when dropped in the same position', () => {
    const fixture = TestBed.createComponent(KanbanPage);
    fixture.detectChanges();

    const task = tasks[0];
    const containerRef = {};
    const event = {
      item: { data: task },
      previousContainer: containerRef,
      container: containerRef,
      previousIndex: 0,
      currentIndex: 0
    } as unknown as CdkDragDrop<Task[]>;

    fixture.componentInstance.onDrop(event, TASK_STATUS.Todo);

    expect(storeMock.moveTask).not.toHaveBeenCalled();
  });
});
