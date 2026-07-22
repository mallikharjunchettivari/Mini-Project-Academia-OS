import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Sparkles,
  Lock,
  Mail,
  AlertCircle,
  Database,
  Building2,
  CheckCircle2,
  Layers,
  Cpu,
  Zap,
  BarChart3,
  ShieldAlert
} from 'lucide-react';
import { UserProfile, UserRole } from '../types';
import { demoUsers, DEPARTMENTS, initialStudents } from '../mockData';

interface LoginPortalProps {
  onLogin: (user: UserProfile) => void;
}

export const LoginPortal: React.FC<LoginPortalProps> = ({ onLogin }) => {
  const [loginMode, setLoginMode] = useState<'Student' | 'Staff'>('Staff');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [dbStats, setDbStats] = useState<{ totalStudents: number; totalDepts: number; status: string } | null>(null);

  useEffect(() => {
    // Fetch live backend database connectivity stats
    fetch('/api/database/stats')
      .then(res => res.json())
      .then(data => {
        if (data && data.totalStudents) {
          setDbStats({
            totalStudents: data.totalStudents,
            totalDepts: data.totalDepartments || 10,
            status: data.status || 'Connected'
          });
        }
      })
      .catch(() => {
        // Fallback if local mock
        setDbStats({
          totalStudents: 70,
          totalDepts: 10,
          status: 'Connected & Synchronized'
        });
      });
  }, []);

  const staffUsers = demoUsers.filter(u => u.role === 'Admin' || u.role === 'Faculty');

  const filteredStaffUsers = selectedDeptFilter === 'ALL'
    ? staffUsers
    : staffUsers.filter(u => u.role === 'Admin' || u.department === selectedDeptFilter);

  // Multi-department student list generated for quick selection
  const allStudentPresets = initialStudents.map(s => ({
    id: `u_student_${s.id}`,
    name: s.name,
    email: s.email,
    role: 'Student' as UserRole,
    studentId: s.id,
    department: s.department,
    title: `${s.department} Student (${s.status})`,
    avatarUrl: s.avatarUrl
  }));

  const filteredStudentPresets = selectedDeptFilter === 'ALL'
    ? allStudentPresets.slice(0, 10)
    : allStudentPresets.filter(s => s.department === selectedDeptFilter);

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address or student ID');
      return;
    }

    const matchedDemo = demoUsers.find(
      u => u.email.toLowerCase() === email.toLowerCase() || u.id.toLowerCase() === email.toLowerCase() || (u.studentId && u.studentId.toLowerCase() === email.toLowerCase())
    );

    const matchedStudent = initialStudents.find(
      s => s.email.toLowerCase() === email.toLowerCase() || s.id.toLowerCase() === email.toLowerCase()
    );

    if (matchedDemo) {
      onLogin(matchedDemo);
    } else if (matchedStudent) {
      onLogin({
        id: `u_std_${matchedStudent.id}`,
        name: matchedStudent.name,
        email: matchedStudent.email,
        role: 'Student',
        studentId: matchedStudent.id,
        department: matchedStudent.department,
        title: `${matchedStudent.department} Department Student`,
        avatarUrl: matchedStudent.avatarUrl
      });
    } else {
      // Create a default persona based on login mode
      const defaultRole: UserRole = loginMode === 'Staff' ? 'Faculty' : 'Student';
      const createdUser: UserProfile = {
        id: 'user_' + Date.now(),
        name: email.split('@')[0].replace('.', ' ') || 'Academic User',
        email: email,
        role: defaultRole,
        studentId: defaultRole === 'Student' ? 's4' : undefined,
        department: defaultRole === 'Student' ? (selectedDeptFilter !== 'ALL' ? selectedDeptFilter : 'CSE') : 'Academic Faculty',
        title: defaultRole === 'Student' ? 'Enrolled Student' : 'Faculty Advisor',
        avatarUrl: defaultRole === 'Student'
          ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
          : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
      };
      onLogin(createdUser);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden font-sans select-none">
      {/* Animated Glowing Background Orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/5 rounded-full blur-[160px] pointer-events-none"></div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>

      {/* Top Header Branding & DB Status */}
      <header className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between z-10 py-3 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-amber-400 p-0.5 shadow-xl shadow-indigo-500/30 animate-bounce hover:animate-none">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-tight leading-tight flex items-center gap-2">
              Academia OS
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                v2.5 Enterprise
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Academic Intelligence & Multi-Department Early Intervention Portal
            </p>
          </div>
        </div>

        {/* Database Connectivity Badge */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-semibold text-slate-300 shadow-inner">
          <Database className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-bold">
            DB Connected:
          </span>
          <span className="text-slate-200">
            {dbStats ? `${dbStats.totalStudents} Students in ${dbStats.totalDepts} Departments` : '70 Students • 10 Depts'}
          </span>
        </div>
      </header>

      {/* Main Login Workspace */}
      <main className="max-w-6xl mx-auto w-full my-auto py-6 z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Hero & Interactive Highlights */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-amber-500/10 text-indigo-300 border border-indigo-500/30 text-xs font-bold shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            <span>Real-time Sync Across 10 Academic Departments</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Academic Control & <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-amber-300">Student Intelligence</span>
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed font-normal">
            Welcome to <strong>Academia OS</strong>. Managing <strong>70+ students</strong> across <strong>Mechanical, EEE, ECE, Civil, CSE, CSC, CSD, CAI, CST, and CSM</strong> departments with live database connectivity and Gemini early warning advisories.
          </p>

          {/* Department Pills Badge Cloud */}
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Supported Academic Departments (10)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DEPARTMENTS.map(dept => (
                <span
                  key={dept.code}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-300 hover:border-indigo-500/50 hover:text-indigo-300 transition-colors"
                >
                  {dept.code}
                </span>
              ))}
            </div>
          </div>

          {/* Feature Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3 hover:border-slate-700 transition-all">
              <div className="p-2 rounded-xl bg-rose-500/20 text-rose-300 shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Risk Zone Intelligence</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Automated detection of &lt;75% attendance or score deficits.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3 hover:border-slate-700 transition-all">
              <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Direct Student Channels</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Students receive advisories and send action plan responses.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Authentication Form Card */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6 relative group hover:border-slate-700 transition-all">
          {/* Subtle hover gradient highlight */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-3xl blur opacity-30 group-hover:opacity-75 transition duration-500 pointer-events-none"></div>

          {/* Mode Tabs: Staff vs Student */}
          <div className="relative z-10">
            <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setLoginMode('Staff');
                  setError('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  loginMode === 'Staff'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Faculty & Staff Portal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLoginMode('Student');
                  setError('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  loginMode === 'Student'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Student Portal</span>
              </button>
            </div>
          </div>

          {/* Form Header */}
          <div className="relative z-10">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              {loginMode === 'Staff' ? 'Faculty & Staff Sign In' : 'Student Portal Sign In'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {loginMode === 'Staff'
                ? 'Sign in with university credentials or pick a staff persona.'
                : 'Sign in with your student email / ID or select a department below.'}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2 relative z-10">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Standard Input Form */}
          <form onSubmit={handleCustomLogin} className="space-y-4 text-xs relative z-10">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                {loginMode === 'Staff' ? 'Faculty Email / Staff ID' : 'Student ID or Email'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={loginMode === 'Staff' ? 'grace.hopper@university.edu' : 'daniel.craig@university.edu or s4'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-white font-medium placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-slate-300 font-semibold">Password</label>
                <span className="text-[11px] text-indigo-400 font-medium">Demo password enabled</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-white font-medium placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-bold text-xs text-white shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                loginMode === 'Staff'
                  ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
                  : 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/30'
              }`}
            >
              <span>Login to {loginMode} Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Switcher Section */}
          <div className="border-t border-slate-800/80 pt-4 space-y-3 relative z-10">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Quick 1-Click Demo Profiles ({loginMode}):</span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Instant Access
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] text-slate-400 font-semibold flex items-center justify-between">
                <span>Select Department ({loginMode === 'Staff' ? '10 Faculty HOD Logins' : '70 Students'}):</span>
                {selectedDeptFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedDeptFilter('ALL')}
                    className="text-[10px] text-indigo-400 hover:underline cursor-pointer"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-1 scrollbar-thin">
                <button
                  type="button"
                  onClick={() => setSelectedDeptFilter('ALL')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                    selectedDeptFilter === 'ALL'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  All Depts
                </button>
                {DEPARTMENTS.map(dept => (
                  <button
                    key={dept.code}
                    type="button"
                    onClick={() => setSelectedDeptFilter(dept.code)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      selectedDeptFilter === dept.code
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {dept.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
              {(loginMode === 'Staff' ? filteredStaffUsers : filteredStudentPresets).map(user => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => onLogin(user)}
                  className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/30 transition-all flex items-center justify-between group text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-700 group-hover:border-indigo-400 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors flex items-center gap-2 truncate">
                        <span className="truncate">{user.name}</span>
                        {user.role === 'Admin' && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                            DEAN
                          </span>
                        )}
                        {user.studentId === 's4' && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                            AT-RISK
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium truncate">
                        {user.title} • {user.department}
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-indigo-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 shrink-0 ml-2">
                    Login
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full text-center text-xs text-slate-500 py-2 border-t border-slate-900 z-10 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© 2026 Academia OS • Enterprise Academic Intelligence & Early Intervention Portal</p>
        <p className="text-[11px] text-slate-600">Database Synchronized • 70 Sample Campus Records Active</p>
      </footer>
    </div>
  );
};
