import { Link } from 'react-router-dom';
import { MapPin, Clock, Banknote, Building2 } from 'lucide-react';

export default function JobCard({ job }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 hover:border-slate-300 transition">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
        <div>
          <Link
            to={`/jobs/${job._id}`}
            className="text-base font-semibold text-slate-900 hover:text-emerald-700"
          >
            {job.title}
          </Link>
          <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-0.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            {job.companyId?.name || 'Company'}
          </p>
        </div>

        <span className="self-start text-xs font-medium px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
          {job.type}
        </span>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-600 mt-4">
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          {job.location} ({job.workMode})
        </span>
        <span className="flex items-center gap-1">
          <Banknote className="w-3.5 h-3.5 text-slate-400" />
          {job.compensation}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          Apply by {new Date(job.deadline).toLocaleDateString()}
        </span>
      </div>

      {job.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-4">
          {job.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
        <Link
          to={`/jobs/${job._id}`}
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          View details →
        </Link>
      </div>
    </div>
  );
}