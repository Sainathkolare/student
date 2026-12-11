import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { StatsSummary } from './components/StatsSummary';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import type { SortOption, StatusFilter, Subject, Task } from './types/task';
import { loadTasksFromStorage, saveTasksToStorage } from './utils/storage';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  const handleAddTask = (title: string, subject: Subject, dueDate: string) => {
    const newTask: Task = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      subject,
      dueDate,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((prev) => [newTask, ...prev]);

    // If the user is currently filtered to a different subject or completed-only view,
    // keep the newly added task immediately visible.
    if (selectedSubject !== 'All' && selectedSubject !== subject) {
      setSelectedSubject('All');
    }
    if (statusFilter === 'completed') {
      setStatusFilter('all');
    }
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  const handleResetFilters = () => {
    setSelectedSubject('All');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const handleFocusAddTask = () => {
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    titleInputRef.current?.focus();
  };

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks]
  );

  const filteredAndSortedTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (selectedSubject !== 'All' && task.subject !== selectedSubject) {
        return false;
      }
      if (statusFilter === 'pending' && task.completed) {
        return false;
      }
      if (statusFilter === 'completed' && !task.completed) {
        return false;
      }
      if (
        normalizedQuery &&
        !task.title.toLowerCase().includes(normalizedQuery) &&
        !task.subject.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'dueDate') {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        const dateCmp = a.dueDate.localeCompare(b.dueDate);
        if (dateCmp !== 0) return dateCmp;
        return b.createdAt - a.createdAt;
      }

      if (sortBy === 'subject') {
        const subjCmp = a.subject.localeCompare(b.subject);
        if (subjCmp !== 0) return subjCmp;
        return a.dueDate.localeCompare(b.dueDate);
      }

      // 'newest'
      return b.createdAt - a.createdAt;
    });
  }, [tasks, selectedSubject, statusFilter, searchQuery, sortBy]);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        tasks={tasks}
        selectedSubject={selectedSubject}
        onSelectSubject={setSelectedSubject}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Workspace Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open subject navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <span className="truncate font-medium text-slate-500">
                Dashboard
              </span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span className="truncate font-semibold text-slate-900">
                {selectedSubject === 'All' ? 'All Subjects' : selectedSubject}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleFocusAddTask}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New Task</span>
          </button>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Page Heading */}
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
                My Student Dashboard
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Organize coursework across Java, Python, Mathematics, DSA, and Physics.
              </p>
            </div>
            <p className="text-xs font-medium text-slate-500 tabular-nums sm:text-right">
              {todayFormatted}
            </p>
          </div>

          {/* Summary Metrics Strip */}
          <div className="mb-6">
            <StatsSummary tasks={tasks} />
          </div>

          {/* Two-Column Workspace: Add Task Form + Separate Task List */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <TaskForm
                onAddTask={handleAddTask}
                titleInputRef={titleInputRef}
              />
            </div>

            <div className="lg:col-span-8">
              <TaskList
                tasks={filteredAndSortedTasks}
                totalTaskCount={tasks.length}
                completedTaskCount={completedCount}
                selectedSubject={selectedSubject}
                onSelectSubject={setSelectedSubject}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onClearCompleted={handleClearCompleted}
                onResetFilters={handleResetFilters}
                onFocusAddTask={handleFocusAddTask}
              />
            </div>
          </div>
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>My Student Dashboard</span>
            <span>Tasks are saved automatically in your browser local storage.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
