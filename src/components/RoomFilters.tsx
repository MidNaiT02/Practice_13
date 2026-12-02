import { Users, SlidersHorizontal, X } from 'lucide-react';
import {
  DEFAULT_FILTERS,
  hasActiveFilters,
  normalizeAttendees,
  type RoomFilters as RoomFilterValues,
} from '@/lib/roomFilters';

interface RoomFiltersProps {
  filters: RoomFilterValues;
  equipmentOptions: string[];
  onChange: (filters: RoomFilterValues) => void;
}

export function RoomFilters({ filters, equipmentOptions, onChange }: RoomFiltersProps) {
  const toggleEquipment = (item: string) => {
    const next = filters.equipment.includes(item)
      ? filters.equipment.filter((e) => e !== item)
      : [...filters.equipment, item];
    onChange({ ...filters, equipment: next });
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wide">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filter rooms
        </h3>
        {hasActiveFilters(filters) && (
          <button
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
          >
            <X className="w-3 h-3" />
            Clear filters
          </button>
        )}
      </div>

      <div>
        <label
          htmlFor="attendees"
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 mb-1.5"
        >
          <Users className="w-3.5 h-3.5" />
          Number of attendees
        </label>
        <input
          id="attendees"
          type="number"
          min={1}
          inputMode="numeric"
          value={filters.attendees}
          onChange={(e) =>
            onChange({ ...filters, attendees: normalizeAttendees(Number(e.target.value)) })
          }
          className="w-full sm:w-40 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-shadow"
        />
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-600 mb-1.5">Required equipment</p>
        <div className="flex flex-wrap gap-2">
          {equipmentOptions.map((item) => {
            const pressed = filters.equipment.includes(item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={pressed}
                onClick={() => toggleEquipment(item)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  pressed
                    ? 'border-brand-500 bg-brand-600 text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-brand-300 hover:bg-brand-50'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
