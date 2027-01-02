import { Calendar, CheckCircle2, Circle, Clock, Eye, Folder, ListChecks, Paperclip, Pencil, Trash2 } from 'lucide-react';

const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
  urgent: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  in_progress: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export default function TaskCard({ task, onToggleComplete, onView, onEdit, onDelete }) {
  const isCompleted = task.status === 'completed';

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
          className="mt-0.5 shrink-0 text-slate-400 transition hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Circle className="h-5 w-5" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onView(task)}
              className={`text-left text-base font-semibold transition hover:text-indigo-600 dark:hover:text-indigo-400 ${
                isCompleted
                  ? 'text-slate-400 line-through dark:text-slate-500'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </button>

            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${PRIORITY_STYLES[task.priority]}`}>
              {task.priority}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[task.status]}`}>
              {STATUS_LABELS[task.status]}
            </span>
            {task.is_overdue && (
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                Overdue
              </span>
            )}
          </div>

          {task.description && (
            <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
              {task.description}
            </p>
          )}

          {task.tags?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {task.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: tag.color || '#6366f1' }}
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}

          {task.subtasks_total > 0 && (
            <div className="mt-2.5 max-w-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 font-medium">
                  <ListChecks className="h-3.5 w-3.5 text-indigo-500" />
                  Subtasks : {task.subtasks_completed}/{task.subtasks_total}
                </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {task.subtask_progress}%
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all dark:bg-indigo-500"
                  style={{ width: `${task.subtask_progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Folder className="h-3.5 w-3.5" />
              {task.category?.name || 'Uncategorized'}
            </span>
            {task.due_date && (
              <span className={`inline-flex items-center gap-1 ${task.is_overdue ? 'font-semibold text-rose-500' : ''}`}>
                <Calendar className="h-3.5 w-3.5" />
                {task.due_date}
              </span>
            )}
            {task.due_time && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {task.due_time}
              </span>
            )}
            {task.attachments_count > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400">
                <Paperclip className="h-3.5 w-3.5" />
                {task.attachments_count} {task.attachments_count === 1 ? 'file' : 'files'}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onView(task)}
            title="View details"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit task"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-amber-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-amber-400"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            title="Delete task"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
