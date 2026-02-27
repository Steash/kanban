import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TASK_STATUS, Task } from '../../../../core/models/task.model';
import { TaskCard } from './task-card';

describe('TaskCard', () => {
  let component: TaskCard;
  let fixture: ComponentFixture<TaskCard>;

  const task: Task = {
    id: 'task-1',
    title: 'Original title',
    description: 'Original description',
    status: TASK_STATUS.Todo,
    order: 0,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCard]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCard);
    fixture.componentRef.setInput('task', task);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders title and description', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Original title');
    expect(text).toContain('Original description');
  });

  it('commits title from DOM input on blur', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    const titleTrigger = fixture.nativeElement.querySelector('.title-trigger') as HTMLButtonElement;
    titleTrigger.click();
    fixture.detectChanges();

    const titleInput = fixture.nativeElement.querySelector('.title-input') as HTMLInputElement;
    titleInput.value = '  DOM Title  ';
    titleInput.dispatchEvent(new Event('input'));
    titleInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { title: 'DOM Title' }
    });
  });

  it('cancels title edit from DOM input on Escape', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    const titleTrigger = fixture.nativeElement.querySelector('.title-trigger') as HTMLButtonElement;
    titleTrigger.click();
    fixture.detectChanges();

    const titleInput = fixture.nativeElement.querySelector('.title-input') as HTMLInputElement;
    titleInput.value = 'Changed title';
    titleInput.dispatchEvent(new Event('input'));
    titleInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Original title');
    expect(spy).not.toHaveBeenCalled();
  });

  it('commits description from DOM textarea on blur', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    const descriptionTrigger = fixture.nativeElement.querySelector(
      '.description-trigger'
    ) as HTMLButtonElement;
    descriptionTrigger.click();
    fixture.detectChanges();

    const descriptionInput = fixture.nativeElement.querySelector(
      '.description-input'
    ) as HTMLTextAreaElement;
    descriptionInput.value = '  DOM description  ';
    descriptionInput.dispatchEvent(new Event('input'));
    descriptionInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { description: 'DOM description' }
    });
  });

  it('cancels description edit from DOM textarea on Escape', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    const descriptionTrigger = fixture.nativeElement.querySelector(
      '.description-trigger'
    ) as HTMLButtonElement;
    descriptionTrigger.click();
    fixture.detectChanges();

    const descriptionInput = fixture.nativeElement.querySelector(
      '.description-input'
    ) as HTMLTextAreaElement;
    descriptionInput.value = 'Changed description';
    descriptionInput.dispatchEvent(new Event('input'));
    descriptionInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Original description');
    expect(spy).not.toHaveBeenCalled();
  });

  it('emits delete event with task id', () => {
    const spy = vi.fn();
    component.delete.subscribe(spy);

    component.onDelete();

    expect(spy).toHaveBeenCalledWith('task-1');
  });

  it('starts and cancels title editing with current value', () => {
    (component as unknown as { editingTitle: boolean }).editingTitle = false;
    component.startTitleEdit();

    expect((component as unknown as { editingTitle: boolean }).editingTitle).toBe(true);
    expect((component as unknown as { titleDraft: string }).titleDraft).toBe(task.title);

    (component as unknown as { titleDraft: string }).titleDraft = 'Changed';
    component.cancelTitle();

    expect((component as unknown as { editingTitle: boolean }).editingTitle).toBe(false);
    expect((component as unknown as { titleDraft: string }).titleDraft).toBe(task.title);
  });

  it('starts and cancels description editing with current value', () => {
    (component as unknown as { editingDescription: boolean }).editingDescription = false;
    component.startDescriptionEdit();

    expect((component as unknown as { editingDescription: boolean }).editingDescription).toBe(true);
    expect((component as unknown as { descriptionDraft: string }).descriptionDraft).toBe(task.description);

    (component as unknown as { descriptionDraft: string }).descriptionDraft = 'Changed';
    component.cancelDescription();

    expect((component as unknown as { editingDescription: boolean }).editingDescription).toBe(false);
    expect((component as unknown as { descriptionDraft: string }).descriptionDraft).toBe(task.description);
  });

  it('emits title update when committing changed title', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    (component as unknown as { titleDraft: string }).titleDraft = '  Updated title  ';
    component.commitTitle();

    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { title: 'Updated title' }
    });
  });

  it('commits title on Enter and prevents default', () => {
    const spy = vi.fn();
    const event = { preventDefault: vi.fn() } as unknown as Event;
    (component as unknown as { titleDraft: string }).titleDraft = 'Via Enter';
    component.update.subscribe(spy);

    component.onTitleEnter(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { title: 'Via Enter' }
    });
  });

  it('does not emit title update when title is blank or unchanged', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    (component as unknown as { titleDraft: string }).titleDraft = '   ';
    component.commitTitle();

    (component as unknown as { titleDraft: string }).titleDraft = 'Original title';
    component.commitTitle();

    expect(spy).not.toHaveBeenCalled();
  });

  it('emits description update when committing changed description', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    (component as unknown as { descriptionDraft: string }).descriptionDraft = '  Updated description  ';
    component.commitDescription();

    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { description: 'Updated description' }
    });
  });

  it('commits description on Enter and prevents default', () => {
    const spy = vi.fn();
    const event = { key: 'Enter', preventDefault: vi.fn() } as unknown as KeyboardEvent;
    (component as unknown as { descriptionDraft: string }).descriptionDraft = 'Via Enter';
    component.update.subscribe(spy);

    component.onDescriptionKeydown(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { description: 'Via Enter' }
    });
  });

  it('commits description on Shift+Enter and prevents default', () => {
    const spy = vi.fn();
    const event = {
      key: 'Enter',
      shiftKey: true,
      preventDefault: vi.fn()
    } as unknown as KeyboardEvent;
    (component as unknown as { descriptionDraft: string }).descriptionDraft = 'Via Shift Enter';
    component.update.subscribe(spy);

    component.onDescriptionKeydown(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { description: 'Via Shift Enter' }
    });
  });

  it('normalizes multiline description to single-line text when committing', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    (component as unknown as { descriptionDraft: string }).descriptionDraft = 'Line 1\nLine 2';
    component.commitDescription();

    expect(spy).toHaveBeenCalledWith({
      id: 'task-1',
      changes: { description: 'Line 1 Line 2' }
    });
  });

  it('does not emit description update when description is blank or unchanged', () => {
    const spy = vi.fn();
    component.update.subscribe(spy);

    (component as unknown as { descriptionDraft: string }).descriptionDraft = '   ';
    component.commitDescription();

    (component as unknown as { descriptionDraft: string }).descriptionDraft = 'Original description';
    component.commitDescription();

    expect(spy).not.toHaveBeenCalled();
  });

});
