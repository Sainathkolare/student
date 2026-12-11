export const SUBJECTS = [
  'Java',
  'Python',
  'Mathematics',
  'DSA',
  'Physics',
] as const;

export type Subject = (typeof SUBJECTS)[number];

export interface Task {
  id: string;
  title: string;
  subject: Subject;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: number;
}

export type StatusFilter = 'all' | 'pending' | 'completed';

export type SortOption = 'dueDate' | 'newest' | 'subject';
