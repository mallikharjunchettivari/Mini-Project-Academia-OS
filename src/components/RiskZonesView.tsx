import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Users,
  CheckCircle2,
  Sparkles,
  Send,
  MessageSquare,
  Clock,
  Filter,
  Plus,
  X,
  FileText,
  ChevronRight,
  TrendingDown,
  UserCheck,
  Award,
  BookOpen,
  CalendarCheck,
  Check
} from 'lucide-react';
import { Student, Course, AttendanceRecord, MarkRecord, AdvisoryNote, UserProfile, UserRole } from '../types';

interface RiskZonesViewProps {
  students: Student[];
  courses: Course[];
  attendance: AttendanceRecord[];
  marks: MarkRecord[];
  advisories: AdvisoryNote[];
  currentUser: UserProfile;
  userRole: UserRole;
  onAddAdvisory: (advisory: Partial<AdvisoryNote>) => void;
  onUpdateAdvisory: (id: string, updated: Partial<AdvisoryNote>) => void;
  onSelectStudent: (student: Student) => void;
}

export const RiskZonesView: React.FC<RiskZonesViewProps> = ({
  students,
  courses,
  attendance,
  marks,
  advisories,
  currentUser,
  userRole,
  onAddAdvisory,
  onUpdateAdvisory,
  onSelectStudent
}) => {
  const [filterZone, setFilterZone] = useState<'ALL' | 'CRITICAL' | 'ATTENDANCE' | 'MARKS' | 'SKILLS'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentForAdvise, setSelectedStudentForAdvise] = useState<Student | null>(null);

  // Form state for creating advisory
  const [adviseTitle, setAdviseTitle] = useState('');
  const [adviseCategory, setAdviseCategory] = useState<AdvisoryNote['riskCategory']>('Attendance Risk');
  const [adviseUrgency, setAdviseUrgency] = useState<AdvisoryNote['urgency']>('High');
  const [adviseText, setAdviseText] = useState('');
  const [actionStepInput, setActionStepInput] = useState('');
  const [actionPlan, setActionPlan] = useState<string[]>([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // State for student response input
  const [replyingAdviseId, setReplyingAdviseId] = useState<string | null>(null);
  const [studentReplyText, setStudentReplyText] = useState('');

  // Calculate risk profile for each student
  const studentRiskProfiles = students.map(student => {
    const sCourse = courses.find(c => c.id === student.courseId);
    const sAtt = attendance.filter(a => a.studentId === student.id);
    const sPresent = sAtt.filter(a => a.status === 'Present').length;
    const attPct = sAtt.length > 0 ? Math.round((sPresent / sAtt.length) * 100) : 100;

    const sMarks = marks.filter(m => m.studentId === student.id);
    const avgGrade = sMarks.length > 0
      ? Math.round(sMarks.reduce((sum, m) => sum + (m.marksObtained / m.maxMarks) * 100, 0) / sMarks.length)
      : 85;

    const isAttRisk = attPct < 75;
    const isGradeRisk = avgGrade < 70;
    const isCritical = attPct < 60 || avgGrade < 65 || student.status === 'On Leave';

    // Student active advisories
    const studentAdvisories = advisories.filter(a => a.studentId === student.id);

    return {
      student,
      course: sCourse,
      attPct,
      avgGrade,
      isAttRisk,
      isGradeRisk,
      isCritical,
      advisories: studentAdvisories
    };
  });

  // Filter list of risk profiles
  const atRiskProfiles = studentRiskProfiles.filter(p => {
    const matchesSearch =
      p.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.student.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterZone === 'CRITICAL') return p.isCritical;
    if (filterZone === 'ATTENDANCE') return p.isAttRisk;
    if (filterZone === 'MARKS') return p.isGradeRisk;
    if (filterZone === 'SKILLS') return p.advisories.some(a => a.riskCategory === 'Skill Gap');

    // Default 'ALL': show students who have any risk factor OR have active advisories
    return p.isAttRisk || p.isGradeRisk || p.isCritical || p.advisories.length > 0;
  });

  // Count summaries
  const totalCritical = studentRiskProfiles.filter(p => p.isCritical).length;
  const totalAttRisk = studentRiskProfiles.filter(p => p.isAttRisk).length;
  const totalGradeRisk = studentRiskProfiles.filter(p => p.isGradeRisk).length;

  // AI Generator helper
  const handleGenerateAIAdvisory = async (student: Student) => {
    setIsGeneratingAI(true);
    try {
      const res = await fetch('/api/ai/generate-advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          riskCategory: adviseCategory,
          customFocus: 'Include clear, supportive advice and required makeup steps.'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAdviseTitle(data.title || `Academic Intervention Plan for ${student.name}`);
        setAdviseText(data.adviceText || '');
        if (data.actionPlan && Array.isArray(data.actionPlan)) {
          setActionPlan(data.actionPlan);
        }
        if (data.urgency) {
          setAdviseUrgency(data.urgency);
        }
      }
    } catch (e) {
      console.error('Failed to generate AI advisory:', e);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleAddActionStep = () => {
    if (actionStepInput.trim()) {
      setActionPlan(prev => [...prev, actionStepInput.trim()]);
      setActionStepInput('');
    }
  };

  const handleRemoveActionStep = (idx: number) => {
    setActionPlan(prev => prev.filter((_, i) => i !== idx));
  };

  const handleCreateAdvisorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForAdvise || !adviseTitle || !adviseText) return;

    onAddAdvisory({
      studentId: selectedStudentForAdvise.id,
      studentName: selectedStudentForAdvise.name,
      authorName: currentUser.name || 'Faculty Advisor',
      authorRole: currentUser.title || 'Academic Advisor',
      riskCategory: adviseCategory,
      urgency: adviseUrgency,
      title: adviseTitle,
      adviceText: adviseText,
      actionPlan: actionPlan.length > 0 ? actionPlan : ['Attend weekly office hours', 'Submit pending coursework'],
      status: 'Active'
    });

    // Reset modal state
    setSelectedStudentForAdvise(null);
    setAdviseTitle('');
    setAdviseText('');
    setActionPlan([]);
  };

  // Student Reply Handler
  const handleStudentReplySubmit = (adviseId: string) => {
    if (!studentReplyText.trim()) return;

    onUpdateAdvisory(adviseId, {
      status: 'Acknowledged',
      studentResponse: studentReplyText.trim(),
      studentResponseDate: new Date().toISOString().split('T')[0]
    });

    setReplyingAdviseId(null);
    setStudentReplyText('');
  };

  // If Logged In as Student: Filter view to current student's advisories & risk
  const loggedInStudentId = currentUser.studentId || 's4';
  const myStudentProfile = studentRiskProfiles.find(p => p.student.id === loggedInStudentId) || studentRiskProfiles[0];
  const myAdvisories = advisories.filter(a => a.studentId === (myStudentProfile?.student.id || 's4'));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-rose-500/20">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                Early Warning & Intervention Center
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {userRole === 'Student' ? 'My Academic Advisory & Action Center' : 'Risk Zones & Faculty Advisories'}
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
              {userRole === 'Student'
                ? `Personalized feedback and action plans assigned by your course instructors and department advisors.`
                : `Monitor attendance deficits, low exam marks, and skill gaps across all enrolled students. Issue AI-assisted intervention notes directly.`}
            </p>
          </div>

          {userRole !== 'Student' && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-extrabold text-rose-400">{atRiskProfiles.length}</div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Students Under Watch</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STUDENT ROLE VIEW */}
      {userRole === 'Student' ? (
        <div className="space-y-6">
          {/* My Risk Status Summary Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="text-xs font-semibold text-slate-500 mb-1">My Attendance Level</div>
              <div className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <span className={myStudentProfile.attPct < 75 ? 'text-rose-600' : 'text-emerald-600'}>
                  {myStudentProfile.attPct}%
                </span>
                {myStudentProfile.attPct < 75 && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-rose-100 text-rose-700">
                    Below 75% Threshold
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Keep attendance &gt;=75% to maintain exam eligibility.</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="text-xs font-semibold text-slate-500 mb-1">My Average Score</div>
              <div className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <span className={myStudentProfile.avgGrade < 70 ? 'text-amber-600' : 'text-indigo-600'}>
                  {myStudentProfile.avgGrade}%
                </span>
                <span className="text-xs text-slate-500 font-medium">(Cumulative)</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Target 80%+ for honor roll consideration.</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="text-xs font-semibold text-slate-500 mb-1">Active Staff Advisories</div>
              <div className="text-2xl font-bold text-indigo-600">
                {myAdvisories.length} Note{myAdvisories.length !== 1 ? 's' : ''}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Review instructions and submit acknowledgements.</p>
            </div>
          </div>

          {/* Student Advisory Notes List */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              Official Staff Advice & Action Plans
            </h3>

            {myAdvisories.length === 0 ? (
              <div className="text-center py-12 text-slate-500 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-slate-800">You have no active risk warnings</h4>
                <p className="text-xs text-slate-500">Your attendance and marks are in good standing.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myAdvisories.map(adv => (
                  <div
                    key={adv.id}
                    className="p-5 rounded-2xl border border-indigo-100 bg-indigo-50/30 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100/80 pb-3">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          adv.urgency === 'High' ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {adv.urgency} Urgency
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                          {adv.riskCategory}
                        </span>
                        <span className="text-xs text-slate-400">• {adv.createdAt}</span>
                      </div>

                      <div className="text-xs text-slate-600 font-semibold">
                        From: <strong className="text-slate-900">{adv.authorName}</strong> ({adv.authorRole})
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{adv.title}</h4>
                      <p className="text-xs text-slate-700 mt-1 leading-relaxed bg-white p-3 rounded-xl border border-slate-200/80">
                        "{adv.adviceText}"
                      </p>
                    </div>

                    {/* Action Plan */}
                    {adv.actionPlan && adv.actionPlan.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-xs font-bold text-slate-800">Required Action Steps:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {adv.actionPlan.map((step, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs bg-white p-2 rounded-lg border border-slate-200 text-slate-800">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Student Response Section */}
                    {adv.studentResponse ? (
                      <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                        <div className="font-bold flex items-center justify-between">
                          <span>Your Acknowledgement ({adv.studentResponseDate}):</span>
                          <span className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px] uppercase font-bold">
                            Acknowledged
                          </span>
                        </div>
                        <p className="italic">"{adv.studentResponse}"</p>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-indigo-100">
                        {replyingAdviseId === adv.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={studentReplyText}
                              onChange={(e) => setStudentReplyText(e.target.value)}
                              placeholder="Write a response note to your advisor (e.g. 'I have met with Dr. Hopper and completed worksheet #4')..."
                              rows={2}
                              className="w-full p-2.5 bg-white border border-indigo-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setReplyingAdviseId(null)}
                                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleStudentReplySubmit(adv.id)}
                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm"
                              >
                                Submit Acknowledgement
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setReplyingAdviseId(adv.id)}
                            className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>Acknowledge Advice & Post Response</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* STAFF / FACULTY ROLE VIEW */
        <div className="space-y-6">
          {/* Metrics summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              onClick={() => setFilterZone('CRITICAL')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                filterZone === 'CRITICAL' ? 'bg-rose-500 text-white border-rose-600 shadow-md' : 'bg-white border-slate-200 hover:border-rose-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-semibold ${filterZone === 'CRITICAL' ? 'text-rose-100' : 'text-slate-500'}`}>
                  Critical Risk (<span className="font-bold">60%</span>)
                </span>
                <ShieldAlert className={`w-4 h-4 ${filterZone === 'CRITICAL' ? 'text-white' : 'text-rose-500'}`} />
              </div>
              <div className={`text-2xl font-extrabold ${filterZone === 'CRITICAL' ? 'text-white' : 'text-rose-600'}`}>
                {totalCritical}
              </div>
            </div>

            <div
              onClick={() => setFilterZone('ATTENDANCE')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                filterZone === 'ATTENDANCE' ? 'bg-amber-500 text-white border-amber-600 shadow-md' : 'bg-white border-slate-200 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-semibold ${filterZone === 'ATTENDANCE' ? 'text-amber-100' : 'text-slate-500'}`}>
                  Attendance Deficit (&lt;75%)
                </span>
                <CalendarCheck className={`w-4 h-4 ${filterZone === 'ATTENDANCE' ? 'text-white' : 'text-amber-500'}`} />
              </div>
              <div className={`text-2xl font-extrabold ${filterZone === 'ATTENDANCE' ? 'text-white' : 'text-amber-600'}`}>
                {totalAttRisk}
              </div>
            </div>

            <div
              onClick={() => setFilterZone('MARKS')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                filterZone === 'MARKS' ? 'bg-indigo-600 text-white border-indigo-700 shadow-md' : 'bg-white border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-semibold ${filterZone === 'MARKS' ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Academic Score Deficit (&lt;70%)
                </span>
                <BookOpen className={`w-4 h-4 ${filterZone === 'MARKS' ? 'text-white' : 'text-indigo-600'}`} />
              </div>
              <div className={`text-2xl font-extrabold ${filterZone === 'MARKS' ? 'text-white' : 'text-indigo-600'}`}>
                {totalGradeRisk}
              </div>
            </div>

            <div
              onClick={() => setFilterZone('ALL')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                filterZone === 'ALL' ? 'bg-slate-900 text-white border-slate-950 shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-semibold ${filterZone === 'ALL' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Total Advisories Sent
                </span>
                <MessageSquare className={`w-4 h-4 ${filterZone === 'ALL' ? 'text-white' : 'text-slate-700'}`} />
              </div>
              <div className={`text-2xl font-extrabold ${filterZone === 'ALL' ? 'text-white' : 'text-slate-900'}`}>
                {advisories.length}
              </div>
            </div>
          </div>

          {/* Filter Bar & Search */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" />
                Filter Zone:
              </span>
              {[
                { id: 'ALL', label: 'All At-Risk' },
                { id: 'CRITICAL', label: 'Critical Risk' },
                { id: 'ATTENDANCE', label: 'Attendance Risk' },
                { id: 'MARKS', label: 'Score Risk' },
                { id: 'SKILLS', label: 'Skill Gap' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilterZone(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    filterZone === tab.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student name or ID..."
              className="w-full md:w-64 px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* At-Risk Students Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {atRiskProfiles.map(profile => {
              return (
                <div
                  key={profile.student.id}
                  className="bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-300 shadow-2xs transition-all p-5 flex flex-col justify-between space-y-4"
                >
                  <div>
                    {/* Header line */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {profile.course ? profile.course.code : 'Unassigned'}
                      </span>
                      <div className="flex items-center gap-1">
                        {profile.isCritical && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700 border border-rose-300">
                            CRITICAL
                          </span>
                        )}
                        {profile.isAttRisk && !profile.isCritical && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                            ATTENDANCE
                          </span>
                        )}
                        {profile.isGradeRisk && !profile.isCritical && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800">
                            MARKS
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Student Identity */}
                    <div
                      onClick={() => onSelectStudent(profile.student)}
                      className="flex items-center gap-3 cursor-pointer group mb-3"
                    >
                      <img
                        src={profile.student.avatarUrl}
                        alt={profile.student.name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 group-hover:scale-105 transition-transform"
                      />
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {profile.student.name}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-mono">ID: {profile.student.id} • {profile.student.email}</p>
                      </div>
                    </div>

                    {/* Risk Indicators Row */}
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-xs font-semibold">
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">Attendance Rate</div>
                        <div className={profile.attPct < 75 ? 'text-rose-600 font-extrabold' : 'text-emerald-600 font-bold'}>
                          {profile.attPct}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">Avg Grade Score</div>
                        <div className={profile.avgGrade < 70 ? 'text-amber-600 font-extrabold' : 'text-indigo-600 font-bold'}>
                          {profile.avgGrade}%
                        </div>
                      </div>
                    </div>

                    {/* Existing Advisories Log for this student */}
                    {profile.advisories.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Past Staff Advisories ({profile.advisories.length}):
                        </div>
                        {profile.advisories.map(adv => (
                          <div key={adv.id} className="text-xs p-2 rounded-lg bg-slate-100/70 border border-slate-200">
                            <div className="flex items-center justify-between font-bold text-slate-800 text-[11px]">
                              <span className="truncate max-w-[160px]">{adv.title}</span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold ${
                                adv.status === 'Acknowledged' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {adv.status}
                              </span>
                            </div>
                            {adv.studentResponse && (
                              <p className="text-[10px] text-emerald-700 italic mt-0.5 truncate">
                                Response: "{adv.studentResponse}"
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Give Advice Action Button */}
                  <button
                    onClick={() => {
                      setSelectedStudentForAdvise(profile.student);
                      setAdviseTitle(`Academic Support & Intervention for ${profile.student.name}`);
                      setAdviseCategory(profile.isAttRisk ? 'Attendance Risk' : 'Academic Score Risk');
                      setAdviseUrgency(profile.isCritical ? 'High' : 'Medium');
                      setAdviseText('');
                      setActionPlan([]);
                    }}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Issue Staff Advisory</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Staff Create Advisory Modal */}
      {selectedStudentForAdvise && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Issue Intervention Advice: {selectedStudentForAdvise.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    ID: {selectedStudentForAdvise.id} • {selectedStudentForAdvise.email}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudentForAdvise(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Assistant Quick Generator Banner */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-900 via-purple-950 to-slate-900 text-white flex items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2 text-xs">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <div className="font-bold">Auto-Draft with Gemini AI</div>
                  <div className="text-[10px] text-indigo-200">Generates custom advice & action plan from student records</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleGenerateAIAdvisory(selectedStudentForAdvise)}
                disabled={isGeneratingAI}
                className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGeneratingAI ? 'Drafting...' : 'AI Draft'}</span>
              </button>
            </div>

            <form onSubmit={handleCreateAdvisorySubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Risk Category</label>
                  <select
                    value={adviseCategory}
                    onChange={(e) => setAdviseCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium"
                  >
                    <option value="Attendance Risk">Attendance Risk</option>
                    <option value="Academic Score Risk">Academic Score Risk</option>
                    <option value="Skill Gap">Skill Gap</option>
                    <option value="General Guidance">General Guidance</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Urgency Level</label>
                  <select
                    value={adviseUrgency}
                    onChange={(e) => setAdviseUrgency(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium"
                  >
                    <option value="High">High / Immediate</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low / Informational</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Advisory Title *</label>
                <input
                  type="text"
                  required
                  value={adviseTitle}
                  onChange={(e) => setAdviseTitle(e.target.value)}
                  placeholder="e.g. Mandatory Attendance & Remedial Lab Guidance"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Advice & Guidance Message *</label>
                <textarea
                  required
                  rows={3}
                  value={adviseText}
                  onChange={(e) => setAdviseText(e.target.value)}
                  placeholder="Provide clear, empathetic guidance explaining why this advice is issued and how faculty can assist..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                />
              </div>

              {/* Action Plan items list */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mandatory Student Action Steps</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={actionStepInput}
                    onChange={(e) => setActionStepInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddActionStep();
                      }
                    }}
                    placeholder="e.g. Attend Friday Remedial Math Session..."
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleAddActionStep}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold"
                  >
                    Add Step
                  </button>
                </div>

                {actionPlan.length > 0 && (
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {actionPlan.map((step, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800">
                        <span className="font-medium">• {step}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveActionStep(idx)}
                          className="text-slate-400 hover:text-rose-600 p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForAdvise(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-md shadow-indigo-600/20 cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Advisory Note</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
