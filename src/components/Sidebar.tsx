import React from 'react';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Calendar,
  CreditCard,
  Bell,
  Sparkles,
  ShieldAlert,
  UserCheck,
  LogOut,
  Award,
  Trophy
} from 'lucide-react';
import { UserRole, UserProfile } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  currentUser: UserProfile;
  unreadAnnouncementsCount: number;
  atRiskCount: number;
  openAIAdvisor: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  userRole,
  setUserRole,
  currentUser,
  unreadAnnouncementsCount,
  atRiskCount,
  openAIAdvisor,
  onLogout
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'risk-zones', label: 'Risk Zones & Advisories', icon: ShieldAlert, alert: atRiskCount > 0 ? `${atRiskCount} At Risk` : null },
    { id: 'events', label: 'Events & Co-Curricular', icon: Trophy },
    { id: 'certificates', label: 'Merit Certificates', icon: Award },
    { id: 'students', label: 'Students Directory', icon: Users, badge: null },
    { id: 'courses', label: 'Courses & Programs', icon: BookOpen },
    { id: 'attendance', label: 'Attendance Register', icon: CalendarCheck },
    { id: 'grades', label: 'Grades & Results', icon: GraduationCap },
    { id: 'timetable', label: 'Timetable Schedule', icon: Calendar },
    { id: 'fees', label: 'Fees & Tuition', icon: CreditCard },
    { id: 'announcements', label: 'Notice Board', icon: Bell, badge: unreadAnnouncementsCount > 0 ? unreadAnnouncementsCount : null },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col h-screen sticky top-0 border-r border-slate-800 select-none z-20">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-amber-400 p-0.5 shadow-lg shadow-indigo-500/20 shrink-0">
          <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
          </div>
        </div>
        <div className="overflow-hidden">
          <h1 className="font-extrabold text-sm text-white tracking-tight leading-tight truncate">Academia OS</h1>
          <p className="text-[10px] text-slate-400 font-medium truncate">Early Intervention & AI Portal</p>
        </div>
      </div>

      {/* Role Context Bar */}
      <div className="px-3.5 py-2.5 border-b border-slate-800/80 bg-slate-950/40">
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
          <span>Role Context</span>
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        </div>
        <div className="flex bg-slate-800/80 rounded-lg p-0.5 gap-1 border border-slate-700/50">
          {(['Admin', 'Faculty', 'Student'] as UserRole[]).map(role => (
            <button
              key={role}
              onClick={() => setUserRole(role)}
              className={`flex-1 text-[11px] py-1 rounded-md font-semibold transition-all ${
                userRole === role
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 px-3 py-1.5">
          Portal Navigation
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'
                }`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500 text-slate-950 rounded-full shrink-0">
                  {item.badge}
                </span>
              )}

              {item.alert && (
                <span className="px-2 py-0.5 text-[9px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full flex items-center gap-1 shrink-0">
                  <ShieldAlert className="w-3 h-3 text-rose-400" />
                  {item.alert}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* AI Advisor Button */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/60">
        <button
          id="btn-open-ai-advisor"
          onClick={openAIAdvisor}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900 border border-indigo-500/30 text-white hover:border-indigo-400/60 transition-all shadow-lg hover:shadow-indigo-500/10 group cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-indigo-500/20 text-indigo-300 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold text-white">Aura AI Copilot</div>
              <p className="text-[10px] text-indigo-200/80">Academic Assistant</p>
            </div>
          </div>
          <span className="text-[10px] font-semibold bg-indigo-500/30 text-indigo-200 px-2 py-0.5 rounded-md border border-indigo-400/20">
            Ask AI
          </span>
        </button>
      </div>

      {/* Footer Logged-In Account Info & Switcher */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400 px-3.5">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name}
            className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
          />
          <div className="overflow-hidden text-left">
            <div className="truncate font-bold text-slate-200 text-xs">{currentUser.name}</div>
            <div className="text-[10px] text-slate-400 truncate">{currentUser.title || userRole}</div>
          </div>
        </div>

        <button
          onClick={onLogout}
          title="Switch Account or Logout"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
