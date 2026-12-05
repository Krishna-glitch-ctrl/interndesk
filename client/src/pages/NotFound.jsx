import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-bold text-slate-900">404</h1>
      <p className="text-sm text-slate-600 mt-2">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="inline-block mt-5 bg-slate-900 text-white px-4 py-2 rounded-md text-sm font-medium"
      >
        Go Home
      </Link>
    </div>
  );
}