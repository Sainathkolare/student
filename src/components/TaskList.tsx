import { Check, Search, Trash2, X } from 'lucide-react';
import {
  SUBJECTS,
  type SortOption,
  type StatusFilter,
  type Subject,
  type Task,
} from '../types/task';
import { getDueMeta, type DueStatus } from '../utils/storage';

interface TaskListProps {
  tasks: Task[];
  totalTaskCount: number;
  completedTaskCount: number;
  selectedSubject: Subject | 'All';
  onSelectSubject: (subject: Subject | 'All') => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (filter: StatusFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  sortBy: SortOption;
  onSortByChange: (sort: SortOption) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
  onResetFilters: () => void;
  onFocusAddTask: () => void;
}

function getDueTextClass(status: DueStatus): string {
  switch (status) {
    case 'completed':
      return 'text-emerald-700';
    case 'overdue':
      return 'text-red-600 font-medium';
    case 'today':
      return 'text-amber-700 font-medium';
    case 'soon':
      return 'text-blue-700';
    case 'upcoming':
      return 'text-slate-500';
  }
}

export function TaskList({
  tasks,
  totalTaskCount,
  completedTaskCount,
  selectedSubject,
  onSelectSubject,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  sortBy,
  onSortByChange,
  onToggleTask,
  onDeleteTask,
  onClearCompleted,
  onResetFilters,
  onFocusAddTask,
}: TaskListProps) {
  const hasActiveFilters =
    selectedSubject !== 'All' ||
    statusFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const statusTabs: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
  ];

  return (
    <section
      aria-labelledby="task-list-heading"
      className="flex flex-col rounded-xl border border-slate-200 bg-white"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div>
          <h2
            id="task-list-heading"
            className="font-display text-base font-semibold text-slate-900"
          >
            {selectedSubject === 'All' ? 'Task List' : `${selectedSubject} Tasks`}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            Showing {tasks.length} of {totalTaskCount}{' '}
            {totalTaskCount === 1 ? 'task' : 'tasks'}
          </p>
        </div>

        {completedTaskCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            Clear Completed ({completedTaskCount})
          </button>
        )}
      </div>

      {/* Mobile & Tablet Subject Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 px-6 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => onSelectSubject('All')}
          className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            selectedSubject === 'All'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
          }`}
        >
          All Subjects
        </button>
        {SUBJECTS.map((subject) => (
          <button
            key={subject}
            type="button"
            onClick={() => onSelectSubject(subject)}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedSubject === subject
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            {subject}
          </button>
        ))}
      </div>

      {/* Controls Toolbar: Status Filter + Search + Sort */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        {/* Segmented Status Filter */}
        <div
          role="group"
          aria-label="Filter tasks by status"
          className="inline-flex w-fit items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onStatusFilterChange(tab.value)}
                aria-pressed={active}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 cursor-pointer ${
                  active
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search and Sort */}
        <div className="flex flex-1 items-center gap-2.5 sm:max-w-md sm:justify-end">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks by name"
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label="Sort tasks"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortOption)}
            className="min-h-[40px] shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="newest">Sort: Newest</option>
            <option value="subject">Sort: Subject</option>
          </select>
        </div>
      </div>

      {/* Task Items or Empty States */}
      {totalTaskCount === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No tasks scheduled yet
          </p>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Add your first assignment, lab, or study goal using the form to start tracking your progress.
          </p>
          <button
            type="button"
            onClick={onFocusAddTask}
            className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            Add First Task
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No matching tasks found
          </p>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Try clearing your search query or switching to a different subject or status filter.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100" aria-label="Student tasks">
          {tasks.map((task) => {
            const dueMeta = getDueMeta(task.dueDate, task.completed);
            return (
              <li
                key={task.id}
                className={`group flex items-start justify-between gap-4 px-6 py-4 transition-colors hover:bg-blue-50/35 ${
                  task.completed ? 'bg-slate-50/50' : 'bg-white'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {/* Accessible Checkbox with generous touch target */}
                  <label className="relative -ml-2 -mt-1.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      aria-label={`Mark "${task.title}" as ${
                        task.completed ? 'incomplete' : 'completed'
                      }`}
                      className="peer sr-only"
                    />
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-600 ${
                        task.completed
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-transparent group-hover:border-blue-500'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
                    </span>
                  </label>

                  {/* Task Content */}
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p
                      className={`break-words text-sm font-medium leading-snug transition-colors ${
                        task.completed
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>

                    {/* Unboxed Metadata Row (Zero-Pill Discipline) */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-medium text-blue-700">
                        {task.subject}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        Due {dueMeta.formattedDate}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className={getDueTextClass(dueMeta.status)}>
                        {dueMeta.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Delete task "${task.title}"`}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 whitespace-nowrap transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
