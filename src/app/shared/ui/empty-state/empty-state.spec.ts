import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  let fixture: ComponentFixture<EmptyState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyState]
    }).compileComponents();
  });

  it('renders the provided message', () => {
    fixture = TestBed.createComponent(EmptyState);
    fixture.componentRef.setInput('message', 'Nothing here yet');
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('.empty-state') as HTMLElement;
    expect(el?.textContent?.trim()).toBe('Nothing here yet');
  });

  it('renders the default message when no input is given', () => {
    fixture = TestBed.createComponent(EmptyState);
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('.empty-state') as HTMLElement;
    expect(el?.textContent?.trim()).toBe('Geen items gevonden');
  });

  it('updates the message when the input changes', () => {
    fixture = TestBed.createComponent(EmptyState);
    fixture.componentRef.setInput('message', 'First message');
    fixture.detectChanges();

    fixture.componentRef.setInput('message', 'Updated message');
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('.empty-state') as HTMLElement;
    expect(el?.textContent?.trim()).toBe('Updated message');
  });
});
