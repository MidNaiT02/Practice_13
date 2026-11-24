import type { Room } from './types';

export const rooms: Room[] = [
  {
    id: 'thompson-a',
    name: 'Thompson Study Room A',
    building: 'Thompson Library · Floor 2',
    capacity: 8,
    equipment: ['Whiteboard', 'Display Screen'],
    blocked: false,
    bookings: [
      { id: 'b1', title: 'Morning Study Group', start: 480, end: 540 },
      { id: 'b2', title: 'Faculty Meeting', start: 600, end: 660 },
      { id: 'b3', title: 'Project Review', start: 780, end: 870 },
      { id: 'b4', title: 'Evening Tutorial', start: 960, end: 1020 },
    ],
  },
  {
    id: 'eng-201',
    name: 'Engineering Lab 201',
    building: 'Engineering Block · Floor 2',
    capacity: 30,
    equipment: ['Projector', 'Whiteboard', 'Lab Benches'],
    blocked: false,
    bookings: [
      { id: 'b5', title: 'Lab Session 201', start: 540, end: 630 },
      { id: 'b6', title: 'Robotics Workshop', start: 840, end: 960 },
    ],
  },
  {
    id: 'hum-12',
    name: 'Humanities Seminar Room 12',
    building: 'Humanities Wing · Floor 1',
    capacity: 15,
    equipment: ['Projector', 'Whiteboard'],
    blocked: true,
    bookings: [],
  },
  {
    id: 'sci-340',
    name: 'Science Conference S-340',
    building: 'Science Tower · Floor 3',
    capacity: 20,
    equipment: ['Projector', 'Video Conferencing', 'Microphone'],
    blocked: false,
    bookings: [
      { id: 'b7', title: 'Lunch Seminar', start: 720, end: 780 },
      { id: 'b8', title: 'Evening Lecture', start: 1080, end: 1140 },
    ],
  },
];
