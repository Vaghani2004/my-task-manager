import { LogOut, Mail, Moon, Server, Sun, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your account details and application preferences
        </p>
      </div>

      {/* Account Info */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Account Profile</h2>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
            <User className="h-4.5 w-4.5 text-slate-400" />
            <span>Name : <strong>{user?.name}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
            <Mail className="h-4.5 w-4.5 text-slate-400" />
            <span>Email : <strong>{user?.email}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
            <Server className="h-4.5 w-4.5 text-slate-400" />
            <span>
              API Endpoint :{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">
                {import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'}
              </code>
            </span>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Appearance</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Switch between Light and Dark theme
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>

      {/* Session */}
      <div className="flex items-center justify-between rounded-2xl border border-rose-200/80 bg-white p-6 shadow-xs dark:border-rose-500/20 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-semibold text-rose-600 dark:text-rose-400">Sign Out</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            End your current session on this device
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}