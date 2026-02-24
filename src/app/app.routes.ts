import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'kanban'
  },
  {
    path: 'kanban',
    loadChildren: () => import('./features/kanban/kanban.routes').then((m) => m.KANBAN_ROUTES)
  },
  {
    path: '**',
    redirectTo: 'kanban'
  }
];
