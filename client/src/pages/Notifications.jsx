import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/profile/notifications')
      .then((res) => setItems(res.data))
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/profile/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((n) => (n._id === id ? { ...n, readAt: new Date().toISOString() } : n))
      );
    } catch {
      toast.error('Could not update notification');
    }
  };

  if (loading) return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>

      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
            No notifications yet.
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n._id}
              className={`border rounded-lg p-4 flex items-center justify-between gap-4 ${
                n.readAt ? 'bg-white border-slate-200' : 'bg-emerald-50/40 border-emerald-200'
              }`}
            >
              <div>
                <p className="text-sm text-slate-800">{n.message}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.readAt && (
                <button
                  onClick={() => markRead(n._id)}
                  className="text-xs text-emerald-700 font-medium hover:underline shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}