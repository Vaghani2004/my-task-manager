import { useEffect, useState } from 'react';
import { Plus, Tag as TagIcon, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { tagService } from '../services/tagService';
import { getApiErrorMessage } from '../services/api';

const PRESET_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#ef4444'];

export default function TaskTagSelector({ taskId, initialTags = [], onChanged }) {
  const [taskTags, setTaskTags] = useState(initialTags);
  const [allTags, setAllTags] = useState([]);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setTaskTags(initialTags);
  }, [initialTags, taskId]);

  useEffect(() => {
    tagService.getTags().then(setAllTags).catch(() => {});
  }, []);

  const attachedIds = new Set(taskTags.map((t) => t.id));
  const availableTags = allTags.filter((t) => !attachedIds.has(t.id));

  const handleAttach = async (tagId) => {
    try {
      const updated = await tagService.attachToTask(taskId, tagId);
      setTaskTags(updated);
      if (onChanged) onChanged();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to attach tag.'));
    }
  };

  const handleDetach = async (tagId) => {
    try {
      const updated = await tagService.detachFromTask(taskId, tagId);
      setTaskTags(updated);
      if (onChanged) onChanged();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to remove tag.'));
    }
  };

  const handleCreateAndAttach = async (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const created = await tagService.createTag({ name: trimmed, color: newColor });
      setAllTags((prev) => [...prev, created]);
      const updated = await tagService.attachToTask(taskId, created.id);
      setTaskTags(updated);
      setNewName('');
      if (onChanged) onChanged();
      toast.success('Tag created & added');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not create tag.'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
        <TagIcon className="h-4 w-4 text-indigo-500" />
        Tags
      </h3>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {taskTags.length === 0 ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">No tags assigned.</span>
        ) : (
          taskTags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
              style={{ backgroundColor: tag.color || '#6366f1' }}
            >
              {tag.name}
              <button
                type="button"
                onClick={() => handleDetach(tag.id)}
                className="rounded-full p-0.5 hover:bg-black/20"
                title="Remove tag"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))
        )}
      </div>

      {availableTags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400">Quick add :</span>
          {availableTags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => handleAttach(tag.id)}
              className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              + {tag.name}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleCreateAndAttach} className="mt-3 flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New tag (e.g., Urgent, Study)..."
          maxLength={60}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <div className="flex items-center gap-1">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setNewColor(c)}
              className={`h-5 w-5 rounded-full border-2 ${newColor === c ? 'border-slate-900 dark:border-white' : 'border-transparent'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <button
          type="submit"
          disabled={creating || !newName.trim()}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>
    </div>
  );
}
