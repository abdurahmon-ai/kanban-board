import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TaskService } from '../../services/task.service';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_ORDER,
  TaskDraft,
  TaskStatus,
  formatDate,
} from '../../models/task.model';
import { TaskFormModal } from '../../components/task-form-modal/task-form-modal';

@Component({
  selector: 'app-task-detail-page',
  imports: [RouterLink, TaskFormModal],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);

  private readonly taskId = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly statusOrder = STATUS_ORDER;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly priorityLabels = PRIORITY_LABELS;
  protected readonly formatDate = formatDate;

  protected readonly task = computed(
    () => this.taskService.tasks().find((task) => task.id === this.taskId) ?? null,
  );

  protected readonly modalOpen = signal(false);

  protected openEdit(): void {
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
  }

  protected save(draft: TaskDraft): void {
    this.taskService.update(this.taskId, draft);
    this.closeModal();
  }

  protected setStatus(status: TaskStatus): void {
    this.taskService.move(this.taskId, status);
  }

  protected remove(): void {
    const task = this.task();
    if (task && window.confirm(`Удалить задачу «${task.title}»?`)) {
      this.taskService.remove(task.id);
      void this.router.navigateByUrl('/');
    }
  }
}
