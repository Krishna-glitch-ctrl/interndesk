import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Banknote, Clock, Building2, Flag } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then((res) => setJob(res.data))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/applications', {
        jobId: job._id,
        coverLetter,
        resumeUrl: resumeUrl.trim() || undefined,
      });
      toast.success('Application submitted');
      setCoverLetter('');
      setResumeUrl('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not apply');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async () => {
    try {
      await api.post(`/jobs/${job._id}/report`);
      toast.success('Listing reported to admin');
    } catch {
      toast.error('Please log in to report a listing');
    }
  };

  if (loading) return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;
  if (!job) return <div className="p-10 text-center text-sm text-slate-500">Job not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/jobs" className="text-sm text-slate-600 hover:text-slate-900">
        ← Back to listings
      </Link>

      <div className="mt-4 bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
            <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-1">
              <Building2 className="w-4 h-4 text-slate-400" />
              {job.companyId?.name}
              {job.companyId?.industry && ` • ${job.companyId.industry}`}
            </p>
          </div>
          <span className="self-start text-xs font-medium px-3 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
            {job.type}
          </span>
        </div>

        <div className="flex flex-wrap gap-5 text-sm text-slate-600 mt-5 pb-5 border-b border-slate-100">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-slate-400" />
            {job.location} ({job.workMode})
          </span>
          <span className="flex items-center gap-1.5">
            <Banknote className="w-4 h-4 text-slate-400" />
            {job.compensation}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            Deadline: {new Date(job.deadline).toLocaleDateString()}
          </span>
        </div>

        <div className="mt-5 space-y-5 text-sm text-slate-700 leading-relaxed">
          <div>
            <h2 className="font-semibold text-slate-900 mb-1">Role Description</h2>
            <p className="whitespace-pre-line">{job.description}</p>
          </div>

          {job.eligibility && (
            <div>
              <h2 className="font-semibold text-slate-900 mb-1">Eligibility</h2>
              <p>{job.eligibility}</p>
            </div>
          )}

          {job.skills?.length > 0 && (
            <div>
              <h2 className="font-semibold text-slate-900 mb-2">Skills Required</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span key={skill} className="text-xs px-2.5 py-1 rounded bg-slate-100 text-slate-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.companyId?.description && (
            <div className="pt-4 border-t border-slate-100">
              <h2 className="font-semibold text-slate-900 mb-1">About {job.companyId.name}</h2>
              <p className="text-slate-600">{job.companyId.description}</p>
              {job.companyId.website && (
                <a
                  href={job.companyId.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-1 text-emerald-700 hover:underline text-xs"
                >
                  {job.companyId.website}
                </a>
              )}
            </div>
          )}
        </div>

        {user && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleReport}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600"
            >
              <Flag className="w-3.5 h-3.5" /> Report listing
            </button>
          </div>
        )}
      </div>

      
      <div className="mt-6 bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-slate-900">Apply for this role</h2>

        {!user ? (
          <p className="text-sm text-slate-600 mt-2">
            Please{' '}
            <Link to="/login" className="text-emerald-700 font-medium hover:underline">
              log in
            </Link>{' '}
            as a candidate to submit your application.
          </p>
        ) : user.role !== 'candidate' ? (
          <p className="text-sm text-slate-500 mt-2">
            Only candidate accounts can apply to listings.
          </p>
        ) : job.status !== 'open' ? (
          <p className="text-sm text-slate-500 mt-2">Applications are closed for this role.</p>
        ) : (
          <form onSubmit={handleApply} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cover Note
              </label>
              <textarea
                rows={4}
                required
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Briefly explain your relevant projects, skills, and availability..."
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Resume Link (optional — defaults to the PDF saved in your profile)
              </label>
              <input
                type="url"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-emerald-700 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}