import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ fullScreen = false, label = 'Loading...' }) {
  const wrapperClass = fullScreen
    ? 'flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950'
    : 'flex items-center justify-center py-12';

  return (
    <div className={wrapperClass}>
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}