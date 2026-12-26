export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDraft {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
}

export const STATUS_ORDER: readonly TaskStatus[] = ['todo', 'in_progress', 'done'];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Нужно сделать',
  in_progress: 'В работе',
  done: 'Готово',
};

export const STATUS_HINTS: Record<TaskStatus, string> = {
  todo: 'Запланированные задачи',
  in_progress: 'Сейчас в процессе',
  done: 'Завершённые задачи',
};

export const PRIORITY_ORDER: readonly TaskPriority[] = ['high', 'medium', 'low'];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatDate(value: string | null): string {
  if (!value) {
    return '';
  }
  const date = value.length === 10 ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? value : DATE_FORMATTER.format(date);
}

export function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const task = value as Partial<Task>;
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    typeof task.status === 'string' &&
    (STATUS_ORDER as readonly string[]).includes(task.status) &&
    typeof task.priority === 'string' &&
    (PRIORITY_ORDER as readonly string[]).includes(task.priority) &&
    (task.dueDate === null || typeof task.dueDate === 'string') &&
    typeof task.createdAt === 'string' &&
    typeof task.updatedAt === 'string'
  );
}
