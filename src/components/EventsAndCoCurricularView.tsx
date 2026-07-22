import React, { useState } from 'react';
import {
  Trophy,
  Award,
  Sparkles,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Calendar,
  Building2,
  Medal,
  Activity,
  Zap,
  TrendingUp,
  FileCheck,
  User,
  Trash2,
  ExternalLink,
  ChevronRight,
  Brain
} from 'lucide-react';
import { Student, EventActivity, CertificateRecord, UserRole, UserProfile } from '../types';

interface EventsAndCoCurricularViewProps {
  students: Student[];
  events: EventActivity[];
  userRole: UserRole;
  currentUser: UserProfile;
  onAddEvent: (event: EventActivity) => void;
  onDeleteEvent: (id: string) => void;
  onAutoGenerateCertificate: (event: EventActivity) => void;
}

export const EventsAndCoCurricularView: React.FC<EventsAndCoCurricularViewProps> = ({
  students,
  events,
  userRole,
  currentUser,
  onAddEvent,
  onDeleteEvent,
  onAutoGenerateCertificate
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // AI Analysis state
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);
  const [aiReport, setAiReport] = useState<{
    summary: string;
    topPerformingAreas: string[];
    recommendedGrowthAreas: string[];
    participationScore: string;
  } | null>(null);

  // Success Toast for Certificate Auto-Generation
  const [toastMessage, setToastMessage] = useState<string>('');

  // New Event Form State
  const [formData, setFormData] = useState({
    studentId: students[0]?.id || '',
    category: 'Co-Curricular' as EventActivity['category'],
    eventName: '',
    organizer: '',
    eventDate: new Date().toISOString().split('T')[0],
    positionSecured: '1st Place (Gold)' as EventActivity['positionSecured'],
    achievementDescription: ''
  });

  // Filtered Events
  const filteredEvents = events.filter(e => {
    const matchesSearch =
      e.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.organizer.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || e.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Stats Calculations
  const totalParticipations = events.length;
  const goldMedalsCount = events.filter(e => e.positionSecured.includes('1st Place')).length;
  const certificatesIssuedCount = events.filter(e => e.certificateIssued).length;
  const coCurricularCount = events.filter(e => e.category === 'Co-Curricular' || e.category === 'Technical Hackathon' || e.category === 'Paper Presentation').length;
  const extraCurricularCount = events.filter(e => e.category === 'Extra-Curricular' || e.category === 'Sports' || e.category === 'Cultural' || e.category === 'Social Service').length;

  // Run AI Activity Analysis
  const handleRunAiAnalysis = async () => {
    setIsAiAnalyzing(true);
    try {
      const res = await fetch('/api/ai/analyze-activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ department: currentUser.department || 'ALL' })
      });
      const data = await res.json();
      if (data.summary) {
        setAiReport(data);
      }
    } catch (err) {
      console.error('Error running AI activity analysis:', err);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  // Handle Form Submission for New Event
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const studentObj = students.find(s => s.id === formData.studentId) || students[0];
    if (!studentObj) return;

    const newEvt: EventActivity = {
      id: 'evt_' + Date.now(),
      studentId: studentObj.id,
      studentName: studentObj.name,
      department: studentObj.department,
      category: formData.category,
      eventName: formData.eventName,
      organizer: formData.organizer || 'University Club / External League',
      eventDate: formData.eventDate,
      positionSecured: formData.positionSecured,
      achievementDescription: formData.achievementDescription || `Achieved ${formData.positionSecured} in ${formData.eventName}.`,
      certificateIssued: false
    };

    onAddEvent(newEvt);
    setIsAddModalOpen(false);
    setFormData({
      studentId: students[0]?.id || '',
      category: 'Co-Curricular',
      eventName: '',
      organizer: '',
      eventDate: new Date().toISOString().split('T')[0],
      positionSecured: '1st Place (Gold)',
      achievementDescription: ''
    });

    setToastMessage(`Activity record for ${studentObj.name} added!`);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Trigger Auto Certificate Generation
  const handleAutoCert = (evt: EventActivity) => {
    onAutoGenerateCertificate(evt);
    setToastMessage(`Merit Certificate auto-generated and saved for ${evt.studentName}!`);
    setTimeout(() => setToastMessage(''), 4000);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                Co-Curricular & Extra-Curricular Analytics
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Analyze student accomplishments in hackathons, sports, paper presentations, and events with automated certificate generation.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRunAiAnalysis}
            disabled={isAiAnalyzing}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm shadow-indigo-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 ${isAiAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAiAnalyzing ? 'Analyzing Data...' : 'AI Activity Analysis'}</span>
          </button>

          {userRole !== 'Student' && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Record Event Result</span>
            </button>
          )}
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-2xs animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
            Recorded in Repository
          </span>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Registered Events</span>
            <Activity className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalParticipations}</div>
          <div className="text-[11px] text-slate-500 font-medium">
            Across {currentUser.department ? currentUser.department + ' Dept' : 'All Departments'}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>1st Place / Gold Medals</span>
            <Medal className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{goldMedalsCount}</div>
          <div className="text-[11px] text-amber-700/80 font-bold">
            {totalParticipations > 0 ? Math.round((goldMedalsCount / totalParticipations) * 100) : 0}% Victory Rate
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Co-Curricular vs Extra</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {coCurricularCount} : {extraCurricularCount}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold">
            Technical Hackathons & Sports
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Merit Certificates Issued</span>
            <FileCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-700">{certificatesIssuedCount}</div>
          <div className="text-[11px] text-slate-500 font-medium">
            Auto-conferred honor credentials
          </div>
        </div>
      </div>

      {/* AI Activity Analysis Card */}
      {aiReport && (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white shadow-xl space-y-4 border border-indigo-500/30 animate-fade-in">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold tracking-tight">AI Co-Curricular & Extra-Curricular Performance Analysis</h3>
            </div>
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
              {aiReport.participationScore}
            </span>
          </div>

          <p className="text-xs text-indigo-100 font-serif leading-relaxed italic">
            "{aiReport.summary}"
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
            <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 space-y-1.5">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                <span>Top Performing Event Domains</span>
              </span>
              <ul className="space-y-1 text-slate-300">
                {aiReport.topPerformingAreas.map((area, idx) => (
                  <li key={idx} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 space-y-1.5">
              <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                <span>Recommended Future Opportunities</span>
              </span>
              <ul className="space-y-1 text-slate-300">
                {aiReport.recommendedGrowthAreas.map((area, idx) => (
                  <li key={idx} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student, event title, department, or organizer..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-thin text-xs font-bold">
          {['ALL', 'Co-Curricular', 'Technical Hackathon', 'Paper Presentation', 'Sports', 'Extra-Curricular'].map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Event Participation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredEvents.map(evt => (
          <div
            key={evt.id}
            className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4 hover:border-indigo-300 transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              {/* Top Category Badge & Position */}
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                  evt.category.includes('Hackathon') || evt.category.includes('Technical')
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : evt.category.includes('Sports')
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}>
                  {evt.category}
                </span>

                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-lg flex items-center gap-1 ${
                  evt.positionSecured.includes('1st')
                    ? 'bg-amber-100 text-amber-900 font-extrabold'
                    : evt.positionSecured.includes('2nd')
                    ? 'bg-slate-100 text-slate-800 font-bold'
                    : 'bg-orange-100 text-orange-900 font-bold'
                }`}>
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>{evt.positionSecured}</span>
                </span>
              </div>

              {/* Event Title */}
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
                  {evt.eventName}
                </h3>
                <p className="text-[11px] font-semibold text-slate-500 mt-0.5 flex items-center gap-2">
                  <span>Organizer: {evt.organizer}</span>
                  <span>•</span>
                  <span>{evt.eventDate}</span>
                </p>
              </div>

              {/* Student Details Pill */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-indigo-600/10 text-indigo-700 font-bold text-xs flex items-center justify-center">
                    {evt.studentName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{evt.studentName}</h4>
                    <p className="text-[10px] font-semibold text-slate-500">Dept: {evt.department}</p>
                  </div>
                </div>
              </div>

              {/* Achievement Description */}
              <p className="text-xs font-serif leading-relaxed text-slate-700 italic bg-slate-50/60 p-2.5 rounded-xl border border-slate-100 line-clamp-3">
                "{evt.achievementDescription}"
              </p>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => handleAutoCert(evt)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  evt.certificateIssued
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-2xs shadow-indigo-600/20'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{evt.certificateIssued ? 'Re-generate Certificate' : 'Auto Generate Certificate'}</span>
              </button>

              {userRole !== 'Student' && (
                <button
                  onClick={() => onDeleteEvent(evt.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                  title="Remove record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* MODAL: Register New Event Activity */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white max-w-lg w-full rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Record Student Event / Activity Achievement</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700">Select Student:</label>
                <select
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="w-full mt-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-500"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.department}) • ID: {s.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Activity Category:</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  >
                    <option value="Co-Curricular">Co-Curricular</option>
                    <option value="Technical Hackathon">Technical Hackathon</option>
                    <option value="Paper Presentation">Paper Presentation</option>
                    <option value="Sports">Sports & Athletics</option>
                    <option value="Cultural">Cultural Fest</option>
                    <option value="Extra-Curricular">Extra-Curricular</option>
                    <option value="Social Service">Social Service / NSS</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Position / Award:</label>
                  <select
                    value={formData.positionSecured}
                    onChange={(e) => setFormData({ ...formData, positionSecured: e.target.value as any })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  >
                    <option value="1st Place (Gold)">1st Place (Gold)</option>
                    <option value="2nd Place (Silver)">2nd Place (Silver)</option>
                    <option value="3rd Place (Bronze)">3rd Place (Bronze)</option>
                    <option value="Special Merit Mention">Special Merit Mention</option>
                    <option value="Active Participant">Active Participant</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Event Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. National Robotics & AI Symposium 2026"
                  value={formData.eventName}
                  onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                  className="w-full mt-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Organizing Body:</label>
                  <input
                    type="text"
                    placeholder="e.g. IEEE Student Branch"
                    value={formData.organizer}
                    onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Event Date:</label>
                  <input
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Achievement Citation / Description:</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Designed an autonomous drone system capable of real-time obstacle navigation."
                  value={formData.achievementDescription}
                  onChange={(e) => setFormData({ ...formData, achievementDescription: e.target.value })}
                  className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-md shadow-indigo-600/20"
                >
                  Save Event Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
