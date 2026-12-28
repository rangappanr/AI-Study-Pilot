import { Navigation } from 'lucide-react';

export default function Logo({ dark = false, size = 'md' }: { dark?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const icon = size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const text = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';
  return (
    <div className="flex items-center gap-2.5">
      <div className={`${icon} rounded-xl bg-gradient-to-br from-ice-500 to-ice-700 flex items-center justify-center shadow-md shadow-ice-600/25`}>
        <Navigation className="h-1/2 w-1/2 text-white" strokeWidth={2.4} fill="currentColor" />
      </div>
      <div className="leading-tight">
        <span className={`${text} font-display font-bold ${dark ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
          StudyPilot <span className="text-gradient">AI</span>
        </span>
        {size === 'lg' && (
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Plan Smarter. Study Better. Achieve More.</p>
        )}
      </div>
    </div>
  );
}
