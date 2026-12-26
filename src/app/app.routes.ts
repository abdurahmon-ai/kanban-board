import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Канбан-доска — Angular-портфолио',
    loadComponent: () => import('./pages/board/board').then((m) => m.BoardPage),
  },
  {
    path: 'task/:id',
    title: 'Задача — Канбан-доска',
    loadComponent: () => import('./pages/task-detail/task-detail').then((m) => m.TaskDetailPage),
  },
  { path: '**', redirectTo: '' },
];
