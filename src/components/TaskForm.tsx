import { useState, type FormEvent, type RefObject } from 'react';
import { Plus } from 'lucide-react';
import { SUBJECTS, type Subject } from '../types/task';
import { getRelativeDateValue } from '../utils/storage';

interface TaskFormProps {
  onAddTask: (title: string, subject: Subject, dueDate: string) => void;
  titleInputRef: RefObject<HTMLInputElement | null>;
}

export function TaskForm({ onAddTask, titleInputRef }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Java');
  const [dueDate, setDueDate] = useState(() => getRelativeDateValue(1));
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      setError('Please enter a task name before adding.');
      titleInputRef.current?.focus();
      return;
    }

    if (!dueDate) {
      setError('Please choose a due date for this task.');
      return;
    }

    onAddTask(trimmed, subject, dueDate);
    setTitle('');
    setError(null);
    setConfirmation(`Added "${trimmed}" to ${subject}.`);
    window.setTimeout(() => {
      setConfirmation((prev) =>
        prev === `Added "${trimmed}" to ${subject}.` ? null : prev
      );
    }, 3000);
    titleInputRef.current?.focus();
  };

  const quickDates = [
    { label: 'Today', value: getRelativeDateValue(0) },
    { label: 'Tomorrow', value: getRelativeDateValue(1) },
    { label: '+1 Week', value: getRelativeDateValue(7) },
  ];

  return (
    <section
      aria-labelledby="add-task-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-100 px-6 py-4">
        <h2
          id="add-task-heading"
          className="font-display text-base font-semibold text-slate-900"
        >
          Add a New Task
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Enter your coursework details and due date below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-6" noValidate>
        {/* Task Name */}
        <div>
          <label
            htmlFor="task-name"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Task Name
          </label>
          <input
            ref={titleInputRef}
            id="task-name"
            name="taskName"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g., Implement Merge Sort in Java"
            maxLength={140}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            required
          />
        </div>

        {/* Subject Dropdown */}
        <div>
          <label
            htmlFor="task-subject"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Subject
          </label>
          <select
            id="task-subject"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value as Subject)}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Due Date Field */}
        <div>
          <label
            htmlFor="task-due-date"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Due Date
          </label>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => {
              setDueDate(e.target.value);
              if (error) setError(null);
            }}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            required
          />
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {quickDates.map((preset) => {
              const isSelected = dueDate === preset.value;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setDueDate(preset.value);
                    if (error) setError(null);
                  }}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {error}
          </p>
        )}

        {confirmation && !error && (
          <p role="status" className="text-xs font-medium text-blue-700">
            {confirmation}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </form>
    </section>
  );
}
