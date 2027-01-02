import { useEffect, useState } from "react";
import {
  Check,
  CheckSquare,
  Loader2,
  Pencil,
  Plus,
  Square,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { subtaskService } from "../services/subtaskService";
import { getApiErrorMessage } from "../services/api";

export default function SubtaskChecklist({ taskId, onProgressChange }) {
  const [subtasks, setSubtasks] = useState([]);
  const [progress, setProgress] = useState({
    subtasks_total: 0,
    subtasks_completed: 0,
    subtask_progress: 0,
  });
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    subtaskService
      .getSubtasks(taskId)
      .then((res) => {
        if (!active) return;
        setSubtasks(res.data || []);
        if (res.progress) {
          setProgress(res.progress);
        }
      })
      .catch((error) => {
        if (active)
          toast.error(getApiErrorMessage(error, "Failed to load subtasks."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [taskId]);

  const syncProgress = (nextProgress) => {
    if (!nextProgress) return;
    setProgress(nextProgress);
    if (onProgressChange) {
      onProgressChange(nextProgress);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    setAdding(true);
    try {
      const res = await subtaskService.createSubtask(taskId, {
        title: trimmed,
      });
      setSubtasks((prev) => [...prev, res.data]);
      syncProgress(res.progress);
      setNewTitle("");
      toast.success("Subtask added");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to add subtask."));
    } finally {
      setAdding(false);
    }
  };

  const handleToggle = async (subtask) => {
    setBusyId(subtask.id);
    try {
      const res = await subtaskService.updateSubtask(taskId, subtask.id, {
        is_completed: !subtask.is_completed,
      });
      setSubtasks((prev) =>
        prev.map((item) => (item.id === subtask.id ? res.data : item)),
      );
      syncProgress(res.progress);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update subtask."));
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (subtask) => {
    setEditingId(subtask.id);
    setEditingTitle(subtask.title);
  };

  const handleSaveEdit = async (subtaskId) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      toast.error("Subtask title cannot be empty.");
      return;
    }

    setBusyId(subtaskId);
    try {
      const res = await subtaskService.updateSubtask(taskId, subtaskId, {
        title: trimmed,
      });
      setSubtasks((prev) =>
        prev.map((item) => (item.id === subtaskId ? res.data : item)),
      );
      syncProgress(res.progress);
      setEditingId(null);
      setEditingTitle("");
      toast.success("Subtask updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to rename subtask."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (subtaskId) => {
    setBusyId(subtaskId);
    try {
      const res = await subtaskService.deleteSubtask(taskId, subtaskId);
      setSubtasks((prev) => prev.filter((item) => item.id !== subtaskId));
      syncProgress(res.progress);
      toast.success("Subtask deleted");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete subtask."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Subtasks Checklist
        </h3>
        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          {progress.subtasks_completed}/{progress.subtasks_total} completed (
          {progress.subtask_progress}%)
        </span>
      </div>

      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
          style={{ width: `${progress.subtask_progress}%` }}
        />
      </div>

      <form
        onSubmit={handleAdd}
        className="mb-3 mt-3 flex w-full items-center gap-2"
      >
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a subtask..."
          maxLength={255}
          className="min-w-0 w-full flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <button
          type="submit"
          disabled={adding || !newTitle.trim()}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>

      <div className="mt-3 space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-4 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading subtasks...
          </div>
        ) : subtasks.length === 0 ? (
          <p className="py-2 text-center text-xs text-slate-500 dark:text-slate-400">
            No subtasks yet. Break this task into smaller actionable steps.
          </p>
        ) : (
          subtasks.map((subtask) => {
            const isBusy = busyId === subtask.id;
            const isEditing = editingId === subtask.id;

            return (
              <div
                key={subtask.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-700/80 dark:bg-slate-900"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggle(subtask)}
                    className="shrink-0 text-slate-400 transition hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    {subtask.is_completed ? (
                      <CheckSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Square className="h-4.5 w-4.5" />
                    )}
                  </button>

                  {isEditing ? (
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveEdit(subtask.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                      className="w-full rounded-lg border border-indigo-400 bg-white px-2 py-1 text-sm text-slate-900 outline-none dark:bg-slate-800 dark:text-white"
                    />
                  ) : (
                    <span
                      className={`truncate text-sm ${
                        subtask.is_completed
                          ? "text-slate-400 line-through dark:text-slate-500"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {subtask.title}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveEdit(subtask.id)}
                        title="Save"
                        className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        title="Cancel"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEdit(subtask)}
                        title="Edit subtask"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-600 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(subtask.id)}
                        title="Delete subtask"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
