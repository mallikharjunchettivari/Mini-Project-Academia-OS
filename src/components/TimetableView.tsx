import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Clock,
  MapPin,
  User,
  Trash2,
  X,
  BookOpen,
  Filter
} from 'lucide-react';
import { TimetableSlot, Course, UserRole } from '../types';

interface TimetableViewProps {
  timetable: TimetableSlot[];
  courses: Course[];
  userRole: UserRole;
  onAddTimetableSlot: (slot: Partial<TimetableSlot>) => void;
  onDeleteTimetableSlot: (id: string) => void;
}

export const TimetableView: React.FC<TimetableViewProps> = ({
  timetable,
  courses,
  userRole,
  onAddTimetableSlot,
  onDeleteTimetableSlot
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Slot Form
  const [slotForm, setSlotForm] = useState({
    courseId: courses[0]?.id || 'c1',
    day: 'Monday' as TimetableSlot['day'],
    startTime: '09:00',
    endTime: '10:30',
    room: 'Lab 101',
    subject: '',
    instructor: 'Dr. Grace Hopper'
  });

  const days: TimetableSlot['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const filteredTimetable = timetable.filter(t =>
    selectedCourseId === 'ALL' || t.courseId === selectedCourseId
  );

  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotForm.subject) return;
    onAddTimetableSlot(slotForm);
    setIsAddModalOpen(false);
    setSlotForm({
      courseId: courses[0]?.id || 'c1',
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      room: 'Lab 101',
      subject: '',
      instructor: 'Dr. Grace Hopper'
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-600" />
            Class Timetable & Weekly Schedules
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Room allocations, faculty lecture slots, and lab schedules across all weekdays
          </p>
        </div>

        {userRole !== 'Student' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Class Slot</span>
          </button>
        )}
      </div>

      {/* Course Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>Filter Program:</span>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1 text-xs font-bold text-slate-800 focus:outline-none"
          >
            <option value="ALL">All Programs & Courses</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Weekly Grid (Mon - Fri) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {days.map(day => {
          const daySlots = filteredTimetable.filter(t => t.day === day);

          return (
            <div key={day} className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex flex-col min-h-[420px]">
              {/* Day Title */}
              <div className="border-b border-slate-100 pb-2.5 mb-3 flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">{day}</h3>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-500">
                  {daySlots.length} Classes
                </span>
              </div>

              {/* Day Slots */}
              <div className="space-y-3 flex-1">
                {daySlots.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center p-4 text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    No classes scheduled for {day}
                  </div>
                ) : (
                  daySlots.map(slot => {
                    const course = courses.find(c => c.id === slot.courseId);

                    return (
                      <div
                        key={slot.id}
                        className="p-3 bg-slate-50 hover:bg-indigo-50/40 rounded-xl border border-slate-200 transition-all text-xs space-y-2 relative group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded font-mono font-bold text-[10px]">
                            {course ? course.code : 'GEN'}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {slot.startTime} - {slot.endTime}
                          </span>
                        </div>

                        <div className="font-bold text-slate-900 leading-snug">{slot.subject}</div>

                        <div className="space-y-1 text-[11px] text-slate-600 pt-1 border-t border-slate-200/50">
                          <div className="flex items-center gap-1.5 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                            <span>{slot.room}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span className="truncate">{slot.instructor}</span>
                          </div>
                        </div>

                        {userRole !== 'Student' && (
                          <button
                            onClick={() => onDeleteTimetableSlot(slot.id)}
                            className="absolute top-2 right-2 text-slate-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                            title="Remove Slot"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Slot Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Schedule Lecture Slot</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Course Program</label>
                <select
                  value={slotForm.courseId}
                  onChange={(e) => setSlotForm({ ...slotForm, courseId: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Weekday</label>
                  <select
                    value={slotForm.day}
                    onChange={(e) => setSlotForm({ ...slotForm, day: e.target.value as any })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {days.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Classroom / Lab</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lab 102"
                    value={slotForm.room}
                    onChange={(e) => setSlotForm({ ...slotForm, room: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    placeholder="09:00"
                    value={slotForm.startTime}
                    onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="text"
                    placeholder="10:30"
                    value={slotForm.endTime}
                    onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject Topic *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Advanced Operating Systems"
                  value={slotForm.subject}
                  onChange={(e) => setSlotForm({ ...slotForm, subject: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Instructor</label>
                <input
                  type="text"
                  value={slotForm.instructor}
                  onChange={(e) => setSlotForm({ ...slotForm, instructor: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-2xs"
                >
                  Schedule Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
