import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import JobCard from '../components/JobCard';

export default function Jobs() {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [type, setType] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [location, setLocation] = useState('');
  const [skill, setSkill] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (keyword.trim()) params.keyword = keyword.trim();
      if (type !== 'All') params.type = type;
      if (workMode !== 'All') params.workMode = workMode;
      if (location.trim()) params.location = location.trim();
      if (skill.trim()) params.skill = skill.trim();

      const res = await api.get('/jobs', { params });
      setJobs(res.data);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [type, workMode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const resetFilters = () => {
    setKeyword('');
    setType('All');
    setWorkMode('All');
    setLocation('');
    setSkill('');
    api.get('/jobs').then((res) => setJobs(res.data));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Jobs & Internships</h1>
      <p className="text-sm text-slate-600 mt-1">Filter by role, work mode, location, or skill.</p>

      <form
        onSubmit={handleSubmit}
        className="mt-5 bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
      >
        <input
          type="text"
          placeholder="Keyword / title"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm lg:col-span-2"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="All">All Types</option>
          <option value="Internship">Internship</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
        </select>
        <select
          value={workMode}
          onChange={(e) => setWorkMode(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="All">All Modes</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>
        <input
          type="text"
          placeholder="City / location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-slate-900 text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-800"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="border border-slate-300 rounded-md px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </form>

      <div className="mt-6">
        {loading ? (
          <p className="text-sm text-slate-500">Loading listings...</p>
        ) : jobs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
            No matching jobs found. Try clearing your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}