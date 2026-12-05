import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboard() {
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState({ users: 0, companies: 0, jobs: 0, applications: 0 });
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [s, u, c, j] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
        api.get('/admin/companies'),
        api.get('/admin/jobs'),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setCompanies(c.data);
      setJobs(j.data);
    } catch {
      toast.error('Failed to load admin panel');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUser = async (id) => {
    try {
      const res = await api.patch(`/admin/users/${id}/toggle`);
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isActive: res.data.isActive } : u))
      );
      toast.success('User status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const setCompanyStatus = async (id, verificationStatus) => {
    try {
      await api.patch(`/admin/companies/${id}/verify`, { verificationStatus });
      setCompanies((prev) =>
        prev.map((c) => (c._id === id ? { ...c, verificationStatus } : c))
      );
      toast.success(`Company marked as ${verificationStatus}`);
    } catch {
      toast.error('Failed to update company');
    }
  };

  const removeJob = async (id) => {
    if (!window.confirm('Remove this job listing permanently?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
      toast.success('Listing removed');
    } catch {
      toast.error('Failed to remove listing');
    }
  };

  if (loading) return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
      <p className="text-sm text-slate-600 mt-0.5">
        Platform overview, user access, company verification, and reported listings.
      </p>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.users },
          { label: 'Companies', value: stats.companies },
          { label: 'Job Listings', value: stats.jobs },
          { label: 'Applications', value: stats.applications },
        ].map((item) => (
          <div key={item.label} className="bg-white border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-2 border-b border-slate-200">
        {['users', 'companies', 'jobs'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px ${
              tab === t
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="mt-5 bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 capitalize text-slate-600">{u.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => toggleUser(u._id)}
                        className="text-xs text-slate-600 hover:text-slate-900 underline"
                      >
                        {u.isActive ? 'Disable' : 'Enable'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'companies' && (
        <div className="mt-5 bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.ownerId?.email}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.verificationStatus} />
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 text-xs">
                    <button
                      onClick={() => setCompanyStatus(c._id, 'verified')}
                      className="text-emerald-700 hover:underline"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => setCompanyStatus(c._id, 'rejected')}
                      className="text-red-600 hover:underline"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="mt-5 bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Reports</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((j) => (
                <tr key={j._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{j.title}</td>
                  <td className="px-4 py-3 text-slate-600">{j.companyId?.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium ${
                        j.reportedCount > 0 ? 'text-red-600' : 'text-slate-500'
                      }`}
                    >
                      {j.reportedCount || 0}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={j.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => removeJob(j._id)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}