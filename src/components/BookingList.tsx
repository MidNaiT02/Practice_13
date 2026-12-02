import type { Room } from '../types';
import { Inbox } from 'lucide-react';
import { formatTimeRange, formatDuration } from '../lib/time';

interface BookingListProps {
  room: Room;
}

export function BookingList({ room }: BookingListProps) {
  if (room.bookings.length === 0) {
    return (
      <div className="text-center py-6 text-gray-400">
        <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No existing bookings</p>
      </div>
    );
  }

  const sorted = [...room.bookings].sort((a, b) => a.start - b.start);

  return (
    <div className="space-y-2">
      {sorted.map((b) => (
        <div
          key={b.id}
          className="flex items-center gap-3 rounded-xl bg-gray-50 border border-gray-100 px-3 py-2.5 transition-colors hover:bg-gray-100/70"
        >
          <div className="w-1 h-8 rounded-full bg-brand-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-800 truncate">{b.title}</p>
            <p className="text-xs text-gray-500">{formatTimeRange(b.start, b.end)}</p>
          </div>
          <span className="text-xs font-medium text-gray-400 shrink-0">
            {formatDuration(b.end - b.start)}
          </span>
        </div>
      ))}
    </div>
  );
}
