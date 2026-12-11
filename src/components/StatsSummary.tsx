import type { Task } from '../types/task';
import { getDueMeta } from '../utils/storage';

interface StatsSummaryProps {
  tasks: Task[];
}

export function StatsSummary({ tasks }: StatsSummaryProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const urgentCount = tasks.filter((task) => {
    if (task.completed) return false;
    const { status } = getDueMeta(task.dueDate, false);
    return status === 'overdue' || status === 'today';
  }).length;

  return (
    <section
      aria-label="Task statistics"
      className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0"
    >
      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Total Tasks</p>
        <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {totalTasks}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Across all subjects
        </p>
      </div>

      <div className="border-l border-slate-200 px-5 py-4 sm:border-l-0">
        <p className="text-xs font-medium text-slate-500">Completed Tasks</p>
        <div className="mt-1.5 flex items-baseline gap-2">
          <p className="font-mono text-2xl font-semibold tracking-tight text-blue-700 tabular-nums">
            {completedTasks}
          </p>
          <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
            {completionRate}%
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Marked as done
        </p>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Remaining</p>
        <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {pendingTasks}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Still in progress
        </p>
      </div>

      <div className="border-l border-slate-200 px-5 py-4 sm:border-l-0">
        <p className="text-xs font-medium text-slate-500">Due Today / Overdue</p>
        <p
          className={`mt-1.5 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
            urgentCount > 0 ? 'text-amber-700' : 'text-slate-900'
          }`}
        >
          {urgentCount}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {urgentCount > 0 ? 'Needs attention' : 'On schedule'}
        </p>
      </div>
    </section>
  );
}
