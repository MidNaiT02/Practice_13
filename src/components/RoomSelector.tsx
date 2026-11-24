import type { Room } from '../types';
import { Users, Lock, MapPin, CheckCircle2, SearchX } from 'lucide-react';

export function NoRoomsMatch() {
  return (
    <div
      role="status"
      className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center"
    >
      <SearchX className="w-8 h-8 mx-auto mb-2 text-gray-400" />
      <h3 className="font-display font-bold text-sm text-gray-800">No rooms match your filters</h3>
      <p className="text-xs text-gray-500 mt-1">
        Lower the attendee count or remove an equipment requirement to see rooms.
      </p>
    </div>
  );
}

interface RoomSelectorProps {
  rooms: Room[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function RoomSelector({ rooms, selectedId, onSelect }: RoomSelectorProps) {
  if (rooms.length === 0) return <NoRoomsMatch />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {rooms.map((room) => {
        const isSelected = room.id === selectedId;
        return (
          <button
            key={room.id}
            onClick={() => onSelect(room.id)}
            className={`text-left rounded-2xl border-2 p-4 transition-all duration-200 ${
              isSelected
                ? 'border-brand-500 bg-brand-50 shadow-md shadow-brand-100'
                : 'border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50/40'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-gray-900 text-[15px] leading-snug">
                  {room.name}
                </h3>
                <p className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{room.building}</span>
                </p>
              </div>
              {isSelected && (
                <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-2 mt-3">
              <span className="flex items-center gap-1 text-xs font-medium text-gray-600">
                <Users className="w-3.5 h-3.5" />
                {room.capacity} seats
              </span>
              {room.blocked ? (
                <span className="flex items-center gap-1 text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                  <Lock className="w-3 h-3" />
                  Blocked
                </span>
              ) : (
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Open
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
