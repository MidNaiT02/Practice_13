import type { CheckResult } from '../types';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface ResultPanelProps {
  result: CheckResult;
}

export function ResultPanel({ result }: ResultPanelProps) {
  if (result.available) {
    return (
      <div className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-50/50 p-5 sm:p-6 animate-slide-up">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-200">
            <CheckCircle2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-xl text-emerald-900">Available</h3>
            <p className="text-sm text-emerald-700">This time slot is open for booking.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-rose-50 to-rose-50/50 p-5 sm:p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center shrink-0 shadow-lg shadow-rose-200">
          <XCircle className="w-7 h-7 text-white" />
        </div>
        <div>
          <h3 className="font-display font-extrabold text-xl text-rose-900">Unavailable</h3>
          <p className="text-sm text-rose-700">This time slot cannot be booked.</p>
        </div>
      </div>
      <ul className="space-y-2">
        {result.reasons.map((reason, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-rose-800 min-w-0">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
            <span className="break-words leading-relaxed">{reason}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
