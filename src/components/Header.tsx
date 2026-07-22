import React from 'react';
import { Search, Bell, Plus, Sparkles, UserPlus, FileText, CalendarCheck, Shield, LogOut } from 'lucide-react';
import { UserRole, UserProfile } from '../types';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  userRole: UserRole;
  currentUser: UserProfile;
  onQuickAddStudent: () => void;
  onQuickNotice: () => void;
  onQuickAttendance: () => void;
  openAIAdvisor: () => void;
  onLogout: () => void;
  unreadCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  userRole,
  currentUser,
  onQuickAddStudent,
  onQuickNotice,
  onQuickAttendance,
  openAIAdvisor,
  onLogout,
  unreadCount
}) => {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-10 shadow-xs">
      {/* Search Bar */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="global-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search students, courses, IDs, or instructors..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Center Date & Enhanced Caption */}
      <div className="hidden lg:flex items-center gap-3 text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/80">
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        <span className="font-bold text-slate-800">Academia OS</span>
        <span className="text-slate-300">•</span>
        <span>{today}</span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Quick Action Buttons based on Role */}
        {userRole !== 'Student' && (
          <div className="flex items-center gap-2">
            <button
              id="btn-quick-add-student"
              onClick={onQuickAddStudent}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </button>

            <button
              id="btn-quick-attendance"
              onClick={onQuickAttendance}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer border border-slate-200"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>Mark Attendance</span>
            </button>
          </div>
        )}

        {/* AI Advisor Trigger */}
        <button
          id="btn-header-ai"
          onClick={openAIAdvisor}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">AI Copilot</span>
        </button>

        {/* User Profile Badge & Switch Account */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name}
            className="w-8 h-8 rounded-full object-cover border border-slate-300 shadow-xs"
          />
          <div className="hidden lg:block text-left">
            <div className="text-xs font-bold text-slate-800 leading-tight">
              {currentUser.name}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              {currentUser.title || userRole}
            </div>
          </div>

          <button
            onClick={onLogout}
            title="Switch Account / Log Out"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
