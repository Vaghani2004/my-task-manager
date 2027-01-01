import { useEffect, useState } from 'react';
import { Check, FolderKanban, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryService } from '../services/categoryService';
import { getApiErrorMessage } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [savingId, setSavingId] = useState(null);

  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const list = await categoryService.getCategories();
      setCategories(list);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load categories.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await categoryService.createCategory({ name: newName.trim() });
      setNewName('');
      toast.success('Category added');
      loadCategories();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not create category.'));
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id) => {
    if (!editingName.trim()) return;
    setSavingId(id);
    try {
      await categoryService.updateCategory(id, { name: editingName.trim() });
      setEditingId(null);
      setEditingName('');
      toast.success('Category updated');
      loadCategories();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not update category.'));
    } finally {
      setSavingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    setDeleting(true);
    try {
      await categoryService.deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
      toast.success('Category deleted');
      loadCategories();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not delete category.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Categories
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Organize your tasks into custom personal categories
        </p>
      </div>

      {/* Add Category Form */}
      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row"
      >
        <input
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name (e.g., Fitness, Research, Finance)..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>Add Category</span>
        </button>
      </form>

      {/* Category List */}
      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No categories yet. Add one above to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const isEditing = editingId === cat.id;

            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                {isEditing ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="w-full rounded-lg border border-indigo-400 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none dark:bg-slate-800 dark:text-white"
                      autoFocus
                    />
                    <button
                      type="button"
                      disabled={savingId === cat.id}
                      onClick={() => handleUpdate(cat.id)}
                      className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                        <FolderKanban className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {cat.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {cat.tasks_count ?? 0} {cat.tasks_count === 1 ? 'task' : 'tasks'}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditingName(cat.name);
                        }}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-amber-600 dark:text-slate-400 dark:hover:bg-slate-800"
                        title="Rename category"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCategory(cat)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10"
                        title="Delete category"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingCategory)}
        title="Delete Category"
        message={`Delete "${deletingCategory?.name}"? Existing tasks in this category will remain and become Uncategorized.`}
        confirmText="Delete Category"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingCategory(null)}
      />
    </div>
  );
}