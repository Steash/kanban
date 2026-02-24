import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { MockTaskApiService } from './core/api/mock-task-api.service';
import { TaskApiService } from './core/api/task-api.service';
import { routes } from './app.routes';

// Required for Angular Material/CDK (MatDialog, etc.) until v23 or Material migrates to animate.enter/leave.
// For new animations, prefer animate.enter and animate.leave (see https://angular.dev/guide/animations).
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAnimationsAsync(),
    { provide: TaskApiService, useClass: MockTaskApiService }
  ],
};
