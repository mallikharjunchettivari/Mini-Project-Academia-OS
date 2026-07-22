import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Search,
  FileText,
  Award,
  Download,
  Printer,
  Trash2,
  X,
  Sparkles,
  CheckCircle
} from 'lucide-react';
import { MarkRecord, Student, Course, UserRole } from '../types';

interface GradesViewProps {
  marks: MarkRecord[];
  students: Student[];
  courses: Course[];
  userRole: UserRole;
  onAddMark: (newMark: Partial<MarkRecord>) => void;
  onDeleteMark: (id: string) => void;
}

export const GradesView: React.FC<GradesViewProps> = ({
  marks,
  students,
  courses,
  userRole,
  onAddMark,
  onDeleteMark
}) => {
  const [search, setSearch] = useState('');
  const [selectedStudentFilter, setSelectedStudentFilter] = useState('ALL');
  const [isAddMarkModalOpen, setIsAddMarkModalOpen] = useState(false);
  const [transcriptStudent, setTranscriptStudent] = useState<Student | null>(null);

  // Mark Form State
  const [markForm, setMarkForm] = useState({
    studentId: students[0]?.id || 's1',
    subjectName: '',
    marksObtained: 85,
    maxMarks: 100,
    examDate: new Date().toISOString().split('T')[0],
    semester: 'Fall 2026'
  });

  const filteredMarks = marks.filter(m => {
    const student = students.find(s => s.id === m.studentId);
    const matchesSearch =
      m.subjectName.toLowerCase().includes(search.toLowerCase()) ||
      (student && student.name.toLowerCase().includes(search.toLowerCase()));

    const matchesStudent = selectedStudentFilter === 'ALL' || m.studentId === selectedStudentFilter;

    return matchesSearch && matchesStudent;
  });

  const handleCreateMark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!markForm.subjectName) return;
    onAddMark(markForm);
    setIsAddMarkModalOpen(false);
    setMarkForm({
      studentId: students[0]?.id || 's1',
      subjectName: '',
      marksObtained: 85,
      maxMarks: 100,
      examDate: new Date().toISOString().split('T')[0],
      semester: 'Fall 2026'
    });
  };

  const handlePrintTranscript = () => {
    window.print();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-600" />
            Gradebook & Exam Results
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Academic evaluation results, subject GPA scores, and official transcript generation ({filteredMarks.length} records)
          </p>
        </div>

        {userRole !== 'Student' && (
          <button
            onClick={() => setIsAddMarkModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Grade Score</span>
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by subject or student..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>Filter Student:</span>
            <select
              value={selectedStudentFilter}
              onChange={(e) => setSelectedStudentFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none"
            >
              <option value="ALL">All Students</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grade Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider font-bold text-slate-500">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Subject Title</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Percentage</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4">Exam Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredMarks.map(m => {
                const student = students.find(s => s.id === m.studentId);
                const pct = Math.round((m.marksObtained / m.maxMarks) * 100);
                const letterGrade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : 'C';

                return (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4">
                      {student ? (
                        <div className="flex items-center gap-2.5">
                          <img src={student.avatarUrl} alt={student.name} className="w-7 h-7 rounded-full object-cover" />
                          <div>
                            <div className="font-bold text-slate-900">{student.name}</div>
                            <div className="text-[10px] text-slate-400">{student.id}</div>
                          </div>
                        </div>
                      ) : 'Unknown Student'}
                    </td>

                    <td className="py-3 px-4 font-bold text-slate-800">{m.subjectName}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{m.marksObtained} / {m.maxMarks}</td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct >= 85 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                        <span className="font-bold">{pct}%</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded font-extrabold text-[11px] ${
                        pct >= 80 ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'
                      }`}>
                        {letterGrade}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{m.examDate}</td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {student && (
                          <button
                            onClick={() => setTranscriptStudent(student)}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-all"
                            title="Generate Transcript"
                          >
                            Transcript
                          </button>
                        )}

                        {userRole !== 'Student' && (
                          <button
                            onClick={() => onDeleteMark(m.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Grade Modal */}
      {isAddMarkModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Record Exam Grade</h3>
              <button onClick={() => setIsAddMarkModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMark} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Student *</label>
                <select
                  value={markForm.studentId}
                  onChange={(e) => setMarkForm({ ...markForm, studentId: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Data Structures & Algorithms"
                  value={markForm.subjectName}
                  onChange={(e) => setMarkForm({ ...markForm, subjectName: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Score Obtained</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={markForm.marksObtained}
                    onChange={(e) => setMarkForm({ ...markForm, marksObtained: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Max Score</label>
                  <input
                    type="number"
                    value={markForm.maxMarks}
                    onChange={(e) => setMarkForm({ ...markForm, maxMarks: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Exam Date</label>
                <input
                  type="date"
                  value={markForm.examDate}
                  onChange={(e) => setMarkForm({ ...markForm, examDate: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddMarkModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-2xs"
                >
                  Record Mark
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Official Transcript Modal */}
      {transcriptStudent && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 space-y-6 print:p-0 print:border-none my-auto">
            {/* Modal Actions Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 print:hidden">
              <span className="font-bold text-slate-800 text-sm">Official Academic Transcript Preview</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintTranscript}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / PDF
                </button>
                <button onClick={() => setTranscriptStudent(null)} className="text-slate-400 hover:text-slate-600 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Transcript Printable Sheet */}
            <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-200 space-y-6">
              {/* Institution Seal & Title */}
              <div className="text-center space-y-1 border-b border-slate-200 pb-4">
                <div className="w-12 h-12 bg-slate-900 text-indigo-400 rounded-xl flex items-center justify-center mx-auto mb-2 font-bold text-lg shadow-md">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wide">University Academic Registrar</h2>
                <p className="text-[11px] text-slate-500">Official Student Academic Evaluation & Cumulative Performance Record</p>
              </div>

              {/* Student Metadata Box */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-white p-4 rounded-xl border border-slate-200/80">
                <div>
                  <span className="text-slate-400 text-[10px] block font-semibold uppercase">Student Name</span>
                  <span className="font-bold text-slate-900 text-sm">{transcriptStudent.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block font-semibold uppercase">Student ID</span>
                  <span className="font-mono font-bold text-slate-900">{transcriptStudent.id}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block font-semibold uppercase">Program</span>
                  <span className="font-semibold text-slate-800">
                    {courses.find(c => c.id === transcriptStudent.courseId)?.name || 'General Computer Science'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block font-semibold uppercase">Enrollment Date</span>
                  <span className="font-semibold text-slate-800">{transcriptStudent.enrolledDate}</span>
                </div>
              </div>

              {/* Course Grade List */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                      <th className="py-2 px-3">Subject Module</th>
                      <th className="py-2 px-3">Max Score</th>
                      <th className="py-2 px-3">Obtained</th>
                      <th className="py-2 px-3">Percentage</th>
                      <th className="py-2 px-3">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {marks.filter(m => m.studentId === transcriptStudent.id).map(m => {
                      const pct = Math.round((m.marksObtained / m.maxMarks) * 100);
                      const letterGrade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : 'C';
                      return (
                        <tr key={m.id}>
                          <td className="py-2 px-3 font-bold text-slate-800">{m.subjectName}</td>
                          <td className="py-2 px-3 text-slate-500">{m.maxMarks}</td>
                          <td className="py-2 px-3 font-bold text-slate-900">{m.marksObtained}</td>
                          <td className="py-2 px-3 font-semibold">{pct}%</td>
                          <td className="py-2 px-3 font-extrabold text-indigo-600">{letterGrade}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Signature Block */}
              <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-slate-500 text-[10px]">
                <div>
                  <p className="font-bold text-slate-800">Date Issued: {new Date().toLocaleDateString()}</p>
                  <p>Certified Official Record</p>
                </div>
                <div className="text-right">
                  <div className="h-8 border-b border-slate-300 w-36 mb-1"></div>
                  <p className="font-bold text-slate-800">Office of the Registrar</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
