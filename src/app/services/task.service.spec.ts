import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';

const draft = {
  title: 'Тестовая задача',
  description: 'Описание для теста',
  priority: 'high' as const,
  status: 'todo' as const,
  dueDate: null,
};

describe('TaskService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('creates a task and puts it first', () => {
    const service = TestBed.inject(TaskService);
    const before = service.tasks().length;
    const task = service.create(draft);

    expect(service.tasks().length).toBe(before + 1);
    expect(service.tasks()[0].id).toBe(task.id);
    expect(service.tasks()[0].title).toBe('Тестовая задача');
  });

  it('moves a task to another status and updates stats', () => {
    const service = TestBed.inject(TaskService);
    const task = service.create(draft);
    service.move(task.id, 'done');

    expect(service.tasks().find((item) => item.id === task.id)?.status).toBe('done');
    expect(service.stats().done).toBeGreaterThan(0);
  });

  it('updates a task', () => {
    const service = TestBed.inject(TaskService);
    const task = service.create(draft);
    service.update(task.id, { ...draft, title: 'Обновлённая задача', priority: 'low' });

    const updated = service.tasks().find((item) => item.id === task.id);
    expect(updated?.title).toBe('Обновлённая задача');
    expect(updated?.priority).toBe('low');
  });

  it('removes a task', () => {
    const service = TestBed.inject(TaskService);
    const task = service.create(draft);
    const before = service.tasks().length;
    service.remove(task.id);

    expect(service.tasks().length).toBe(before - 1);
    expect(service.tasks().some((item) => item.id === task.id)).toBe(false);
  });
});
