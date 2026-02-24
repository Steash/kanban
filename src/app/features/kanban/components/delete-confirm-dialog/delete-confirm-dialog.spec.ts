import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatDialogClose } from '@angular/material/dialog';

import { DeleteConfirmDialog } from './delete-confirm-dialog';

describe('DeleteConfirmDialog', () => {
  let component: DeleteConfirmDialog;
  let fixture: ComponentFixture<DeleteConfirmDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteConfirmDialog]
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteConfirmDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates', () => {
    expect(component).toBeTruthy();
  });

  it('renders dialog structure and close actions', () => {
    const title = fixture.nativeElement.querySelector('h2[mat-dialog-title]');
    const content = fixture.nativeElement.querySelector('mat-dialog-content p');
    const actions = fixture.nativeElement.querySelectorAll('mat-dialog-actions button');
    const closeDirectives = fixture.debugElement.queryAll(By.directive(MatDialogClose));

    expect(title).not.toBeNull();
    expect(content).not.toBeNull();
    expect(actions.length).toBe(2);
    expect(closeDirectives.length).toBe(2);
  });
});
