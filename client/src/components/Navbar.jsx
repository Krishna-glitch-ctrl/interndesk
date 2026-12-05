import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Bell, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'recruiter'
      ? '/recruiter'
      : '/candidate';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-semibold text-lg text-slate-900">
          <Briefcase className="w-5 h-5 text-emerald-700" />
          <span>InternDesk</span>
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link to="/jobs" className="text-slate-600 hover:text-slate-900">
            Browse Jobs
          </Link>

          {user ? (
            <>
              <Link to={dashboardPath} className="text-slate-600 hover:text-slate-900">
                Dashboard
              </Link>
              <Link
                to="/notifications"
                className="text-slate-600 hover:text-slate-900"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <span className="hidden sm:inline text-xs px-2 py-1 rounded bg-slate-100 text-slate-700 capitalize">
                {user.name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-slate-600 hover:text-red-600"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-600 hover:text-slate-900">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-slate-900 text-white px-3.5 py-2 rounded-md hover:bg-slate-800"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}