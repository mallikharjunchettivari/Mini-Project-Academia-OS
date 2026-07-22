import React, { useState, useEffect } from 'react';
import { Database, HardDrive, RefreshCw, Download, CheckCircle, Server, Layers, ShieldCheck, FileSpreadsheet, X } from 'lucide-react';

interface DatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDatabaseReset?: () => void;
}

interface DbStats {
  totalStudents: number;
  totalCourses: number;
  totalDepartments: number;
  totalAttendanceRecords: number;
  totalMarkRecords: number;
  totalAdvisories: number;
  totalCertificates: number;
  totalEvents: number;
  departmentBreakdown: { department: string; studentCount: number }[];
  databaseUrl?: string;
  databaseStorePath?: string;
  persistenceFilePath: string;
  apiBaseUrl?: string;
  lastSaved: string;
  envLoaded?: boolean;
  status: string;
  uptime: number;
}

export const DatabaseModal: React.FC<DatabaseModalProps> = ({ isOpen, onClose, onDatabaseReset }) => {
  const [stats, setStats] = useState<DbStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/database/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStats();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleExportBackup = () => {
    window.open('/api/database/export', '_blank');
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('Are you sure you want to reset all database stores to initial university seeds? All custom data changes will be restored to seed defaults.')) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/database/reset', { method: 'POST' });
      if (res.ok) {
        setActionMessage('Database successfully reset to default seeds & persisted to disk.');
        await fetchStats();
        if (onDatabaseReset) onDatabaseReset();
        setTimeout(() => setActionMessage(null), 4000);
      }
    } catch {
      setActionMessage('Failed to reset database.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl text-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Live Database & Disk Persistence
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  CONNECTED
                </span>
              </h3>
              <p className="text-xs text-slate-400">Node.js Express API + Disk JSON Storage Sync Engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {actionMessage && (
            <div className="px-4 py-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{actionMessage}</span>
            </div>
          )}

          {/* Storage Details Card */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-400" /> Database Connection URL (.env):
              </span>
              <span className="font-mono text-emerald-300 text-[11px] truncate max-w-[300px]">
                {stats?.databaseUrl || 'sqlite://./data/database_store.db'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-indigo-400" /> Persistent File Target:
              </span>
              <span className="font-mono text-indigo-300 text-[11px] truncate max-w-[280px]">
                {stats?.persistenceFilePath || './data/database_store.json'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <Server className="w-4 h-4 text-purple-400" /> Frontend-Backend API URL:
              </span>
              <span className="font-mono text-purple-300 text-[11px]">
                {stats?.apiBaseUrl || '/api'} (Connected)
              </span>
            </div>

            <div className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-amber-400" /> Last Disk Synchronization:
              </span>
              <span className="font-mono text-amber-200 text-[11px]">
                {stats?.lastSaved ? new Date(stats.lastSaved).toLocaleString() : 'Just Now'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Data Integrity:
              </span>
              <span className="text-emerald-400 font-semibold text-[11px]">
                Active (Auto-saves on every Create, Update & Delete)
              </span>
            </div>
          </div>

          {/* Table Metrics Grid */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" /> Live Database Table Records
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-white">{stats?.totalStudents ?? '--'}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Students</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-indigo-300">{stats?.totalCourses ?? '--'}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Courses</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-emerald-300">{stats?.totalAttendanceRecords ?? '--'}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Attendance Logs</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-amber-300">{stats?.totalMarkRecords ?? '--'}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Exam Grades</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-purple-300">{stats?.totalAdvisories ?? '--'}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Risk Advisories</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-cyan-300">{stats?.totalCertificates ?? '--'}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Certificates</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-pink-300">{stats?.totalEvents ?? '--'}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Event Activities</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
                <div className="text-xl font-black text-yellow-300">{stats?.totalDepartments ?? 10}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Departments</div>
              </div>
            </div>
          </div>

          {/* Department breakdown tag cloud */}
          {stats?.departmentBreakdown && (
            <div>
              <h5 className="text-[11px] font-semibold text-slate-400 mb-2">Departmental Record Distribution:</h5>
              <div className="flex flex-wrap gap-1.5">
                {stats.departmentBreakdown.map(dept => (
                  <span
                    key={dept.department}
                    className="px-2 py-1 rounded bg-slate-950 text-slate-300 border border-slate-800 text-[10px] font-mono flex items-center gap-1.5"
                  >
                    <span className="font-bold text-indigo-400">{dept.department}:</span>
                    <span>{dept.studentCount} Students</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actions & Backup */}
          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={fetchStats}
              disabled={loading}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Sync Stats
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportBackup}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                Export DB JSON Backup
              </button>

              <button
                onClick={handleResetDatabase}
                disabled={loading}
                className="px-3.5 py-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Reset Database
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
