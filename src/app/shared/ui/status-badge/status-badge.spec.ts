import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TASK_STATUS } from '../../../core/models/task.model';
import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  let fixture: ComponentFixture<StatusBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusBadge]
    }).compileComponents();
  });

  it('renders the count', () => {
    fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', TASK_STATUS.Todo);
    fixture.componentRef.setInput('count', 5);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.badge') as HTMLElement;
    expect(badge?.textContent?.trim()).toBe('5');
  });

  it('applies badge-todo class for Todo status', () => {
    fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', TASK_STATUS.Todo);
    fixture.componentRef.setInput('count', 1);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.badge') as HTMLElement;
    expect(badge.classList).toContain('badge-todo');
    expect(badge.classList).not.toContain('badge-progress');
    expect(badge.classList).not.toContain('badge-done');
  });

  it('applies badge-progress class for InProgress status', () => {
    fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', TASK_STATUS.InProgress);
    fixture.componentRef.setInput('count', 3);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.badge') as HTMLElement;
    expect(badge.classList).toContain('badge-progress');
    expect(badge.classList).not.toContain('badge-todo');
    expect(badge.classList).not.toContain('badge-done');
  });

  it('applies badge-done class for Done status', () => {
    fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', TASK_STATUS.Done);
    fixture.componentRef.setInput('count', 0);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.badge') as HTMLElement;
    expect(badge.classList).toContain('badge-done');
    expect(badge.classList).not.toContain('badge-todo');
    expect(badge.classList).not.toContain('badge-progress');
  });

  it('updates count when the input changes', () => {
    fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', TASK_STATUS.Todo);
    fixture.componentRef.setInput('count', 2);
    fixture.detectChanges();

    fixture.componentRef.setInput('count', 7);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.badge') as HTMLElement;
    expect(badge?.textContent?.trim()).toBe('7');
  });
});
