import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Users,
  GraduationCap,
  Sparkles,
  Search,
  CheckCircle,
  HelpCircle,
  Loader2,
  X,
  FileText
} from 'lucide-react';
import { Course, Student, QuizQuestion, UserRole } from '../types';

interface CoursesViewProps {
  courses: Course[];
  students: Student[];
  userRole: UserRole;
  onAddCourse: (newCourse: Partial<Course>) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({
  courses,
  students,
  userRole,
  onAddCourse
}) => {
  const [search, setSearch] = useState('');
  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
  const [courseForm, setCourseForm] = useState({
    code: '',
    name: '',
    description: '',
    credits: 4,
    instructor: '',
    department: 'Computer Science',
    semester: 'Fall 2026'
  });

  // Quiz Generator modal state
  const [quizCourse, setQuizCourse] = useState<Course | null>(null);
  const [quizTopic, setQuizTopic] = useState('');
  const [questions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const filteredCourses = courses.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.instructor.toLowerCase().includes(search.toLowerCase()) ||
    c.department.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.code || !courseForm.name) return;
    onAddCourse(courseForm);
    setIsAddCourseModalOpen(false);
    setCourseForm({
      code: '',
      name: '',
      description: '',
      credits: 4,
      instructor: '',
      department: 'Computer Science',
      semester: 'Fall 2026'
    });
  };

  const handleGenerateQuiz = async () => {
    if (!quizCourse) return;
    setIsGeneratingQuiz(true);
    setQuizQuestions(null);
    setSelectedAnswers({});
    setShowResults(false);

    try {
      const response = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseName: quizCourse.name,
          topic: quizTopic || 'Core Fundamentals',
          numberOfQuestions: 3
        })
      });
      const data = await response.json();
      setQuizQuestions(data);
    } catch (err) {
      alert('Failed to generate AI Quiz. Please try again.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            Academic Courses & Curriculums
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Active programs, syllabus details, faculty lead, and AI Quiz generators ({courses.length} courses)
          </p>
        </div>

        {userRole !== 'Student' && (
          <button
            onClick={() => setIsAddCourseModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Course</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter courses by code, name, department, or faculty..."
          className="w-full text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none"
        />
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map(c => {
          const enrolledCount = students.filter(s => s.courseId === c.id).length;

          return (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-mono">
                    {c.code}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    {c.credits} Credits
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {c.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400 text-[11px]">Department:</span>
                    <span className="font-semibold text-slate-800">{c.department}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400 text-[11px]">Lead Instructor:</span>
                    <span className="font-semibold text-slate-800">{c.instructor}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400 text-[11px]">Enrolled Roster:</span>
                    <span className="font-bold text-indigo-600 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {enrolledCount} Students
                    </span>
                  </div>
                </div>
              </div>

              {/* Action: AI Practice Quiz */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    setQuizCourse(c);
                    setQuizTopic('');
                    setQuizQuestions(null);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all cursor-pointer border border-indigo-200/60"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Generate AI Practice Quiz</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Course Modal */}
      {isAddCourseModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Create Academic Course</h3>
              <button onClick={() => setIsAddCourseModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS-202"
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Credits</label>
                  <input
                    type="number"
                    value={courseForm.credits}
                    onChange={(e) => setCourseForm({ ...courseForm, credits: parseInt(e.target.value) || 3 })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operating Systems & Kernel Design"
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={courseForm.department}
                  onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lead Instructor</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Grace Hopper"
                  value={courseForm.instructor}
                  onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddCourseModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-2xs"
                >
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Practice Quiz Modal */}
      {quizCourse && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide">AI Learning Engine</span>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" /> Quiz Generator: {quizCourse.code}
                </h3>
              </div>
              <button onClick={() => setQuizCourse(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!questions ? (
              <div className="space-y-4 py-2">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Specific Topic or Sub-module (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Memory Paging, SQL Indexing, or Neural Backpropagation"
                    value={quizTopic}
                    onChange={(e) => setQuizTopic(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 text-indigo-900 text-xs leading-relaxed">
                  Gemini API will construct 3 multiple-choice evaluation questions designed to test knowledge on this course curriculum.
                </div>

                <button
                  onClick={handleGenerateQuiz}
                  disabled={isGeneratingQuiz}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isGeneratingQuiz ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Synthesizing Practice Questions...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Quiz Questions</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              /* Quiz Display */
              <div className="space-y-4">
                <div className="space-y-4">
                  {questions.map((q, qIndex) => (
                    <div key={qIndex} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                      <h4 className="font-bold text-slate-900 text-xs">{qIndex + 1}. {q.question}</h4>
                      <div className="space-y-1.5 pl-2">
                        {q.options.map((opt, oIndex) => {
                          const isSelected = selectedAnswers[qIndex] === oIndex;
                          const isCorrect = q.correctAnswerIndex === oIndex;

                          let btnStyle = 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300';
                          if (showResults) {
                            if (isCorrect) btnStyle = 'bg-emerald-100 border-emerald-300 text-emerald-900 font-bold';
                            else if (isSelected) btnStyle = 'bg-rose-100 border-rose-300 text-rose-900 font-bold';
                          } else if (isSelected) {
                            btnStyle = 'bg-indigo-100 border-indigo-400 text-indigo-900 font-bold';
                          }

                          return (
                            <button
                              key={oIndex}
                              onClick={() => {
                                if (!showResults) {
                                  setSelectedAnswers({ ...selectedAnswers, [qIndex]: oIndex });
                                }
                              }}
                              className={`w-full text-left p-2 rounded-xl border text-xs transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {showResults && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {showResults && (
                        <div className="mt-2 p-2.5 bg-white rounded-xl border border-indigo-100 text-[11px] text-indigo-950">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    onClick={handleGenerateQuiz}
                    className="text-indigo-600 font-semibold text-xs hover:underline"
                  >
                    Generate New Quiz
                  </button>

                  {!showResults ? (
                    <button
                      onClick={() => setShowResults(true)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold"
                    >
                      Check Answers
                    </button>
                  ) : (
                    <button
                      onClick={() => setQuizCourse(null)}
                      className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold"
                    >
                      Done
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
