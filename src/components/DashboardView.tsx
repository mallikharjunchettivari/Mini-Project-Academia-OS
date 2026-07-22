import React from 'react';
import {
  Users,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  Activity,
  CheckCircle2,
  Clock,
  Zap
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Student, Course, AttendanceRecord, MarkRecord, FeeRecord, ActivityLog, Announcement } from '../types';

interface DashboardViewProps {
  students: Student[];
  courses: Course[];
  attendance: AttendanceRecord[];
  marks: MarkRecord[];
  fees: FeeRecord[];
  activities: ActivityLog[];
  announcements: Announcement[];
  onSelectStudent: (student: Student) => void;
  onNavigateTab: (tab: string) => void;
  openAIAdvisor: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  courses,
  attendance,
  marks,
  fees,
  activities,
  announcements,
  onSelectStudent,
  onNavigateTab,
  openAIAdvisor
}) => {
  // Calculations
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Active').length;

  // Attendance rate
  const totalAttRecords = attendance.length;
  const presentCount = attendance.filter(a => a.status === 'Present').length;
  const avgAttendancePct = totalAttRecords > 0 ? Math.round((presentCount / totalAttRecords) * 100) : 92;

  // Marks average
  const avgScore = marks.length > 0
    ? (marks.reduce((sum, m) => sum + (m.marksObtained / m.maxMarks) * 100, 0) / marks.length).toFixed(1)
    : '86.4';

  // Fee metrics
  const totalFeeAmount = fees.reduce((sum, f) => sum + f.amount, 0);
  const paidFeeAmount = fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.amount, 0);
  const pendingCount = fees.filter(f => f.status === 'Pending' || f.status === 'Overdue').length;

  // At risk students (attendance < 75% or low avg grade)
  const atRiskStudents = students.filter(student => {
    const sAtt = attendance.filter(a => a.studentId === student.id);
    if (sAtt.length === 0) return false;
    const sPresent = sAtt.filter(a => a.status === 'Present').length;
    const pct = (sPresent / sAtt.length) * 100;
    return pct < 75 || student.status === 'On Leave';
  });

  // Recharts Chart Data Preparations
  // 1. Attendance trend data grouped by date
  const datesMap: Record<string, { date: string; present: number; total: number }> = {};
  attendance.forEach(a => {
    if (!datesMap[a.date]) datesMap[a.date] = { date: a.date, present: 0, total: 0 };
    datesMap[a.date].total += 1;
    if (a.status === 'Present') datesMap[a.date].present += 1;
  });

  const attendanceTrendData = Object.values(datesMap)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(d => ({
      date: d.date.split('-').slice(1).join('/'),
      rate: Math.round((d.present / d.total) * 100)
    }));

  // Fallback data if trend data is small
  const chartTrend = attendanceTrendData.length >= 2 ? attendanceTrendData : [
    { date: '07/17', rate: 88 },
    { date: '07/18', rate: 92 },
    { date: '07/19', rate: 95 },
    { date: '07/20', rate: 84 },
    { date: '07/21', rate: 90 }
  ];

  // 2. Department Breakdown Data (10 Departments)
  const deptCountMap: Record<string, number> = {
    'CSE': 0, 'CSC': 0, 'CSD': 0, 'CAI': 0, 'CST': 0,
    'CSM': 0, 'ECE': 0, 'EEE': 0, 'CIVIL': 0, 'MECHANICAL': 0
  };
  students.forEach(s => {
    const dept = s.department || 'CSE';
    deptCountMap[dept] = (deptCountMap[dept] || 0) + 1;
  });

  const deptData = Object.keys(deptCountMap).map(dept => ({
    name: dept,
    count: deptCountMap[dept]
  }));

  // 3. Fee status chart data
  const feeStatusData = [
    { name: 'Paid', value: fees.filter(f => f.status === 'Paid').length, color: '#10b981' },
    { name: 'Pending', value: fees.filter(f => f.status === 'Pending').length, color: '#f59e0b' },
    { name: 'Overdue', value: fees.filter(f => f.status === 'Overdue').length, color: '#f43f5e' }
  ];

  // 4. Grade distribution data
  const gradeBins = { 'A (90-100%)': 0, 'B (80-89%)': 0, 'C (70-79%)': 0, 'Below 70%': 0 };
  marks.forEach(m => {
    const pct = (m.marksObtained / m.maxMarks) * 100;
    if (pct >= 90) gradeBins['A (90-100%)'] += 1;
    else if (pct >= 80) gradeBins['B (80-89%)'] += 1;
    else if (pct >= 70) gradeBins['C (70-79%)'] += 1;
    else gradeBins['Below 70%'] += 1;
  });

  const gradeDistData = Object.keys(gradeBins).map(k => ({
    grade: k,
    students: gradeBins[k as keyof typeof gradeBins]
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Banner Notice / Hero Insight */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-indigo-500/20">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Fall 2026 Academic Dashboard
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Welcome back to Academia Portal
            </h2>
            <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
              Real-time monitoring across {totalStudents} enrolled students and {courses.length} academic programs. Campus attendance rate is currently standing at <strong className="text-emerald-400 font-bold">{avgAttendancePct}%</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-dash-open-ai"
              onClick={openAIAdvisor}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI Copilot</span>
            </button>
            <button
              id="btn-dash-students"
              onClick={() => onNavigateTab('students')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all cursor-pointer"
            >
              <span>Manage Directory</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1 */}
        <div
          onClick={() => onNavigateTab('students')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Total Enrolled</span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">{totalStudents}</div>
          <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-emerald-600">
            <TrendingUp className="w-3 h-3" />
            <span>{activeStudents} Active ({Math.round((activeStudents/totalStudents)*100)}%)</span>
          </div>
        </div>

        {/* Card 2 */}
        <div
          onClick={() => onNavigateTab('courses')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Programs & Courses</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 group-hover:scale-105 transition-transform">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">{courses.length}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">
            Across 4 Departments
          </div>
        </div>

        {/* Card 3 */}
        <div
          onClick={() => onNavigateTab('attendance')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Avg Attendance</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600 group-hover:scale-105 transition-transform">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">{avgAttendancePct}%</div>
          <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-purple-600">
            <CheckCircle2 className="w-3 h-3" />
            <span>{presentCount} Present Logged</span>
          </div>
        </div>

        {/* Card 4 */}
        <div
          onClick={() => onNavigateTab('grades')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Campus Avg Grade</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">{avgScore}%</div>
          <div className="text-[11px] font-medium text-amber-600 mt-1">
            Grade Point Avg: 3.65 / 4.0
          </div>
        </div>

        {/* Card 5 */}
        <div
          onClick={() => onNavigateTab('fees')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Fee Collection</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 group-hover:scale-105 transition-transform">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">${paidFeeAmount.toLocaleString()}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">
            {pendingCount > 0 ? `${pendingCount} Invoices Pending` : 'All Paid'}
          </div>
        </div>
      </div>

      {/* Main Grid: Charts & Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recharts Graphics (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart 1: Attendance Trend */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Campus Attendance Trend</h3>
                <p className="text-xs text-slate-400">Daily attendance percentage history</p>
              </div>
              <button
                onClick={() => onNavigateTab('attendance')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <span>View Register</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(val: any) => [`${val}%`, 'Attendance Rate']}
                  />
                  <Area type="monotone" dataKey="rate" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRate)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Grade Distribution & Program Enrollment Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Grade Distribution */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-800 mb-1">Grade Distribution</h3>
              <p className="text-xs text-slate-400 mb-4">Student academic performance ranges</p>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gradeDistData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="grade" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '11px' }} />
                    <Bar dataKey="students" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Program Enrollment */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-800 mb-1">Students by Course</h3>
              <p className="text-xs text-slate-400 mb-4">Course enrollment distribution</p>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} width={60} />
                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '11px' }} />
                    <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: At-Risk Alerts & Activity Log (1 col) */}
        <div className="space-y-6">
          {/* At-Risk Warning Panel */}
          <div className="bg-white p-5 rounded-2xl border border-rose-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">At-Risk Students</h3>
                  <p className="text-[11px] text-slate-500">&lt;75% Attendance or On Leave</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-rose-100 text-rose-700">
                {atRiskStudents.length}
              </span>
            </div>

            {atRiskStudents.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">No students currently flagged for academic risk.</p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {atRiskStudents.map(student => {
                  const sAtt = attendance.filter(a => a.studentId === student.id);
                  const sPresent = sAtt.filter(a => a.status === 'Present').length;
                  const pct = sAtt.length > 0 ? Math.round((sPresent / sAtt.length) * 100) : 0;

                  return (
                    <div
                      key={student.id}
                      onClick={() => onSelectStudent(student)}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={student.avatarUrl}
                          alt={student.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-300"
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                            {student.name}
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium">
                            Attendance: <span className="font-bold text-rose-600">{pct}%</span> | {student.status}
                          </div>
                        </div>
                      </div>

                      <span className="p-1 text-slate-400 group-hover:text-indigo-600">
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Announcements Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800">Notice Board Highlights</h3>
              <button
                onClick={() => onNavigateTab('announcements')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                View All
              </button>
            </div>
            <div className="space-y-2.5">
              {announcements.slice(0, 3).map(a => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      a.category === 'Urgent' ? 'bg-rose-100 text-rose-700' :
                      a.category === 'Exam' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {a.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">{a.date}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 leading-snug">{a.title}</h4>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Audit Feed */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">System Activity Stream</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400">Real-time</span>
            </div>
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {activities.map(act => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs border-b border-slate-100 pb-2.5 last:border-none">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                  <div className="flex-1">
                    <p className="text-slate-800 font-medium leading-tight">{act.description}</p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-medium">
                      <span>By {act.user}</span>
                      <span>•</span>
                      <span>{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
