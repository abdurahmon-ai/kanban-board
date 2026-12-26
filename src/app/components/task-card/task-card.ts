import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_HINTS,
  Task,
  TaskStatus,
  formatDate,
} from '../../models/task.model';

@Component({
  selector: 'app-task-card',
  imports: [RouterLink],
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCard {
  readonly task = input.required<Task>();

  readonly editTask = output<Task>();
  readonly deleteTask = output<Task>();
  readonly moveTask = output<{ id: string; status: TaskStatus }>();

  protected readonly priorityLabels = PRIORITY_LABELS;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusHints = STATUS_HINTS;
  protected readonly statusOrder = STATUS_ORDER;
  protected readonly formatDate = formatDate;

  protected readonly prevStatus = computed<TaskStatus | null>(() => {
    const index = this.statusOrder.indexOf(this.task().status);
    return index > 0 ? this.statusOrder[index - 1] : null;
  });

  protected readonly nextStatus = computed<TaskStatus | null>(() => {
    const index = this.statusOrder.indexOf(this.task().status);
    return index < this.statusOrder.length - 1 ? this.statusOrder[index + 1] : null;
  });

  protected readonly isOverdue = computed(() => {
    const task = this.task();
    if (!task.dueDate || task.status === 'done') {
      return false;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(`${task.dueDate}T00:00:00`) < today;
  });

  protected onDragStart(event: DragEvent): void {
    event.dataTransfer?.setData('text/plain', this.task().id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }
}
