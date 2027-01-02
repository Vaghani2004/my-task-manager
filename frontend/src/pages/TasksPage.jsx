import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterX, Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { taskService } from '../services/taskService';
import { categoryService } from '../services/categoryService';
import { tagService } from '../services/tagService';
import { getApiErrorMessage } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';

const PAGE_HEADINGS = {
  all: { title: 'All Tasks', subtitle: 'Manage, search, filter, and organize all your tasks' },
  today: { title: "Today's Tasks", subtitle: 'Tasks scheduled for today' },
  upcoming: { title: 'Upcoming Tasks', subtitle: 'Future tasks coming up on your schedule' },
  completed: { title: 'Completed Tasks', subtitle: 'Tasks you have finished' },
  overdue: { title: 'Overdue Tasks', subtitle: 'Unfinished tasks past their due date' },
};

export default function TasksPage({ section = 'all' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection = section === 'all' && searchParams.get('section') === 'overdue'
    ? 'overdue'
    : section;

  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagId, setTagId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingTask(null);
      setFormOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [activeSection]);

  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(() => {});
    tagService.getTags().then(setTags).catch(() => {});
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: debouncedSearch,
        status: activeSection === 'completed' ? 'completed' : status,
        priority,
        category_id: categoryId,
        tag_id: tagId,
        due_date: dueDate,
        sort,
        page,
        per_page: 10,
      };
      if (activeSection !== 'all') {
        params.section = activeSection;
      }
      const res = await taskService.getTasks(params);
      setTasks(res.data || []);
      setMeta(res.meta || null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [activeSection, debouncedSearch, status, priority, categoryId, tagId, dueDate, sort, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await taskService.updateTask(task.id, { status: nextStatus });
      toast.success(nextStatus === 'completed' ? 'Task marked as completed!' : 'Task reopened');
      setViewingTask(null);
      fetchTasks();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not update task status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(deletingTask.id);
      toast.success('Task deleted');
      setDeletingTask(null);
      setViewingTask(null);
      fetchTasks();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatus('');
    setPriority('');
    setCategoryId('');
    setTagId('');
    setDueDate('');
    setSort('newest');
    setPage(1);
    if (searchParams.get('section')) {
      setSearchParams({}, { replace: true });
    }
  };

  const hasActiveFilters = Boolean(
    searchInput || status || priority || categoryId || tagId || dueDate || sort !== 'newest' || activeSection === 'overdue'
  );

  const heading = PAGE_HEADINGS[activeSection] || PAGE_HEADINGS.all;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {heading.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{heading.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search tasks by title or tag..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {activeSection !== 'completed' && (
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          )}

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>

          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={tagId}
            onChange={(e) => {
              setTagId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All Tags</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                #{tag.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Due Date:
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="due_date">Sort: Due Date (Soonest)</option>
              <option value="due_date_desc">Sort: Due Date (Latest)</option>
            </select>

            {section === 'all' && (
              <button
                type="button"
                onClick={() => {
                  if (activeSection === 'overdue') {
                    setSearchParams({}, { replace: true });
                  } else {
                    setSearchParams({ section: 'overdue' }, { replace: true });
                  }
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  activeSection === 'overdue'
                    ? 'bg-rose-600 text-white'
                    : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                Overdue Only
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <FilterX className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
            No tasks found
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {hasActiveFilters
              ? 'Try clearing your search or filters.'
              : 'Create your first task to start organizing your day.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onView={setViewingTask}
              onEdit={(t) => {
                setViewingTask(null);
                setEditingTask(t);
                setFormOpen(true);
              }}
              onDelete={setDeletingTask}
            />
          ))}
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      <TaskFormModal
        open={formOpen}
        task={editingTask}
        categories={categories}
        onClose={() => setFormOpen(false)}
        onSaved={fetchTasks}
      />

      <TaskDetailModal
        task={viewingTask}
        onClose={() => setViewingTask(null)}
        onToggleComplete={handleToggleComplete}
        onTaskUpdated={() => {
          fetchTasks();
          tagService.getTags().then(setTags).catch(() => {});
        }}
        onEdit={(t) => {
          setViewingTask(null);
          setEditingTask(t);
          setFormOpen(true);
        }}
        onDelete={(t) => setDeletingTask(t)}
      />

      <ConfirmModal
        open={Boolean(deletingTask)}
        title="Delete Task"
        message={`Are you sure you want to permanently delete "${deletingTask?.title}"?`}
        confirmText="Delete Task"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
