import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';

import { MockTaskApiService } from './core/api/mock-task-api.service';
import { TaskApiService } from './core/api/task-api.service';
import { routes } from './app.routes';

describe('App routes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideAnimationsAsync(),
        { provide: TaskApiService, useClass: MockTaskApiService }
      ]
    }).compileComponents();
  });

  it('redirects root to /kanban and loads lazy feature route', async () => {
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);

    await harness.navigateByUrl('/');

    expect(router.url).toBe('/kanban');
    expect(harness.routeNativeElement?.querySelectorAll('app-task-column').length).toBe(3);
  });
});
