import { GraduationCap, X } from 'lucide-react';
import { SUBJECTS, type Subject, type Task } from '../types/task';

interface SidebarProps {
  tasks: Task[];
  selectedSubject: Subject | 'All';
  onSelectSubject: (subject: Subject | 'All') => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  tasks,
  selectedSubject,
  onSelectSubject,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const completionPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getSubjectCounts = (subject: Subject) => {
    const subjectTasks = tasks.filter((task) => task.subject === subject);
    const pending = subjectTasks.filter((task) => !task.completed).length;
    return { total: subjectTasks.length, pending };
  };

  const handleSelect = (subject: Subject | 'All') => {
    onSelectSubject(subject);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
            <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <span className="truncate font-display text-base font-bold tracking-tight text-slate-900">
            Student Desk
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Subject Navigation */}
      <nav aria-label="Filter tasks by subject" className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-2 text-xs font-semibold text-slate-500">
          Subjects
        </p>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => handleSelect('All')}
              className={`flex min-h-[42px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                selectedSubject === 'All'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="truncate">All Subjects</span>
              <span
                className={`ml-2 font-mono text-xs tabular-nums ${
                  selectedSubject === 'All' ? 'font-semibold text-blue-700' : 'text-slate-400'
                }`}
              >
                {totalCount}
              </span>
            </button>
          </li>

          {SUBJECTS.map((subject) => {
            const { total, pending } = getSubjectCounts(subject);
            const isActive = selectedSubject === subject;
            return (
              <li key={subject}>
                <button
                  type="button"
                  onClick={() => handleSelect(subject)}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate">{subject}</span>
                  <span
                    className={`ml-2 font-mono text-xs tabular-nums ${
                      isActive ? 'font-semibold text-blue-700' : 'text-slate-400'
                    }`}
                    title={`${pending} pending of ${total} total`}
                  >
                    {total}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Progress Summary */}
      <div className="border-t border-slate-200 px-6 py-5">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-slate-600">
            Overall Progress
          </span>
          <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
            {completionPercent}%
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={completionPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion progress"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-transform duration-300 ease-out origin-left"
            style={{ transform: `scaleX(${completionPercent / 100})` }}
          />
        </div>
        <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
          {completedCount} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'} completed
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Subject navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[82vw] border-r border-slate-200 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
