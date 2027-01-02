import { Calendar, CheckCircle2, Clock, Folder, Pencil, Trash2, X } from 'lucide-react';
import SubtaskChecklist from './SubtaskChecklist';
import TaskTagSelector from './TaskTagSelector';
import AttachmentPanel from './AttachmentPanel';

const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
  urgent: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export default function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
  onToggleComplete,
  onTaskUpdated,
}) {
  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${PRIORITY_STYLES[task.priority]}`}>
                {task.priority}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {STATUS_LABELS[task.status]}
              </span>
              {task.is_overdue && (
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                  Overdue
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{task.title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm whitespace-pre-wrap text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
          {task.description || 'No description provided for this task.'}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Folder className="h-4 w-4 text-slate-400" />
            <span>Category : <strong>{task.category?.name || 'Uncategorized'}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>Due Date : <strong>{task.due_date || 'Not set'}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>Due Time : <strong>{task.due_time || 'Not set'}</strong></span>
          </div>
          {task.completed_at && (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Completed : <strong>{new Date(task.completed_at).toLocaleDateString()}</strong></span>
            </div>
          )}
        </div>

        <SubtaskChecklist
          taskId={task.id}
          onProgressChange={() => {
            if (onTaskUpdated) onTaskUpdated();
          }}
        />

        <TaskTagSelector
          taskId={task.id}
          initialTags={task.tags || []}
          onChanged={() => {
            if (onTaskUpdated) onTaskUpdated();
          }}
        />

        <AttachmentPanel
          taskId={task.id}
          onChanged={() => {
            if (onTaskUpdated) onTaskUpdated();
          }}
        />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{task.status === 'completed' ? 'Mark Pending' : 'Mark Completed'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
