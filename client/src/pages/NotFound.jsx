import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from '../components/Icons';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080f] px-6 text-center text-zinc-100">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300">
        <BookOpen size={28} />
      </div>
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-600">
        404 · Page not found
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">This page took a different path.</h1>
      <p className="mt-2 max-w-sm text-sm text-zinc-500">
        The page you are looking for does not exist. Let’s get you back to learning.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
      >
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
    </div>
  );
}
