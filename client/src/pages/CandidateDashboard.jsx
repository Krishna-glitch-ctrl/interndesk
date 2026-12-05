import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { API_BASE } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function CandidateDashboard() {
  const [tab, setTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState({
    phone: '',
    location: '',
    bio: '',
    education: '',
    experience: '',
    skills: '',
    resumeUrl: '',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/applications/mine'), api.get('/profile/me')])
      .then(([appRes, profRes]) => {
        setApplications(appRes.data);
        const p = profRes.data || {};
        setProfile({
          phone: p.phone || '',
          location: p.location || '',
          bio: p.bio || '',
          education: p.education || '',
          experience: p.experience || '',
          skills: Array.isArray(p.skills) ? p.skills.join(', ') : '',
          resumeUrl: p.resumeUrl || '',
          githubUrl: p.githubUrl || '',
          linkedinUrl: p.linkedinUrl || '',
          portfolioUrl: p.portfolioUrl || '',
        });
      })
      .catch(() => toast.error('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/profile/me', profile);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    try {
      const res = await api.post('/profile/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile((prev) => ({ ...prev, resumeUrl: res.data.resumeUrl }));
      toast.success('Resume PDF uploaded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed (PDF only, max 3MB)');
    } finally {
      setUploading(false);
    }
  };

  const formatResumeLink = (url) => {
    if (!url) return '';
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  if (loading) return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidate Dashboard</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track your applications and keep your profile & resume updated.
          </p>
        </div>
        <Link
          to="/jobs"
          className="self-start bg-emerald-700 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-800"
        >
          Browse Jobs
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('applications')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
            tab === 'applications'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          My Applications ({applications.length})
        </button>
        <button
          onClick={() => setTab('profile')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
            tab === 'profile'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Profile & Resume
        </button>
      </div>

      {tab === 'applications' ? (
        <div className="mt-6">
          {applications.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
              You haven&apos;t applied to any jobs yet.{' '}
              <Link to="/jobs" className="text-emerald-700 font-medium hover:underline">
                Explore openings
              </Link>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Applied On</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {app.jobId ? (
                          <Link to={`/jobs/${app.jobId._id}`} className="hover:text-emerald-700">
                            {app.jobId.title}
                          </Link>
                        ) : (
                          <span className="text-slate-400">Listing removed</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {app.jobId?.companyId?.name || '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{app.jobId?.type || '-'}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={app.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleProfileSave}
          className="mt-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                placeholder="e.g. Delhi NCR"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Short Bio</label>
            <textarea
              rows={2}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Education</label>
            <input
              type="text"
              value={profile.education}
              onChange={(e) => setProfile({ ...profile, education: e.target.value })}
              placeholder="e.g. B.Tech CSE (2025 - 2029)"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Projects / Experience
            </label>
            <textarea
              rows={3}
              value={profile.experience}
              onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={profile.skills}
              onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
              placeholder="React, Node.js, MongoDB, Python"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">GitHub URL</label>
              <input
                type="url"
                value={profile.githubUrl}
                onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={profile.linkedinUrl}
                onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio URL</label>
              <input
                type="url"
                value={profile.portfolioUrl}
                onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Resume (Upload PDF or paste Drive link)
            </label>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                disabled={uploading}
                className="text-xs text-slate-600"
              />
              {uploading && <span className="text-xs text-slate-500">Uploading...</span>}
              {profile.resumeUrl && (
                <a
                  href={formatResumeLink(profile.resumeUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-emerald-700 font-medium hover:underline"
                >
                  View current resume →
                </a>
              )}
            </div>
            <input
              type="text"
              value={profile.resumeUrl}
              onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
              placeholder="Or paste external PDF/Drive link"
              className="mt-2 w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-slate-900 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      )}
    </div>
  );
}