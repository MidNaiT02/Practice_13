import { useState, useMemo } from 'react';
import { CalendarClock, ArrowRight } from 'lucide-react';
import { rooms } from './data';
import { timeToMinutes } from './lib/time';
import { useCurrentTime } from './lib/useCurrentTime';
import { checkAvailabilityFromRoom } from './lib/availability';
import {
  DEFAULT_FILTERS,
  filterRooms,
  getAllEquipment,
  resolveSelectedRoom,
  type RoomFilters as RoomFilterValues,
} from './lib/roomFilters';
import { RoomFilters } from './components/RoomFilters';
import { RoomSelector } from './components/RoomSelector';
import { TimeControls } from './components/TimeControls';
import { Timeline } from './components/Timeline';
import { ResultPanel } from './components/ResultPanel';
import { ExplanationPanel } from './components/ExplanationPanel';
import { BookingList } from './components/BookingList';

const EQUIPMENT_OPTIONS = getAllEquipment(rooms);

function App() {
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0].id);
  const [filters, setFilters] = useState<RoomFilterValues>(DEFAULT_FILTERS);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [currentTime, setCurrentTime] = useCurrentTime();

  const matchingRooms = useMemo(() => filterRooms(rooms, filters), [filters]);
  const selectedRoom = resolveSelectedRoom(matchingRooms, selectedRoomId);
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);

  const result = useMemo(
    () =>
      selectedRoom
        ? checkAvailabilityFromRoom(selectedRoom, startMin, endMin, currentTime)
        : null,
    [selectedRoom, startMin, endMin, currentTime]
  );

  const duration = startMin >= 0 && endMin >= 0 ? endMin - startMin : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white antialiased">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-200">
              <CalendarClock className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg sm:text-xl text-gray-900">
                Smart Campus Room Booking
              </h1>
              <p className="text-xs sm:text-sm text-gray-500">
                Check room availability before you book
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left column */}
          <div className="lg:col-span-3 space-y-6">
            {/* Room Selection */}
            <section className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h2 className="font-display font-bold text-base text-gray-900 mb-4">
                1. Select a Room
              </h2>
              <div className="space-y-4">
                <RoomFilters
                  filters={filters}
                  equipmentOptions={EQUIPMENT_OPTIONS}
                  onChange={setFilters}
                />
                <RoomSelector
                  rooms={matchingRooms}
                  selectedId={selectedRoom?.id ?? null}
                  onSelect={setSelectedRoomId}
                />
              </div>
            </section>

            {/* Time Controls */}
            <section className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h2 className="font-display font-bold text-base text-gray-900 mb-4">
                2. Choose a Time Slot
              </h2>
              <TimeControls
                startTime={startTime}
                endTime={endTime}
                currentTime={currentTime}
                duration={duration}
                onStartChange={setStartTime}
                onEndChange={setEndTime}
                onCurrentTimeChange={setCurrentTime}
              />
            </section>

            {/* Timeline */}
            {selectedRoom && result && (
              <section className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                <Timeline
                  room={selectedRoom}
                  candidateStart={startMin}
                  candidateEnd={endMin}
                  currentTime={currentTime}
                  isAvailable={result.available}
                />
              </section>
            )}
          </div>

          {/* Right column */}
          {selectedRoom && result && (
            <div className="lg:col-span-2 space-y-6">
              {/* Result */}
              <div>
                <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  <span>Availability Check</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <ResultPanel result={result} />
              </div>

              <ExplanationPanel
                result={result}
                room={selectedRoom}
                start={startMin}
                end={endMin}
              />

              {/* Existing Bookings */}
              <section className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                <h2 className="font-display font-bold text-base text-gray-900 mb-1">
                  Existing Bookings
                </h2>
                <p className="text-xs text-gray-400 mb-4">{selectedRoom.name}</p>
                <BookingList room={selectedRoom} />
              </section>
            </div>
          )}
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-400 mt-8 max-w-md mx-auto">
          Prototype only — availability is checked against sample data. No booking is saved
          or confirmed.
        </p>
      </main>
    </div>
  );
}

export default App;
