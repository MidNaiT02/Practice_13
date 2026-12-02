import { useRef, useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import type { CheckResult, Room } from '../types';
import {
  explainAvailability,
  fallbackExplanation,
  resolveReasonCode,
} from '../lib/mockLlmAdapter';

interface ExplanationPanelProps {
  result: CheckResult;
  room: Room;
  start: number;
  end: number;
}

export function ExplanationPanel({ result, room, start, end }: ExplanationPanelProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const latestRequestIdRef = useRef(0);

  async function handleExplain() {
    setLoading(true);
    setUsedFallback(false);
    const id = ++latestRequestIdRef.current;

    const req = {
      roomLabel: `${room.name} (${room.building})`.slice(0, 80),
      start,
      end,
      isAvailable: result.available,
      reasonCode: resolveReasonCode(result),
    };

    try {
      const { explanation } = await explainAvailability(req);
      if (id === latestRequestIdRef.current) {
        setExplanation(explanation);
        setUsedFallback(false);
      }
    } catch {
      if (id === latestRequestIdRef.current) {
        setExplanation(fallbackExplanation(req));
        setUsedFallback(true);
      }
    } finally {
      if (id === latestRequestIdRef.current) {
        setLoading(false);
      }
    }
  }

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="font-display font-bold text-base text-gray-900">
          Why this result?
        </h2>
        <button
          type="button"
          onClick={handleExplain}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Explaining…
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Explain availability
            </>
          )}
        </button>
      </div>

      {explanation && !loading && (
        <div
          className="rounded-xl border border-sky-200 bg-sky-50 p-4 animate-slide-up"
          role="note"
          aria-label="AI-generated explanation"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 mb-1">
            AI-generated explanation
          </p>
          <p className="text-sm text-sky-900 leading-relaxed">{explanation}</p>
          {usedFallback && (
            <p className="mt-2 text-xs text-sky-600">
              Generated from the deterministic result — the explanation service was unavailable.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
