import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  STATUS_LABELS,
  STATUS_ORDER,
  Task,
  TaskDraft,
  TaskPriority,
  TaskStatus,
} from '../../models/task.model';

function notBlank(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim().length > 0
    ? null
    : { blank: true };
}

@Component({
  selector: 'app-task-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form-modal.html',
  styleUrl: './task-form-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class TaskFormModal implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly task = input<Task | null>(null);
  readonly defaultStatus = input<TaskStatus>('todo');

  readonly saved = output<TaskDraft>();
  readonly closed = output<void>();

  protected readonly statusOrder = STATUS_ORDER;
  protected readonly priorityOrder = PRIORITY_ORDER;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly priorityLabels = PRIORITY_LABELS;

  protected readonly isEditing = computed(() => this.task() !== null);

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, notBlank, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.maxLength(500)]],
    priority: this.fb.control<TaskPriority>('medium'),
    status: this.fb.control<TaskStatus>('todo'),
    dueDate: [''],
  });

  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');

  constructor() {
    afterNextRender(() => {
      this.titleInput()?.nativeElement.focus();
    });
  }

  ngOnInit(): void {
    const task = this.task();
    if (task) {
      this.form.patchValue({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ?? '',
      });
      return;
    }
    this.form.controls.status.setValue(this.defaultStatus());
  }

  protected showError(controlName: 'title' | 'description'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.saved.emit({
      title: value.title.trim(),
      description: value.description.trim(),
      priority: value.priority,
      status: value.status,
      dueDate: value.dueDate || null,
    });
  }

  protected onEscape(): void {
    this.closed.emit();
  }
}
