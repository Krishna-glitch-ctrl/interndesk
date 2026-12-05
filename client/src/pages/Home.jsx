import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../services/api';
import JobCard from '../components/JobCard';

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [recentJobs, setRecentJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/jobs')
      .then((res) => setRecentJobs(res.data.slice(0, 4)))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?keyword=${encodeURIComponent(keyword.trim())}`);
  };

  return (
    <div>
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Student Job & Internship Board
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2 max-w-2xl">
            Find internships and entry-level roles without the noise.
          </h1>
          <p className="text-slate-600 mt-3 max-w-xl text-sm sm:text-base">
            Direct listings from verified startups and engineering teams. Track every application
            from submission to interview in one place.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search by role (e.g. Node.js, React, Python)"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
              />
            </div>
            <button
              type="submit"
              className="bg-emerald-700 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-emerald-800"
            >
              Search Jobs
            </button>
          </form>

          <div className="mt-6 flex gap-6 text-xs text-slate-500">
            <span>Verified recruiters</span>
            <span>PDF resume upload</span>
            <span>Real-time status updates</span>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Latest Openings</h2>
          <Link to="/jobs" className="text-sm text-emerald-700 font-medium hover:underline">
            View all →
          </Link>
        </div>

        {recentJobs.length === 0 ? (
          <p className="text-sm text-slate-500">No active listings yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}