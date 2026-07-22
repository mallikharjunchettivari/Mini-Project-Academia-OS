import React, { useState } from 'react';
import {
  X,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  FileText,
  Sparkles,
  Award,
  AlertCircle,
  CheckCircle2,
  Download,
  Trash2,
  Plus,
  Upload,
  User,
  Shield,
  Loader2,
  Edit2
} from 'lucide-react';
import { Student, Course, AttendanceRecord, MarkRecord, FeeRecord, DocumentRecord, AIStudentAnalysis, UserRole } from '../types';

interface StudentDetailModalProps {
  student: Student | null;
  courses: Course[];
  attendance: AttendanceRecord[];
  marks: MarkRecord[];
  fees: FeeRecord[];
  documents: DocumentRecord[];
  userRole: UserRole;
  onClose: () => void;
  onUpdateStudent: (id: string, updated: Partial<Student>) => void;
  onDeleteStudent: (id: string) => void;
  onUploadDocument: (doc: Partial<DocumentRecord>) => void;
  onPayFee: (feeId: string) => void;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  student,
  courses,
  attendance,
  marks,
  fees,
  documents,
  userRole,
  onClose,
  onUpdateStudent,
  onDeleteStudent,
  onUploadDocument,
  onPayFee
}) => {
  if (!student) return null;

  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'grades' | 'attendance' | 'fees' | 'docs' | 'ai'>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: student.name,
    email: student.email,
    phone: student.phone,
    address: student.address,
    status: student.status,
    guardianName: student.guardianName || '',
    guardianPhone: student.guardianPhone || ''
  });

  // AI Report state
  const [aiReport, setAiReport] = useState<AIStudentAnalysis | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Filter student specific records
  const course = courses.find(c => c.id === student.courseId);
  const studentAttendance = attendance.filter(a => a.studentId === student.id);
  const studentMarks = marks.filter(m => m.studentId === student.id);
  const studentFees = fees.filter(f => f.studentId === student.id);
  const studentDocs = documents.filter(d => d.studentId === student.id);

  // Stats
  const totalClasses = studentAttendance.length;
  const presentClasses = studentAttendance.filter(a => a.status === 'Present').length;
  const attRate = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 100;

  const avgScore = studentMarks.length > 0
    ? Math.round(studentMarks.reduce((acc, m) => acc + (m.marksObtained / m.maxMarks) * 100, 0) / studentMarks.length)
    : 85;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStudent(student.id, editForm);
    setIsEditing(false);
  };

  const handleGenerateAiReport = async () => {
    setIsGeneratingAi(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/student-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: student.id })
      });
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      const data: AIStudentAnalysis = await response.json();
      setAiReport(data);
    } catch (err: any) {
      setAiError(err.message || 'Failed to generate AI performance report.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleDocumentSimulatedUpload = () => {
    const docName = prompt('Enter document title (e.g. Transcripts_Fall2026.pdf):');
    if (!docName) return;
    onUploadDocument({
      studentId: student.id,
      name: docName,
      type: 'PDF Document',
      size: '1.2 MB',
      uploadDate: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 z-50 animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[90vh]">
        {/* Modal Top Hero Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 p-1.5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={student.avatarUrl}
              alt={student.name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-400/30 shadow-lg"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white tracking-tight">{student.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
                  ID: {student.id}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  student.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {student.status}
                </span>
              </div>

              <p className="text-xs text-slate-300 font-medium flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-400" />
                <span>{course ? `${course.code} - ${course.name}` : 'General Studies'}</span>
              </p>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500" /> {student.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-500" /> {student.phone}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 flex items-center gap-1 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'overview', label: 'Overview & Profile', icon: User },
            { id: 'grades', label: 'Marks & Grades', icon: GraduationCap, badge: studentMarks.length },
            { id: 'attendance', label: 'Attendance Record', icon: CalendarCheck, badge: `${attRate}%` },
            { id: 'fees', label: 'Fees & Billing', icon: CreditCard },
            { id: 'docs', label: 'Documents', icon: FileText, badge: studentDocs.length },
            { id: 'ai', label: 'AI Performance Report', icon: Sparkles, highlight: true }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeModalTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveModalTab(tab.id as any)}
                className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 font-bold bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                } ${tab.highlight && !isActive ? 'text-purple-600' : ''}`}
              >
                <Icon className={`w-4 h-4 ${tab.highlight ? 'text-purple-500 animate-pulse' : ''}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isActive ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Tab Content Area */}
        <div className="p-6 overflow-y-auto flex-1 text-xs text-slate-700">
          {/* TAB 1: OVERVIEW */}
          {activeModalTab === 'overview' && (
            <div className="space-y-6">
              {!isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column: Personal Data */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Student Profile Details</h4>
                      {userRole !== 'Student' && (
                        <button
                          onClick={() => setIsEditing(true)}
                          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 text-[11px] block">Age & Gender</span>
                        <span className="font-bold text-slate-800">{student.age} years old ({student.gender})</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Enrollment Date</span>
                        <span className="font-bold text-slate-800">{student.enrolledDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Academic Status</span>
                        <span className="font-bold text-emerald-600">{student.status}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Department</span>
                        <span className="font-bold text-slate-800">{course?.department || 'Engineering'}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60">
                      <span className="text-slate-400 text-[11px] block">Residential Address</span>
                      <span className="font-medium text-slate-800">{student.address || '742 Evergreen Terrace, Springfield'}</span>
                    </div>
                  </div>

                  {/* Right Column: Guardian & Emergency */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-200/60 pb-2">
                      Guardian & Emergency Contacts
                    </h4>
                    <div className="space-y-2">
                      <div>
                        <span className="text-slate-400 text-[11px] block">Parent / Guardian Name</span>
                        <span className="font-bold text-slate-800">{student.guardianName || 'Dr. Robert Vance'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Guardian Contact Phone</span>
                        <span className="font-bold text-slate-800">{student.guardianPhone || '+1 (555) 019-9999'}</span>
                      </div>
                    </div>

                    {/* Quick Metric summary badges */}
                    <div className="pt-3 border-t border-slate-200/60 grid grid-cols-2 gap-2 text-center">
                      <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase block">Attendance Rate</span>
                        <span className="text-base font-bold text-indigo-600">{attRate}%</span>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase block">Avg Grade %</span>
                        <span className="text-base font-bold text-emerald-600">{avgScore}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* EDIT FORM */
                <form onSubmit={handleSaveEdit} className="bg-slate-50 p-5 rounded-2xl border border-indigo-200 space-y-4">
                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-200 pb-2">Edit Student Profile</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                      <input
                        type="text"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Status</label>
                      <select
                        value={editForm.status}
                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Graduated">Graduated</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Address</label>
                    <input
                      type="text"
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold shadow-xs"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: MARKS & GRADES */}
          {activeModalTab === 'grades' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Semester Gradebook</h4>
                  <p className="text-slate-400 text-[11px]">Academic exam scores & subject performance</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200">
                    Overall Score: {avgScore}%
                  </span>
                </div>
              </div>

              {studentMarks.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center text-slate-400">
                  No subject grade records found for this student.
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase font-bold text-slate-500">
                        <th className="py-2.5 px-4">Subject</th>
                        <th className="py-2.5 px-4">Score</th>
                        <th className="py-2.5 px-4">Percentage</th>
                        <th className="py-2.5 px-4">Grade</th>
                        <th className="py-2.5 px-4">Exam Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {studentMarks.map(m => {
                        const pct = Math.round((m.marksObtained / m.maxMarks) * 100);
                        const letterGrade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : 'C';

                        return (
                          <tr key={m.id} className="hover:bg-slate-50/60">
                            <td className="py-3 px-4 font-bold text-slate-800">{m.subjectName}</td>
                            <td className="py-3 px-4 text-slate-700">{m.marksObtained} / {m.maxMarks}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${pct >= 85 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                                    style={{ width: `${pct}%` }}
                                  ></div>
                                </div>
                                <span className="font-bold text-slate-800">{pct}%</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                                {letterGrade}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-slate-500 text-[11px]">{m.examDate}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ATTENDANCE */}
          {activeModalTab === 'attendance' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Attendance Log</h4>
                  <p className="text-slate-400 text-[11px]">{presentClasses} present out of {totalClasses} logged sessions</p>
                </div>
                <span className={`px-3 py-1 rounded-xl font-bold text-xs ${
                  attRate >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  Attendance Rate: {attRate}%
                </span>
              </div>

              {studentAttendance.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center text-slate-400">
                  No attendance records logged for this student yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {studentAttendance.map(att => (
                    <div key={att.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-800 text-xs">{att.date}</div>
                        {att.notes && <div className="text-[10px] text-slate-500">{att.notes}</div>}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        att.status === 'Present' ? 'bg-emerald-100 text-emerald-800' :
                        att.status === 'Absent' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {att.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: FEES */}
          {activeModalTab === 'fees' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Tuition & Invoices</h4>
                  <p className="text-slate-400 text-[11px]">Fee payments and outstanding dues</p>
                </div>
              </div>

              {studentFees.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center text-slate-400">
                  No fee records found for this student.
                </div>
              ) : (
                <div className="space-y-3">
                  {studentFees.map(f => (
                    <div key={f.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-800 text-sm">{f.description}</div>
                        <div className="text-[11px] text-slate-500">
                          Due Date: {f.dueDate} {f.paidDate ? `• Paid on ${f.paidDate}` : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-slate-900">${f.amount}</span>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          f.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {f.status}
                        </span>

                        {f.status !== 'Paid' && userRole !== 'Student' && (
                          <button
                            onClick={() => onPayFee(f.id)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-2xs"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: DOCUMENTS */}
          {activeModalTab === 'docs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Student Documents & Verification</h4>
                  <p className="text-slate-400 text-[11px]">Identity proofs, transcripts, certificates</p>
                </div>
                {userRole !== 'Student' && (
                  <button
                    onClick={handleDocumentSimulatedUpload}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow-xs"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload File
                  </button>
                )}
              </div>

              {studentDocs.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center text-slate-400">
                  No uploaded documents on record.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {studentDocs.map(doc => (
                    <div key={doc.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-800 text-xs truncate max-w-[180px]">{doc.name}</div>
                          <div className="text-[10px] text-slate-400">{doc.type} • {doc.size}</div>
                        </div>
                      </div>
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); alert(`Simulated downloading ${doc.name}`); }}
                        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: AI PERFORMANCE REPORT */}
          {activeModalTab === 'ai' && (
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 p-5 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 border border-indigo-500/30">
                <div>
                  <h4 className="font-bold text-sm text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                    Gemini AI Academic Performance Synthesis
                  </h4>
                  <p className="text-xs text-indigo-200/80 mt-1 max-w-xl">
                    Generate an instant AI evaluation analyzing academic trends, attendance risk, key strengths, and personalized faculty intervention recommendations.
                  </p>
                </div>

                <button
                  id="btn-generate-ai-report"
                  onClick={handleGenerateAiReport}
                  disabled={isGeneratingAi}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-bold text-xs shadow-lg transition-all shrink-0 flex items-center gap-2 cursor-pointer"
                >
                  {isGeneratingAi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analyzing Student...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{aiReport ? 'Re-generate AI Analysis' : 'Generate AI Report'}</span>
                    </>
                  )}
                </button>
              </div>

              {aiError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                  {aiError}
                </div>
              )}

              {aiReport && (
                <div className="bg-slate-50 p-5 rounded-2xl border border-indigo-200 space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">AI Executive Summary</span>
                    <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 font-bold text-xs">
                      Predicted Grade: {aiReport.predictedGradeRange}
                    </span>
                  </div>

                  <p className="text-xs text-slate-800 font-medium leading-relaxed bg-white p-3.5 rounded-xl border border-slate-200/80">
                    {aiReport.overallSummary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                      <span className="font-bold text-indigo-700 text-xs block">Academic & Mastery Insight</span>
                      <p className="text-slate-600 text-xs">{aiReport.academicPerformance}</p>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                      <span className="font-bold text-indigo-700 text-xs block">Attendance & Engagement</span>
                      <p className="text-slate-600 text-xs">{aiReport.attendanceInsight}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Strengths */}
                    <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200/80 space-y-2">
                      <h5 className="font-bold text-emerald-800 text-xs uppercase tracking-wide">Key Strengths</h5>
                      <ul className="space-y-1">
                        {aiReport.keyStrengths?.map((str, i) => (
                          <li key={i} className="flex items-start gap-2 text-slate-700 text-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Areas for Improvement */}
                    <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/80 space-y-2">
                      <h5 className="font-bold text-amber-800 text-xs uppercase tracking-wide">Growth Opportunities</h5>
                      <ul className="space-y-1">
                        {aiReport.areasForImprovement?.map((area, i) => (
                          <li key={i} className="flex items-start gap-2 text-slate-700 text-xs">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                            <span>{area}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Recommended Action Plan */}
                  <div className="bg-white p-4 rounded-xl border border-indigo-200 space-y-2">
                    <h5 className="font-bold text-indigo-900 text-xs uppercase tracking-wide">Faculty & Student Action Plan</h5>
                    <ol className="space-y-1.5 list-decimal list-inside text-slate-700 text-xs font-medium">
                      {aiReport.recommendedActionPlan?.map((plan, i) => (
                        <li key={i} className="leading-snug">{plan}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          {userRole !== 'Student' ? (
            <button
              onClick={() => {
                if (confirm(`Are you sure you want to delete ${student.name}?`)) {
                  onDeleteStudent(student.id);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Delete Student
            </button>
          ) : <div />}

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close Record
          </button>
        </div>
      </div>
    </div>
  );
};
