import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { API_BASE } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const emptyJob = {
  title: '',
  description: '',
  type: 'Internship',
  workMode: 'Hybrid',
  location: '',
  compensation: '',
  experienceLevel: 'Fresher / Student',
  eligibility: '',
  skills: '',
  deadline: '',
};

export default function RecruiterDashboard() {
  const [tab, setTab] = useState('jobs');
  const [company, setCompany] = useState({
    name: '',
    description: '',
    industry: '',
    location: '',
    website: '',
  });
  const [hasCompany, setHasCompany] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [editingJobId, setEditingJobId] = useState(null);

  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [compRes, jobsRes] = await Promise.all([
        api.get('/companies/me'),
        api.get('/jobs/mine'),
      ]);
      if (compRes.data) {
        setHasCompany(true);
        setCompany({
          name: compRes.data.name || '',
          description: compRes.data.description || '',
          industry: compRes.data.industry || '',
          location: compRes.data.location || '',
          website: compRes.data.website || '',
        });
      }
      setJobs(jobsRes.data);
    } catch {
      toast.error('Failed to load recruiter data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveCompany = async (e) => {
    e.preventDefault();
    try {
      await api.put('/companies/me', company);
      setHasCompany(true);
      toast.success('Company profile saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save company');
    }
  };

  const saveJob = async (e) => {
    e.preventDefault();
    try {
      if (editingJobId) {
        await api.put(`/jobs/${editingJobId}`, jobForm);
        toast.success('Job updated');
      } else {
        await api.post('/jobs', jobForm);
        toast.success('Job published');
      }
      setJobForm(emptyJob);
      setEditingJobId(null);
      setTab('jobs');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    }
  };

  const startEditJob = (job) => {
    setEditingJobId(job._id);
    setJobForm({
      title: job.title,
      description: job.description,
      type: job.type,
      workMode: job.workMode,
      location: job.location,
      compensation: job.compensation,
      experienceLevel: job.experienceLevel || '',
      eligibility: job.eligibility || '',
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : '',
      deadline: job.deadline ? job.deadline.slice(0, 10) : '',
    });
    setTab('post');
  };

  const toggleJobStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      await api.put(`/jobs/${job._id}`, { status: nextStatus });
      toast.success(`Job marked as ${nextStatus}`);
      loadData();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm('Delete this job and all its applications?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      toast.success('Job deleted');
      if (selectedJob?._id === jobId) {
        setSelectedJob(null);
        setApplicants([]);
      }
      loadData();
    } catch {
      toast.error('Failed to delete job');
    }
  };

  const openApplicants = async (job) => {
    try {
      const res = await api.get(`/applications/job/${job._id}`);
      setSelectedJob(res.data.job);
      setApplicants(res.data.applicants);
    } catch {
      toast.error('Could not load applicants');
    }
  };

  const updateApplicantStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setApplicants((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status } : a))
      );
      toast.success(`Marked as ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const formatResume = (url) => {
    if (!url) return '';
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  if (loading) return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruiter Dashboard</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Manage your company profile, job listings, and candidate applications.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingJobId(null);
            setJobForm(emptyJob);
            setTab('post');
          }}
          className="self-start bg-emerald-700 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-800"
        >
          + Post New Job
        </button>
      </div>

      {!hasCompany && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 rounded-md">
          Set up your <strong>Company Profile</strong> first before posting a job.
        </div>
      )}

      <div className="mt-6 flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('jobs')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
            tab === 'jobs'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500'
          }`}
        >
          My Listings ({jobs.length})
        </button>
        <button
          onClick={() => setTab('post')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
            tab === 'post'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500'
          }`}
        >
          {editingJobId ? 'Edit Job' : 'Post a Job'}
        </button>
        <button
          onClick={() => setTab('company')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
            tab === 'company'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500'
          }`}
        >
          Company Profile
        </button>
      </div>

      
      {tab === 'jobs' && (
        <div className="mt-6 space-y-6">
          {jobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
              No jobs posted yet. Click &ldquo;Post New Job&rdquo; to create one.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Applicants</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{job.title}</td>
                      <td className="px-4 py-3 text-slate-600">{job.type}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => openApplicants(job)}
                          className="text-emerald-700 font-medium hover:underline"
                        >
                          View ({job.applicantCount || 0})
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="px-4 py-3 text-right space-x-3 text-xs">
                        <button
                          onClick={() => startEditJob(job)}
                          className="text-slate-600 hover:text-slate-900"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => toggleJobStatus(job)}
                          className="text-slate-600 hover:text-slate-900"
                        >
                          {job.status === 'open' ? 'Close' : 'Reopen'}
                        </button>
                        <button
                          onClick={() => deleteJob(job._id)}
                          className="text-red-600 hover:underline"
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

          {selectedJob && (
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-900">
                  Applicants for &ldquo;{selectedJob.title}&rdquo; ({applicants.length})
                </h2>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Close
                </button>
              </div>

              {applicants.length === 0 ? (
                <p className="text-sm text-slate-500">No applications received yet.</p>
              ) : (
                <div className="space-y-4">
                  {applicants.map((app) => (
                    <div
                      key={app._id}
                      className="border border-slate-200 rounded-md p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
                    >
                      <div className="space-y-1 text-sm">
                        <p className="font-semibold text-slate-900">
                          {app.candidateId?.name}{' '}
                          <span className="font-normal text-xs text-slate-500">
                            ({app.candidateId?.email})
                          </span>
                        </p>
                        {app.candidateProfile?.education && (
                          <p className="text-xs text-slate-600">{app.candidateProfile.education}</p>
                        )}
                        {app.coverLetter && (
                          <p className="text-slate-700 mt-2">{app.coverLetter}</p>
                        )}
                        {app.candidateProfile?.skills?.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {app.candidateProfile.skills.map((s) => (
                              <span
                                key={s}
                                className="text-xs px-2 py-0.5 bg-slate-100 rounded text-slate-700"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-4 pt-1 text-xs">
                          {app.resumeSnapshot && (
                            <a
                              href={formatResume(app.resumeSnapshot)}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-700 font-medium hover:underline"
                            >
                              Resume PDF →
                            </a>
                          )}
                          {app.candidateProfile?.githubUrl && (
                            <a
                              href={app.candidateProfile.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-600 hover:underline"
                            >
                              GitHub
                            </a>
                          )}
                          {app.candidateProfile?.linkedinUrl && (
                            <a
                              href={app.candidateProfile.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-600 hover:underline"
                            >
                              LinkedIn
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={app.status}
                          onChange={(e) => updateApplicantStatus(app._id, e.target.value)}
                          className="border border-slate-300 rounded-md px-2.5 py-1.5 text-xs bg-white"
                        >
                          <option value="Applied">Applied</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Interview">Interview</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      
      {tab === 'post' && (
        <form
          onSubmit={saveJob}
          className="mt-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4 max-w-3xl"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Job Title *</label>
            <input
              type="text"
              required
              value={jobForm.title}
              onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
              placeholder="e.g. Backend Developer Intern"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select
                value={jobForm.type}
                onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
              >
                <option value="Internship">Internship</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Work Mode</label>
              <select
                value={jobForm.workMode}
                onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Deadline *</label>
              <input
                type="date"
                required
                value={jobForm.deadline}
                onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location *</label>
              <input
                type="text"
                required
                value={jobForm.location}
                onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                placeholder="e.g. Gurgaon / Remote"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Stipend / Salary *
              </label>
              <input
                type="text"
                required
                value={jobForm.compensation}
                onChange={(e) => setJobForm({ ...jobForm, compensation: e.target.value })}
                placeholder="e.g. ₹15,000 / month"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={jobForm.skills}
              onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })}
              placeholder="Node.js, Express, MongoDB"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Eligibility</label>
            <input
              type="text"
              value={jobForm.eligibility}
              onChange={(e) => setJobForm({ ...jobForm, eligibility: e.target.value })}
              placeholder="e.g. 2nd/3rd year B.Tech students"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Role Description *
            </label>
            <textarea
              rows={5}
              required
              value={jobForm.description}
              onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="bg-emerald-700 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-emerald-800"
            >
              {editingJobId ? 'Update Job' : 'Publish Job'}
            </button>
            {editingJobId && (
              <button
                type="button"
                onClick={() => {
                  setEditingJobId(null);
                  setJobForm(emptyJob);
                  setTab('jobs');
                }}
                className="border border-slate-300 px-4 py-2.5 rounded-md text-sm text-slate-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      
      {tab === 'company' && (
        <form
          onSubmit={saveCompany}
          className="mt-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4 max-w-2xl"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label>
            <input
              type="text"
              required
              value={company.name}
              onChange={(e) => setCompany({ ...company, name: e.target.value })}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
              <input
                type="text"
                value={company.industry}
                onChange={(e) => setCompany({ ...company, industry: e.target.value })}
                placeholder="e.g. FinTech, SaaS"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={company.location}
                onChange={(e) => setCompany({ ...company, location: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
            <input
              type="url"
              value={company.website}
              onChange={(e) => setCompany({ ...company, website: e.target.value })}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">About Company</label>
            <textarea
              rows={4}
              value={company.description}
              onChange={(e) => setCompany({ ...company, description: e.target.value })}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-slate-900 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-slate-800"
          >
            Save Company Profile
          </button>
        </form>
      )}
    </div>
  );
}