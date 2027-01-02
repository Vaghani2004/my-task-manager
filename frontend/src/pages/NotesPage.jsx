import { useCallback, useEffect, useState } from 'react';
import { Folder, Link2, Pencil, Pin, Plus, Search, StickyNote, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { noteService } from '../services/noteService';
import { categoryService } from '../services/categoryService';
import { taskService } from '../services/taskService';
import { getApiErrorMessage } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category_id: '',
    task_id: '',
    is_pinned: false,
  });
  const [saving, setSaving] = useState(false);
  const [deletingNote, setDeletingNote] = useState(null);

  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(() => {});
    taskService.getTasks({ per_page: 100 }).then((res) => setTasks(res.data || [])).catch(() => {});
  }, []);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const list = await noteService.getNotes({
        search: search.trim() || undefined,
        category_id: categoryFilter || undefined,
        pinned_only: pinnedOnly ? 1 : undefined,
      });
      setNotes(list);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load notes.'));
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, pinnedOnly]);

  useEffect(() => {
    const timer = setTimeout(fetchNotes, 250);
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', content: '', category_id: '', task_id: '', is_pinned: false });
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setEditing(note);
    setForm({
      title: note.title,
      content: note.content || '',
      category_id: note.category_id || '',
      task_id: note.task_id || '',
      is_pinned: Boolean(note.is_pinned),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      content: form.content || null,
      category_id: form.category_id ? Number(form.category_id) : null,
      task_id: form.task_id ? Number(form.task_id) : null,
      is_pinned: Boolean(form.is_pinned),
    };
    try {
      if (editing) {
        await noteService.updateNote(editing.id, payload);
        toast.success('Note updated');
      } else {
        await noteService.createNote(payload);
        toast.success('Note created');
      }
      setModalOpen(false);
      fetchNotes();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not save note.'));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (note) => {
    try {
      await noteService.togglePin(note.id);
      fetchNotes();
    } catch {
      toast.error('Failed to update pin state.');
    }
  };

  const handleDelete = async () => {
    if (!deletingNote) return;
    try {
      await noteService.deleteNote(deletingNote.id);
      toast.success('Note deleted');
      setDeletingNote(null);
      fetchNotes();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete note.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Personal Notes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Save ideas, pin important notes, and link them to categories or tasks
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New Note
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setPinnedOnly((p) => !p)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
            pinnedOnly
              ? 'bg-amber-500 text-white'
              : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300'
          }`}
        >
          <Pin className="h-4 w-4" />
          Pinned Only
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading notes..." />
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <StickyNote className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-200">
            No notes yet
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className={`flex flex-col rounded-2xl border p-4 shadow-xs transition ${
                note.is_pinned
                  ? 'border-amber-300 bg-amber-50/40 dark:border-amber-500/40 dark:bg-amber-500/10'
                  : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {note.title}
                </h3>
                <button
                  type="button"
                  onClick={() => handleTogglePin(note)}
                  title={note.is_pinned ? 'Unpin' : 'Pin note'}
                  className={`rounded-lg p-1.5 ${
                    note.is_pinned ? 'text-amber-600' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Pin className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 line-clamp-4 flex-1 text-sm whitespace-pre-wrap text-slate-600 dark:text-slate-300">
                {note.content || 'Empty note.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-slate-700/60 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-2">
                  {note.category && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                      <Folder className="h-3 w-3" />
                      {note.category.name}
                    </span>
                  )}
                  {note.task && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                      <Link2 className="h-3 w-3" />
                      {note.task.title}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(note)}
                    className="rounded-lg p-1.5 hover:bg-slate-100 hover:text-amber-600 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingNote(note)}
                    className="rounded-lg p-1.5 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editing ? 'Edit Note' : 'New Note'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Note title..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <textarea
              rows={5}
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Write your note here..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={form.category_id}
                onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">No Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={form.task_id}
                onChange={(e) => setForm((f) => ({ ...f, task_id: e.target.value }))}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">No Linked Task</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={form.is_pinned}
                onChange={(e) => setForm((f) => ({ ...f, is_pinned: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Pin this note to the top
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingNote)}
        title="Delete Note"
        message={`Delete "${deletingNote?.title}" permanently?`}
        confirmText="Delete Note"
        onConfirm={handleDelete}
        onCancel={() => setDeletingNote(null)}
      />
    </div>
  );
}
