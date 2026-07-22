import React, { useState } from 'react';
import {
  CalendarCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Save,
  Users,
  Search,
  Check,
  ShieldAlert
} from 'lucide-react';
import { Student, Course, AttendanceRecord, UserRole } from '../types';

interface AttendanceViewProps {
  students: Student[];
  courses: Course[];
  attendance: AttendanceRecord[];
  userRole: UserRole;
  onBulkSaveAttendance: (records: AttendanceRecord[]) => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  students,
  courses,
  attendance,
  userRole,
  onBulkSaveAttendance
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    courses[0]?.id || 'c1'
  );
  const [search, setSearch] = useState('');

  // Local state for the current session edits
  const courseStudents = students.filter(s => s.courseId === selectedCourseId);

  // Initialize or pull existing records for this date and course
  const [sessionStatuses, setSessionStatuses] = useState<Record<string, 'Present' | 'Absent' | 'Late' | 'Excused'>>(() => {
    const map: Record<string, 'Present' | 'Absent' | 'Late' | 'Excused'> = {};
    courseStudents.forEach(s => {
      const rec = attendance.find(a => a.studentId === s.id && a.date === selectedDate);
      map[s.id] = rec ? rec.status : 'Present';
    });
    return map;
  });

  // Re-sync if date or course changes
  const handleCourseOrDateChange = (newCourseId: string, newDate: string) => {
    setSelectedCourseId(newCourseId);
    setSelectedDate(newDate);

    const updatedStudents = students.filter(s => s.courseId === newCourseId);
    const map: Record<string, 'Present' | 'Absent' | 'Late' | 'Excused'> = {};
    updatedStudents.forEach(s => {
      const rec = attendance.find(a => a.studentId === s.id && a.date === newDate);
      map[s.id] = rec ? rec.status : 'Present';
    });
    setSessionStatuses(map);
  };

  const handleStatusToggle = (studentId: string, status: 'Present' | 'Absent' | 'Late' | 'Excused') => {
    setSessionStatuses(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status: 'Present' | 'Absent') => {
    const map: Record<string, 'Present' | 'Absent' | 'Late' | 'Excused'> = {};
    courseStudents.forEach(s => {
      map[s.id] = status;
    });
    setSessionStatuses(map);
  };

  const handleSaveSession = () => {
    const recordsToSave: AttendanceRecord[] = courseStudents.map(s => {
      const existing = attendance.find(a => a.studentId === s.id && a.date === selectedDate);
      return {
        id: existing ? existing.id : 'att_' + Math.random().toString(36).substring(2, 9),
        studentId: s.id,
        date: selectedDate,
        status: sessionStatuses[s.id] || 'Present'
      };
    });

    onBulkSaveAttendance(recordsToSave);
    alert(`Successfully recorded attendance for ${recordsToSave.length} students on ${selectedDate}.`);
  };

  const filteredCourseStudents = courseStudents.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  // Present statistics for this course
  const totalInSession = courseStudents.length;
  const presentInSession = Object.values(sessionStatuses).filter(st => st === 'Present').length;
  const absentInSession = Object.values(sessionStatuses).filter(st => st === 'Absent').length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-indigo-600" />
            Attendance Register
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Daily roll-call management, class session tracking, and attendance alerts
          </p>
        </div>

        {userRole !== 'Student' && (
          <button
            id="btn-save-attendance-session"
            onClick={handleSaveSession}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Attendance Register</span>
          </button>
        )}
      </div>

      {/* Selector Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Select Course */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Select Program / Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => handleCourseOrDateChange(e.target.value, selectedDate)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
            >
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
              ))}
            </select>
          </div>

          {/* Select Date */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Session Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleCourseOrDateChange(selectedCourseId, e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Quick Session Stats */}
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
          <div className="text-center">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Enrolled</span>
            <span className="text-sm font-bold text-slate-800">{totalInSession}</span>
          </div>
          <div className="h-6 w-px bg-slate-200"></div>
          <div className="text-center">
            <span className="text-[10px] text-emerald-600 font-bold block uppercase">Present</span>
            <span className="text-sm font-bold text-emerald-700">{presentInSession}</span>
          </div>
          <div className="h-6 w-px bg-slate-200"></div>
          <div className="text-center">
            <span className="text-[10px] text-rose-600 font-bold block uppercase">Absent</span>
            <span className="text-sm font-bold text-rose-700">{absentInSession}</span>
          </div>
        </div>
      </div>

      {/* Roster Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student roster..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
            />
          </div>

          {userRole !== 'Student' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleMarkAll('Present')}
                className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Mark All Present
              </button>
              <button
                onClick={() => handleMarkAll('Absent')}
                className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Mark All Absent
              </button>
            </div>
          )}
        </div>

        {/* Student Roll-Call Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider font-bold text-slate-500">
                <th className="py-3 px-5">Student</th>
                <th className="py-3 px-5">ID</th>
                <th className="py-3 px-5">Overall Rate</th>
                <th className="py-3 px-5 text-right">Status for {selectedDate}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredCourseStudents.map(student => {
                const sAtt = attendance.filter(a => a.studentId === student.id);
                const sPresent = sAtt.filter(a => a.status === 'Present').length;
                const overallPct = sAtt.length > 0 ? Math.round((sPresent / sAtt.length) * 100) : 100;
                const currentStatus = sessionStatuses[student.id] || 'Present';

                return (
                  <tr key={student.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.avatarUrl}
                          alt={student.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{student.name}</div>
                          <div className="text-[11px] text-slate-400">{student.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-5 font-mono text-slate-500 text-xs">{student.id}</td>

                    <td className="py-3.5 px-5">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                        overallPct >= 80 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {overallPct}%
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      {userRole !== 'Student' ? (
                        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
                          {[
                            { id: 'Present', label: 'Present', color: 'bg-emerald-600 text-white' },
                            { id: 'Absent', label: 'Absent', color: 'bg-rose-600 text-white' },
                            { id: 'Late', label: 'Late', color: 'bg-amber-500 text-white' },
                            { id: 'Excused', label: 'Excused', color: 'bg-indigo-600 text-white' }
                          ].map(st => (
                            <button
                              key={st.id}
                              onClick={() => handleStatusToggle(student.id, st.id as any)}
                              className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                                currentStatus === st.id ? `${st.color} shadow-xs` : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className={`px-3 py-1 rounded-full font-bold text-xs ${
                          currentStatus === 'Present' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {currentStatus}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
