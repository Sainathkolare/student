import { SUBJECTS, type Subject, type Task } from '../types/task';

const STORAGE_KEY = 'my_student_dashboard_tasks_v1';

/**
 * Formats a Date object as YYYY-MM-DD in local time.
 */
export function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a YYYY-MM-DD string offset by `daysFromToday` from today.
 */
export function getRelativeDateValue(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return toLocalDateInputValue(date);
}

/**
 * Starter tasks shown only on the user's very first visit before any data is saved.
 */
function createStarterTasks(): Task[] {
  const now = Date.now();
  return [
    {
      id: 'starter-1',
      title: 'Implement binary search tree traversal lab',
      subject: 'DSA',
      dueDate: getRelativeDateValue(1),
      completed: false,
      createdAt: now - 3600_000 * 4,
    },
    {
      id: 'starter-2',
      title: 'Complete object-oriented polymorphism assignment',
      subject: 'Java',
      dueDate: getRelativeDateValue(2),
      completed: false,
      createdAt: now - 3600_000 * 3,
    },
    {
      id: 'starter-3',
      title: 'Solve linear algebra eigenvalue problem set',
      subject: 'Mathematics',
      dueDate: getRelativeDateValue(0),
      completed: true,
      createdAt: now - 3600_000 * 2,
    },
    {
      id: 'starter-4',
      title: 'Review electromagnetism lab notes and formulas',
      subject: 'Physics',
      dueDate: getRelativeDateValue(4),
      completed: false,
      createdAt: now - 3600_000,
    },
  ];
}

function isValidSubject(value: unknown): value is Subject {
  return typeof value === 'string' && (SUBJECTS as readonly string[]).includes(value);
}

/**
 * Loads tasks from browser localStorage safely.
 */
export function loadTasksFromStorage(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const starter = createStarterTasks();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is Task => {
      if (typeof item !== 'object' || item === null) return false;
      const candidate = item as Record<string, unknown>;
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.title === 'string' &&
        isValidSubject(candidate.subject) &&
        typeof candidate.dueDate === 'string' &&
        typeof candidate.completed === 'boolean' &&
        typeof candidate.createdAt === 'number'
      );
    });
  } catch {
    return [];
  }
}

/**
 * Persists the current task list to browser localStorage.
 */
export function saveTasksToStorage(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export type DueStatus = 'completed' | 'overdue' | 'today' | 'soon' | 'upcoming';

export interface DueMeta {
  status: DueStatus;
  label: string;
  formattedDate: string;
}

/**
 * Evaluates a task's due date against today's local date and formats it for display.
 */
export function getDueMeta(dueDate: string, completed: boolean): DueMeta {
  const parts = dueDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return {
      status: completed ? 'completed' : 'upcoming',
      label: completed ? 'Completed' : 'No date',
      formattedDate: dueDate || 'Unscheduled',
    };
  }

  const [year, month, day] = parts;
  const target = new Date(year, month - 1, day);
  const formattedDate = target.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (completed) {
    return {
      status: 'completed',
      label: 'Completed',
      formattedDate,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      status: 'overdue',
      label: overdueDays === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueDays} days`,
      formattedDate,
    };
  }
  if (diffDays === 0) {
    return {
      status: 'today',
      label: 'Due today',
      formattedDate,
    };
  }
  if (diffDays === 1) {
    return {
      status: 'soon',
      label: 'Due tomorrow',
      formattedDate,
    };
  }
  if (diffDays <= 3) {
    return {
      status: 'soon',
      label: `Due in ${diffDays} days`,
      formattedDate,
    };
  }
  return {
    status: 'upcoming',
    label: `Due in ${diffDays} days`,
    formattedDate,
  };
}
