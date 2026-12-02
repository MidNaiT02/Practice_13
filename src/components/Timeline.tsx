import type { Room } from '../types';
import { DAY_MINUTES, minutesToTime } from '../lib/time';

interface TimelineProps {
  room: Room;
  candidateStart: number;
  candidateEnd: number;
  currentTime: number;
  isAvailable: boolean;
}

const HOUR_MARKS = [0, 3, 6, 9, 12, 15, 18, 21, 24];

export function Timeline({
  room,
  candidateStart,
  candidateEnd,
  currentTime,
  isAvailable,
}: TimelineProps) {
  const toPercent = (min: number) => (min / DAY_MINUTES) * 100;
  const showCandidate =
    candidateStart >= 0 && candidateEnd >= 0 && candidateStart < candidateEnd && candidateEnd <= DAY_MINUTES;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h4 className="font-display font-bold text-sm text-gray-700">Today's Schedule</h4>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-brand-400"></span>
            Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className={`w-3 h-3 rounded border-2 border-dashed ${
                isAvailable ? 'border-emerald-500 bg-emerald-200' : 'border-rose-500 bg-rose-200'
              }`}
            ></span>
            Your slot
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-500"></span>
            Now
          </span>
        </div>
      </div>

      <div className="relative h-16 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden">
        {/* Hour grid lines */}
        {HOUR_MARKS.map((h) => (
          <div
            key={h}
            className="absolute top-0 bottom-0 w-px bg-gray-200"
            style={{ left: `${toPercent(h * 60)}%` }}
          />
        ))}

        {/* Existing bookings */}
        {room.bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-1 bottom-1 rounded-md bg-brand-400/90 border border-brand-500/40 flex items-center justify-center overflow-hidden cursor-default"
            style={{
              left: `${toPercent(b.start)}%`,
              width: `${toPercent(b.end - b.start)}%`,
            }}
            title={`${b.title} (${minutesToTime(b.start)}–${minutesToTime(b.end)})`}
          >
            <span className="text-[10px] font-semibold text-white truncate px-1">
              {b.title}
            </span>
          </div>
        ))}

        {/* Candidate interval */}
        {showCandidate && (
          <div
            className={`absolute top-0 bottom-0 rounded-md border-2 border-dashed transition-colors duration-300 ${
              isAvailable
                ? 'border-emerald-500 bg-emerald-400/15'
                : 'border-rose-500 bg-rose-400/15'
            }`}
            style={{
              left: `${toPercent(candidateStart)}%`,
              width: `${toPercent(candidateEnd - candidateStart)}%`,
            }}
          />
        )}

        {/* Current time marker */}
        {currentTime >= 0 && currentTime <= DAY_MINUTES && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10"
            style={{ left: `${toPercent(currentTime)}%` }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
          </div>
        )}
      </div>

      {/* Hour labels */}
      <div className="relative h-5 mt-1.5">
        {HOUR_MARKS.map((h) => (
          <span
            key={h}
            className="absolute text-[10px] text-gray-400 font-medium -translate-x-1/2"
            style={{ left: `${toPercent(h * 60)}%` }}
          >
            {String(h).padStart(2, '0')}:00
          </span>
        ))}
      </div>
    </div>
  );
}
