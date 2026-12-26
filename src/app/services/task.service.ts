import { Injectable, computed, effect, signal } from '@angular/core';
import { Task, TaskDraft, TaskStatus, createId, isTask } from '../models/task.model';

const STORAGE_KEY = 'kanban-board.tasks.v1';

const SEED_TASKS: Task[] = [
  {
    id: 'seed-1',
    title: 'Свёрстать главную страницу портфолио',
    description: 'Шапка, блок проектов, форма связи. Адаптив от 360px.',
    status: 'done',
    priority: 'medium',
    dueDate: null,
    createdAt: '2026-12-14T10:00:00.000Z',
    updatedAt: '2026-12-16T12:30:00.000Z',
  },
  {
    id: 'seed-2',
    title: 'Настроить Angular-роутинг',
    description: 'Страница доски и отдельная страница задачи по адресу /task/:id.',
    status: 'done',
    priority: 'high',
    dueDate: null,
    createdAt: '2026-12-15T09:15:00.000Z',
    updatedAt: '2026-12-17T08:00:00.000Z',
  },
  {
    id: 'seed-3',
    title: 'Сделать компонент карточки задачи',
    description: 'Заголовок, описание, приоритет, срок и кнопки управления.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-29',
    createdAt: '2026-12-18T11:40:00.000Z',
    updatedAt: '2026-12-18T11:40:00.000Z',
  },
  {
    id: 'seed-4',
    title: 'Добавить фильтр по приоритету',
    description: 'Чипы «Все / Высокий / Средний / Низкий» и поиск по тексту.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2027-01-06',
    createdAt: '2026-12-19T14:20:00.000Z',
    updatedAt: '2026-12-19T14:20:00.000Z',
  },
  {
    id: 'seed-5',
    title: 'Настроить деплой на GitHub Pages',
    description: 'Собрать проект с baseHref и опубликовать на GitHub Pages.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2027-01-10',
    createdAt: '2026-12-20T16:05:00.000Z',
    updatedAt: '2026-12-20T16:05:00.000Z',
  },
  {
    id: 'seed-6',
    title: 'Проверить адаптивность на телефоне',
    description: 'Колонки должны перестраиваться в одну на узком экране.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-24',
    createdAt: '2026-12-21T08:30:00.000Z',
    updatedAt: '2026-12-21T08:30:00.000Z',
  },
  {
    id: 'seed-7',
    title: 'Написать README проекта',
    description: 'Описать стек, функции, запуск и структуру папок.',
    status: 'todo',
    priority: 'low',
    dueDate: null,
    createdAt: '2026-12-22T13:10:00.000Z',
    updatedAt: '2026-12-22T13:10:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly tasksState = signal<Task[]>(this.load());

  readonly tasks = this.tasksState.asReadonly();

  readonly stats = computed(() => {
    const list = this.tasksState();
    const done = list.filter((task) => task.status === 'done').length;
    return {
      total: list.length,
      done,
      inProgress: list.filter((task) => task.status === 'in_progress').length,
      progress: list.length === 0 ? 0 : Math.round((done / list.length) * 100),
    };
  });

  constructor() {
    effect(() => {
      this.persist(this.tasksState());
    });
  }

  create(draft: TaskDraft): Task {
    const now = new Date().toISOString();
    const task: Task = { ...draft, id: createId(), createdAt: now, updatedAt: now };
    this.tasksState.update((tasks) => [task, ...tasks]);
    return task;
  }

  update(id: string, draft: TaskDraft): void {
    const now = new Date().toISOString();
    this.tasksState.update((tasks) =>
      tasks.map((task) => (task.id === id ? { ...task, ...draft, updatedAt: now } : task)),
    );
  }

  move(id: string, status: TaskStatus): void {
    const now = new Date().toISOString();
    this.tasksState.update((tasks) =>
      tasks.map((task) =>
        task.id === id && task.status !== status ? { ...task, status, updatedAt: now } : task,
      ),
    );
  }

  remove(id: string): void {
    this.tasksState.update((tasks) => tasks.filter((task) => task.id !== id));
  }

  private load(): Task[] {
    if (typeof localStorage === 'undefined') {
      return [...SEED_TASKS];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [...SEED_TASKS];
      }
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every(isTask)) {
        return parsed;
      }
    } catch {
      return [...SEED_TASKS];
    }
    return [...SEED_TASKS];
  }

  private persist(tasks: Task[]): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      return;
    }
  }
}
