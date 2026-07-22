import React, { useState, useEffect, useRef } from 'react';
import {
  Award,
  Sparkles,
  Printer,
  Download,
  Share2,
  CheckCircle2,
  Plus,
  Trash2,
  Eye,
  FileText,
  Search,
  User,
  Building2,
  Calendar,
  Layers,
  Crown,
  ShieldCheck,
  RefreshCw,
  Stamp
} from 'lucide-react';
import { Student, CertificateRecord, UserProfile, UserRole } from '../types';

interface CertificateGeneratorViewProps {
  students: Student[];
  certificates: CertificateRecord[];
  userRole: UserRole;
  currentUser: UserProfile;
  onAddCertificate: (cert: CertificateRecord) => void;
  onDeleteCertificate: (id: string) => void;
}

export const CertificateGeneratorView: React.FC<CertificateGeneratorViewProps> = ({
  students,
  certificates,
  userRole,
  currentUser,
  onAddCertificate,
  onDeleteCertificate
}) => {
  const [activeTab, setActiveTab] = useState<'builder' | 'history'>('builder');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [customStudentName, setCustomStudentName] = useState<string>('');
  const [customDepartment, setCustomDepartment] = useState<string>('CSE');

  const [certificateType, setCertificateType] = useState<CertificateRecord['certificateType']>('Academic Excellence');
  const [theme, setTheme] = useState<'gold' | 'emerald' | 'burgundy'>('gold');
  const [achievementTitle, setAchievementTitle] = useState<string>('Highest GPA & Outstanding Practical Lab Performance');
  const [citation, setCitation] = useState<string>(
    'In recognition of exceptional dedication, rigorous academic discipline, and outstanding scholastic achievement in Computer Science & Engineering for the Fall 2026 academic period.'
  );
  const [signerName, setSignerName] = useState<string>(currentUser.name || 'Dr. Richard Nixon');
  const [signerTitle, setSignerTitle] = useState<string>(currentUser.title || 'Dean of Academic Affairs');
  const [issueDate, setIssueDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string>('');
  const [historySearchQuery, setHistorySearchQuery] = useState<string>('');

  const printRef = useRef<HTMLDivElement>(null);

  // Sync selected student details
  const currentStudent = students.find(s => s.id === selectedStudentId);

  useEffect(() => {
    if (currentStudent) {
      setCustomStudentName(currentStudent.name);
      setCustomDepartment(currentStudent.department || 'CSE');
    }
  }, [selectedStudentId, currentStudent]);

  // Generate AI Merit Citation with Gemini
  const handleAiCitation = async () => {
    setIsAiGenerating(true);
    try {
      const targetName = currentStudent ? currentStudent.name : customStudentName || 'Student';
      const targetDept = currentStudent ? currentStudent.department : customDepartment;

      const res = await fetch('/api/ai/generate-citation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: targetName,
          department: targetDept,
          certificateType,
          achievementTitle
        })
      });

      const data = await res.json();
      if (data.citation) {
        setCitation(data.citation);
      }
    } catch (err) {
      console.error('Error generating AI citation:', err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Issue Certificate & Save to Backend
  const handleSaveCertificate = () => {
    const targetName = currentStudent ? currentStudent.name : customStudentName || 'Honor Student';
    const targetDept = currentStudent ? currentStudent.department : customDepartment;
    const certCode = `CERT-2026-${targetDept.toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const newCert: CertificateRecord = {
      id: 'cert_' + Date.now(),
      studentId: selectedStudentId || 'custom',
      studentName: targetName,
      department: targetDept,
      certificateType,
      issueDate,
      citation,
      issuedBy: signerName,
      signerTitle,
      certificateCode: certCode
    };

    onAddCertificate(newCert);
    setSaveSuccessMessage(`Certificate ${certCode} successfully issued & recorded in database!`);
    setTimeout(() => setSaveSuccessMessage(''), 4000);
  };

  // Trigger Print / Export PDF
  const handlePrint = () => {
    window.print();
  };

  // Filter Certificate History
  const filteredCertificates = certificates.filter(c =>
    c.studentName.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
    c.department.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
    c.certificateCode.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
    c.certificateType.toLowerCase().includes(historySearchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <Award className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Merit Appreciation Certificate Studio
            </h1>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              Official University Seals
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Design, personalize, AI-enhance, and print official merit honor certificates for students across all 10 academic departments.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('builder')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'builder'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Crown className="w-4 h-4 text-amber-500" />
            <span>Certificate Builder & Canvas</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'history'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>Issued Certificates ({certificates.length})</span>
          </button>
        </div>
      </div>

      {saveSuccessMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-2xs animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccessMessage}</span>
          </div>
          <button
            onClick={() => setActiveTab('history')}
            className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-[11px] font-bold hover:bg-emerald-700 cursor-pointer"
          >
            View in Repository
          </button>
        </div>
      )}

      {/* VIEW: CERTIFICATE BUILDER */}
      {activeTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Customization Panel */}
          <div className="lg:col-span-5 space-y-5 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Certificate Parameters</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                10 Depts Sync
              </span>
            </div>

            {/* 1. Student Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>Select Recipient Student ({students.length} Enrolled):</span>
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-500"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.department}) • ID: {s.id}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Certificate Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                <span>Award / Honor Category:</span>
              </label>
              <select
                value={certificateType}
                onChange={(e) => setCertificateType(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-500"
              >
                <option value="Academic Excellence">Academic Excellence Award</option>
                <option value="Department Rank #1">Department Rank #1 Honor</option>
                <option value="Dean's Merit List">Dean's Merit List Distinction</option>
                <option value="Research & Innovation">Research & Innovation Honor</option>
                <option value="Leadership Honor">Leadership & Service Recognition</option>
              </select>
            </div>

            {/* 3. Theme Preset Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Border & Palette Theme:</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('gold')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    theme === 'gold'
                      ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span>Imperial Gold</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('emerald')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    theme === 'emerald'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
                  <span>Royal Emerald</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('burgundy')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    theme === 'burgundy'
                      ? 'bg-rose-50 border-rose-500 text-rose-900 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-rose-700"></span>
                  <span>Burgundy Red</span>
                </button>
              </div>
            </div>

            {/* 4. Achievement Reason */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Specific Achievement / Reason:</label>
              <input
                type="text"
                value={achievementTitle}
                onChange={(e) => setAchievementTitle(e.target.value)}
                placeholder="e.g. Highest Lab Marks & Top Research Thesis"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* 5. Citation Text & Gemini AI Generator Button */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Citation / Formal Inscription:</label>
                <button
                  type="button"
                  onClick={handleAiCitation}
                  disabled={isAiGenerating}
                  className="px-2.5 py-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-[11px] font-bold shadow-2xs hover:from-indigo-500 hover:to-purple-500 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isAiGenerating ? 'animate-spin' : ''}`} />
                  <span>{isAiGenerating ? 'Generating...' : 'AI Generate Citation'}</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={citation}
                onChange={(e) => setCitation(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-serif leading-relaxed text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* 6. Signatory Details */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-xs font-semibold text-slate-700">Signer Name:</label>
                <input
                  type="text"
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Signer Official Title:</label>
                <input
                  type="text"
                  value={signerTitle}
                  onChange={(e) => setSignerTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
              <button
                type="button"
                onClick={handleSaveCertificate}
                className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Issue & Save Certificate</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-2xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Download PDF</span>
              </button>
            </div>
          </div>

          {/* Right Certificate Live Canvas Preview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1">
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-indigo-600" />
                <span>High-Resolution Print Preview Canvas</span>
              </span>
              <span className="text-slate-400 font-medium">Standard 11" x 8.5" Certificate Ratio</span>
            </div>

            {/* Printable Certificate Box */}
            <div className="printable-certificate-wrapper overflow-x-auto p-2 bg-slate-200/60 rounded-3xl border border-slate-300">
              <div
                ref={printRef}
                className={`printable-area w-full min-w-[680px] aspect-[1.4/1] bg-amber-50/40 p-8 rounded-2xl relative flex flex-col justify-between shadow-2xl border-12 select-none ${
                  theme === 'gold'
                    ? 'border-amber-700/80 bg-[radial-gradient(#fef3c7_1px,transparent_1px)] [background-size:16px_16px]'
                    : theme === 'emerald'
                    ? 'border-emerald-800 bg-[radial-gradient(#ecfdf5_1px,transparent_1px)] [background-size:16px_16px]'
                    : 'border-rose-900 bg-[radial-gradient(#fff1f2_1px,transparent_1px)] [background-size:16px_16px]'
                }`}
              >
                {/* Decorative Inner Filigree Corner Frame */}
                <div className={`absolute inset-3 border-2 border-dashed pointer-events-none rounded-xl ${
                  theme === 'gold' ? 'border-amber-600/50' : theme === 'emerald' ? 'border-emerald-600/50' : 'border-rose-700/50'
                }`}></div>

                {/* Top University Emblem Header */}
                <div className="text-center space-y-1 relative z-10 pt-2">
                  <div className="flex items-center justify-center gap-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md ${
                      theme === 'gold'
                        ? 'bg-amber-600 text-white'
                        : theme === 'emerald'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-rose-800 text-white'
                    }`}>
                      <Crown className="w-6 h-6" />
                    </div>
                  </div>
                  <h2 className="font-serif font-extrabold text-xl tracking-widest text-slate-900 uppercase">
                    UNIVERSITY OF ENTERPRISE ACADEMIA
                  </h2>
                  <p className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                    OFFICIAL BOARD OF ACADEMIC REGENTS • ESTABLISHED 1985
                  </p>
                </div>

                {/* Main Body Title */}
                <div className="text-center my-3 relative z-10">
                  <span className={`text-xs font-bold uppercase tracking-widest px-4 py-1 rounded-full border ${
                    theme === 'gold'
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : theme === 'emerald'
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-rose-100 text-rose-900 border-rose-300'
                  }`}>
                    {certificateType}
                  </span>

                  <h3 className="font-serif font-extrabold text-2xl sm:text-3xl text-slate-900 mt-2 tracking-tight">
                    Certificate of Appreciation & Merit
                  </h3>
                  <p className="text-xs font-serif italic text-slate-600 mt-1">
                    This official certificate is proudly presented to
                  </p>

                  {/* Recipient Student Name */}
                  <div className="my-3 py-1">
                    <h4 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight border-b-2 border-slate-400 inline-block px-8 pb-1">
                      {currentStudent ? currentStudent.name : customStudentName || 'Student Name'}
                    </h4>
                    <p className="text-xs font-bold text-slate-600 mt-1 uppercase tracking-wider">
                      Department of {currentStudent ? currentStudent.department : customDepartment}
                    </p>
                  </div>

                  {/* Formal Citation */}
                  <p className="max-w-xl mx-auto text-xs sm:text-sm font-serif leading-relaxed text-slate-700 italic px-6">
                    "{citation}"
                  </p>
                </div>

                {/* Bottom Signatures & Seal */}
                <div className="flex items-end justify-between px-6 pt-4 relative z-10">
                  {/* Left Signer */}
                  <div className="text-center w-40">
                    <div className="font-serif italic font-extrabold text-slate-800 text-sm border-b border-slate-400 pb-0.5">
                      {signerName}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 mt-0.5 uppercase tracking-wider">
                      {signerTitle}
                    </div>
                  </div>

                  {/* Center Official Gold Seal / Badge */}
                  <div className="relative flex flex-col items-center">
                    <div className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center shadow-lg transform hover:scale-105 transition-transform ${
                      theme === 'gold'
                        ? 'bg-gradient-to-tr from-amber-500 via-amber-300 to-yellow-100 border-amber-600 text-amber-950'
                        : theme === 'emerald'
                        ? 'bg-gradient-to-tr from-emerald-600 via-emerald-400 to-teal-100 border-emerald-800 text-emerald-950'
                        : 'bg-gradient-to-tr from-rose-700 via-rose-500 to-pink-100 border-rose-900 text-rose-950'
                    }`}>
                      <Stamp className="w-7 h-7" />
                      <span className="text-[8px] font-extrabold uppercase tracking-tighter">OFFICIAL SEAL</span>
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 mt-1 font-mono">
                      CODE: CERT-2026-{(currentStudent ? currentStudent.department : customDepartment).substring(0, 3)}-001
                    </span>
                  </div>

                  {/* Right Date & Registrar */}
                  <div className="text-center w-40">
                    <div className="font-serif font-bold text-slate-800 text-xs border-b border-slate-400 pb-0.5">
                      {issueDate}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 mt-0.5 uppercase tracking-wider">
                      Date of Conferral
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: ISSUED CERTIFICATES REPOSITORY */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={historySearchQuery}
                onChange={(e) => setHistorySearchQuery(e.target.value)}
                placeholder="Search issued certificates by student name, code, department..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              onClick={() => setActiveTab('builder')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Issue New Certificate</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCertificates.map(cert => (
              <div
                key={cert.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3 hover:border-indigo-300 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {cert.studentName}
                      </h4>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Dept: {cert.department} • {cert.issueDate}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteCertificate(cert.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-indigo-700">
                    <span>{cert.certificateType}</span>
                    <span className="font-mono text-[10px] text-slate-400">{cert.certificateCode}</span>
                  </div>
                  <p className="text-xs text-slate-600 italic font-serif leading-relaxed line-clamp-3">
                    "{cert.citation}"
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <span>Signed by: <strong>{cert.issuedBy}</strong></span>
                  <button
                    onClick={() => {
                      setCustomStudentName(cert.studentName);
                      setCustomDepartment(cert.department);
                      setCertificateType(cert.certificateType);
                      setCitation(cert.citation);
                      setSignerName(cert.issuedBy);
                      setSignerTitle(cert.signerTitle);
                      setActiveTab('builder');
                    }}
                    className="text-indigo-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View & Re-print</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Standard Print CSS for clean paper printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-area, .printable-area * {
            visibility: visible;
          }
          .printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            min-width: 100% !important;
            height: 100% !important;
            box-shadow: none !important;
            border-width: 8px !important;
          }
          .printable-certificate-wrapper {
            padding: 0 !important;
            background: none !important;
            border: none !important;
          }
        }
      `}</style>
    </div>
  );
};
