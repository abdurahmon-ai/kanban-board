import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TaskService } from '../../services/task.service';
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  STATUS_HINTS,
  STATUS_LABELS,
  STATUS_ORDER,
  Task,
  TaskDraft,
  TaskPriority,
  TaskStatus,
} from '../../models/task.model';
import { TaskCard } from '../../components/task-card/task-card';
import { TaskFormModal } from '../../components/task-form-modal/task-form-modal';

type PriorityFilter = TaskPriority | 'all';

@Component({
  selector: 'app-board-page',
  imports: [TaskCard, TaskFormModal],
  templateUrl: './board.html',
  styleUrl: './board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardPage {
  private readonly taskService = inject(TaskService);

  protected readonly priorityOrder = PRIORITY_ORDER;
  protected readonly priorityLabels = PRIORITY_LABELS;

  protected readonly stats = this.taskService.stats;

  protected readonly query = signal('');
  protected readonly priorityFilter = signal<PriorityFilter>('all');

  protected readonly modalOpen = signal(false);
  protected readonly editingTask = signal<Task | null>(null);
  protected readonly defaultStatus = signal<TaskStatus>('todo');
  protected readonly dragOverStatus = signal<TaskStatus | null>(null);

  protected readonly filtersActive = computed(
    () => this.query().trim() !== '' || this.priorityFilter() !== 'all',
  );

  protected readonly columns = computed(() => {
    const query = this.query().trim().toLowerCase();
    const priority = this.priorityFilter();
    const tasks = this.taskService.tasks();

    return STATUS_ORDER.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      hint: STATUS_HINTS[status],
      tasks: tasks.filter(
        (task) =>
          task.status === status &&
          (priority === 'all' || task.priority === priority) &&
          (query === '' ||
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query)),
      ),
    }));
  });

  protected openCreate(status: TaskStatus): void {
    this.defaultStatus.set(status);
    this.editingTask.set(null);
    this.modalOpen.set(true);
  }

  protected openEdit(task: Task): void {
    this.defaultStatus.set(task.status);
    this.editingTask.set(task);
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
    this.editingTask.set(null);
  }

  protected saveTask(draft: TaskDraft): void {
    const editing = this.editingTask();
    if (editing) {
      this.taskService.update(editing.id, draft);
    } else {
      this.taskService.create(draft);
    }
    this.closeModal();
  }

  protected deleteTask(task: Task): void {
    if (window.confirm(`Удалить задачу «${task.title}»?`)) {
      this.taskService.remove(task.id);
    }
  }

  protected moveTask(event: { id: string; status: TaskStatus }): void {
    this.taskService.move(event.id, event.status);
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected setPriority(priority: PriorityFilter): void {
    this.priorityFilter.set(priority);
  }

  protected resetFilters(): void {
    this.query.set('');
    this.priorityFilter.set('all');
  }

  protected onDragOver(event: DragEvent, status: TaskStatus): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    if (this.dragOverStatus() !== status) {
      this.dragOverStatus.set(status);
    }
  }

  protected onDragLeave(status: TaskStatus): void {
    if (this.dragOverStatus() === status) {
      this.dragOverStatus.set(null);
    }
  }

  protected onDrop(event: DragEvent, status: TaskStatus): void {
    event.preventDefault();
    const id = event.dataTransfer?.getData('text/plain');
    this.dragOverStatus.set(null);
    if (id) {
      this.taskService.move(id, status);
    }
  }
}
