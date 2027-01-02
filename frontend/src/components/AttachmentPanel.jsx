import { useEffect, useState } from 'react';
import { Download, Eye, FileText, Loader2, Paperclip, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { attachmentService } from '../services/attachmentService';
import { getApiErrorMessage } from '../services/api';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AttachmentPanel({ taskId, onChanged }) {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    attachmentService
      .getAttachments(taskId)
      .then((list) => {
        if (active) setAttachments(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [taskId]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File must be 10 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const created = await attachmentService.uploadAttachment(taskId, file);
      setAttachments((prev) => [created, ...prev]);
      toast.success('File attached successfully');
      if (onChanged) onChanged();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to upload file.'));
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (attachment) => {
    try {
      const url = await attachmentService.getPreviewBlobUrl(taskId, attachment.id, attachment.mime_type);
      setPreview({ ...attachment, url });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not preview file.'));
    }
  };

  const closePreview = () => {
    if (preview?.url) window.URL.revokeObjectURL(preview.url);
    setPreview(null);
  };

  const handleDownload = async (attachment) => {
    try {
      await attachmentService.downloadAttachment(taskId, attachment);
    } catch {
      toast.error('Download failed.');
    }
  };

  const handleDelete = async (attachmentId) => {
    try {
      await attachmentService.deleteAttachment(taskId, attachmentId);
      setAttachments((prev) => prev.filter((item) => item.id !== attachmentId));
      toast.success('Attachment deleted');
      if (onChanged) onChanged();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not delete attachment.'));
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="flex items-center justify-between gap-2">
        <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
          <Paperclip className="h-4 w-4 text-indigo-500" />
          Attachments ({attachments.length})
        </h3>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          <span>{uploading ? 'Uploading...' : 'Attach File'}</span>
          <input
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      </div>

      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
        Supported : PDF, JPG, JPEG, PNG, DOC, DOCX, XLS, XLSX (Max 10 MB)
      </p>

      <div className="mt-3 space-y-2">
        {loading ? (
          <p className="py-2 text-center text-xs text-slate-500">Loading attachments...</p>
        ) : attachments.length === 0 ? (
          <p className="py-2 text-center text-xs text-slate-500 dark:text-slate-400">
            No files attached to this task.
          </p>
        ) : (
          attachments.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-indigo-500" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {file.original_name}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {file.extension.toUpperCase()} • {formatBytes(file.size_bytes)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {file.is_previewable && (
                  <button
                    type="button"
                    onClick={() => handlePreview(file)}
                    title="Preview"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDownload(file)}
                  title="Download"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(file.id)}
                  title="Delete"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {preview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4">
          <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {preview.original_name}
              </p>
              <button type="button" onClick={closePreview} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 text-center dark:bg-slate-950">
              {preview.extension === 'pdf' ? (
                <iframe src={preview.url} title={preview.original_name} className="h-[70vh] w-full rounded-lg border-0" />
              ) : (
                <img src={preview.url} alt={preview.original_name} className="mx-auto max-h-[70vh] rounded-lg object-contain" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}