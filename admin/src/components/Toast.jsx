import { useEffect } from 'react';
import { AlertCircle, CheckCircle, X } from './Icons';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => onClose?.(), 4000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const isError = type === 'error';
  const Icon = isError ? AlertCircle : CheckCircle;

  return (
    <div className="fixed bottom-5 right-5 z-[70] w-[calc(100%-2.5rem)] max-w-sm">
      <div
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur ${
          isError
            ? 'border-rose-500/25 bg-rose-950/80 text-rose-200'
            : 'border-emerald-500/25 bg-emerald-950/80 text-emerald-200'
        }`}
      >
        <Icon size={16} className="mt-0.5 shrink-0" />
        <p className="flex-1 text-xs leading-relaxed">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 text-current/60 transition hover:text-current"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
