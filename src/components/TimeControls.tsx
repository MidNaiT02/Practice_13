import { Clock } from 'lucide-react';
import { MAX_BOOKING_MINUTES } from '@/lib/bookingRules';
import { formatDuration, minutesToTime, timeToMinutes, getCurrentMinutes } from '@/lib/time';

interface TimeControlsProps {
  startTime: string;
  endTime: string;
  currentTime: number;
  duration: number;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onCurrentTimeChange: (minutes: number) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-shadow';

export function TimeControls({
  startTime,
  endTime,
  currentTime,
  duration,
  onStartChange,
  onEndChange,
  onCurrentTimeChange,
}: TimeControlsProps) {
  const exceedsLimit = duration > MAX_BOOKING_MINUTES;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 mb-1.5">
            <Clock className="w-3.5 h-3.5" />
            Current Time
          </label>
          <div className="flex gap-2">
            <input
              type="time"
              value={minutesToTime(currentTime)}
              onChange={(e) => {
                const m = timeToMinutes(e.target.value);
                if (m >= 0) onCurrentTimeChange(m);
              }}
              className={`flex-1 ${INPUT_CLASS}`}
            />
            <button
              onClick={() => onCurrentTimeChange(getCurrentMinutes())}
              className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Now
            </button>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Adjust to simulate time of day</p>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Start Time</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => onStartChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1.5 block">End Time</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => onEndChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 border border-gray-100">
        <span className="text-sm text-gray-500">Requested duration</span>
        <span
          className={`text-sm font-bold ${
            exceedsLimit ? 'text-rose-600' : duration > 0 ? 'text-gray-800' : 'text-gray-400'
          }`}
        >
          {formatDuration(duration)}
          {exceedsLimit && ` · exceeds ${MAX_BOOKING_MINUTES} min limit`}
        </span>
      </div>
    </>
  );
}
