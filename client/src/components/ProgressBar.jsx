export default function ProgressBar({ percent = 0, className = '', barClassName = 'bg-indigo-400' }) {
  const safe = Math.max(0, Math.min(100, percent));
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07] ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${barClassName}`}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}
