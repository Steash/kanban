import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogClose, MatDialogRef } from '@angular/material/dialog';

import { ConfirmDialog, ConfirmDialogData } from './confirm-dialog';

describe('ConfirmDialog', () => {
  describe('with required data only', () => {
    let fixture: ComponentFixture<ConfirmDialog>;
    let closeSpy: ReturnType<typeof vi.fn>;

    beforeEach(async () => {
      closeSpy = vi.fn();

      await TestBed.configureTestingModule({
        imports: [ConfirmDialog],
        providers: [
          {
            provide: MAT_DIALOG_DATA,
            useValue: {
              title: 'Delete item?',
              message: 'This cannot be undone.'
            } satisfies ConfirmDialogData
          },
          { provide: MatDialogRef, useValue: { close: closeSpy } }
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(ConfirmDialog);
      fixture.detectChanges();
    });

    it('renders title and message from dialog data', () => {
      const title = fixture.nativeElement.querySelector('[mat-dialog-title]') as HTMLElement;
      const message = fixture.nativeElement.querySelector('mat-dialog-content p') as HTMLElement;

      expect(title?.textContent?.trim()).toBe('Delete item?');
      expect(message?.textContent?.trim()).toBe('This cannot be undone.');
    });

    it('uses default cancel and confirm labels when not provided', () => {
      const buttons = fixture.nativeElement.querySelectorAll(
        'mat-dialog-actions button'
      ) as NodeListOf<HTMLButtonElement>;

      expect(buttons[0].textContent?.trim()).toBe('Annuleren');
      expect(buttons[1].textContent?.trim()).toBe('Bevestigen');
    });

    it('confirm button closes the dialog with true', () => {
      const confirmButton = fixture.nativeElement.querySelectorAll(
        'mat-dialog-actions button'
      )[1] as HTMLButtonElement;

      confirmButton.click();

      expect(closeSpy).toHaveBeenCalledWith(true);
    });

    it('cancel button does not close the dialog with true', () => {
      const cancelButton = fixture.nativeElement.querySelectorAll(
        'mat-dialog-actions button'
      )[0] as HTMLButtonElement;

      cancelButton.click();

      expect(closeSpy).not.toHaveBeenCalledWith(true);
    });

    it('has a close directive on each button', () => {
      const closeDirectives = fixture.debugElement.queryAll(By.directive(MatDialogClose));

      expect(closeDirectives.length).toBe(2);
    });
  });

  describe('with custom labels', () => {
    let fixture: ComponentFixture<ConfirmDialog>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ConfirmDialog],
        providers: [
          {
            provide: MAT_DIALOG_DATA,
            useValue: {
              title: 'Remove?',
              message: 'Are you sure?',
              confirmLabel: 'Yes, remove',
              cancelLabel: 'Keep it'
            } satisfies ConfirmDialogData
          },
          { provide: MatDialogRef, useValue: { close: vi.fn() } }
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(ConfirmDialog);
      fixture.detectChanges();
    });

    it('renders custom cancel and confirm labels', () => {
      const buttons = fixture.nativeElement.querySelectorAll(
        'mat-dialog-actions button'
      ) as NodeListOf<HTMLButtonElement>;

      expect(buttons[0].textContent?.trim()).toBe('Keep it');
      expect(buttons[1].textContent?.trim()).toBe('Yes, remove');
    });
  });
});
