// Shared loading / error / empty message, so every page handles these states the same way.
export default function StateMessage({ children, tone = 'neutral' }) {
  const toneClass = tone === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-slate-200 bg-white text-slate-600';
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg border p-4 text-sm ${toneClass}`}>
      {children}
    </div>
  );
}
