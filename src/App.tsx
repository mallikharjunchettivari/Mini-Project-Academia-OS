import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { StudentsView } from './components/StudentsView';
import { StudentDetailModal } from './components/StudentDetailModal';
import { CoursesView } from './components/CoursesView';
import { AttendanceView } from './components/AttendanceView';
import { GradesView } from './components/GradesView';
import { TimetableView } from './components/TimetableView';
import { FeesView } from './components/FeesView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { RiskZonesView } from './components/RiskZonesView';
import { LoginPortal } from './components/LoginPortal';
import { AIAdvisorDrawer } from './components/AIAdvisorDrawer';
import { CertificateGeneratorView } from './components/CertificateGeneratorView';
import { EventsAndCoCurricularView } from './components/EventsAndCoCurricularView';
import { DatabaseModal } from './components/DatabaseModal';
import { Database } from 'lucide-react';

import {
  Student,
  Course,
  AttendanceRecord,
  MarkRecord,
  DocumentRecord,
  FeeRecord,
  TimetableSlot,
  Announcement,
  ActivityLog,
  UserRole,
  UserProfile,
  AdvisoryNote,
  CertificateRecord,
  EventActivity
} from './types';

import {
  initialStudents,
  initialCourses,
  initialAttendance,
  initialMarks,
  initialDocuments,
  initialFees,
  initialTimetable,
  initialAnnouncements,
  initialActivities,
  initialAdvisories,
  initialCertificates,
  initialEventActivities,
  demoUsers
} from './mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<UserProfile>(demoUsers[0]); // Default: Dr. Grace Hopper (Senior CS Professor)
  const [userRole, setUserRole] = useState<UserRole>(demoUsers[0].role);

  // Main Data States
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);
  const [marks, setMarks] = useState<MarkRecord[]>(initialMarks);
  const [documents, setDocuments] = useState<DocumentRecord[]>(initialDocuments);
  const [fees, setFees] = useState<FeeRecord[]>(initialFees);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(initialTimetable);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [activities, setActivities] = useState<ActivityLog[]>(initialActivities);
  const [advisories, setAdvisories] = useState<AdvisoryNote[]>(initialAdvisories);
  const [certificates, setCertificates] = useState<CertificateRecord[]>(initialCertificates);
  const [events, setEvents] = useState<EventActivity[]>(initialEventActivities);

  // Selected Student for Detail Modal
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // AI Advisor & Database Modals
  const [isAIAdvisorOpen, setIsAIAdvisorOpen] = useState(false);
  const [isDatabaseModalOpen, setIsDatabaseModalOpen] = useState(false);

  // Keep userRole synchronized when switching currentUser or manual role toggle
  const handleRoleChange = (newRole: UserRole) => {
    setUserRole(newRole);
    if (newRole === 'Student') {
      const studentProfile = demoUsers.find(u => u.role === 'Student') || demoUsers[3];
      setCurrentUser(studentProfile);
    } else if (newRole === 'Faculty') {
      const facultyProfile = demoUsers.find(u => u.role === 'Faculty') || demoUsers[0];
      setCurrentUser(facultyProfile);
    } else {
      const adminProfile = demoUsers.find(u => u.role === 'Admin') || demoUsers[2];
      setCurrentUser(adminProfile);
    }
  };

  const handleLogin = (user: UserProfile) => {
    setCurrentUser(user);
    setUserRole(user.role);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  // Fetch initial data from Express API
  const fetchAllData = async () => {
    try {
      const [
        resStudents,
        resCourses,
        resAttendance,
        resMarks,
        resDocs,
        resFees,
        resTimetable,
        resAnnouncements,
        resActivities,
        resAdvisories,
        resCertificates,
        resEvents
      ] = await Promise.all([
        fetch('/api/students').then(r => r.ok ? r.json() : null),
        fetch('/api/courses').then(r => r.ok ? r.json() : null),
        fetch('/api/attendance').then(r => r.ok ? r.json() : null),
        fetch('/api/marks').then(r => r.ok ? r.json() : null),
        fetch('/api/documents').then(r => r.ok ? r.json() : null),
        fetch('/api/fees').then(r => r.ok ? r.json() : null),
        fetch('/api/timetable').then(r => r.ok ? r.json() : null),
        fetch('/api/announcements').then(r => r.ok ? r.json() : null),
        fetch('/api/activities').then(r => r.ok ? r.json() : null),
        fetch('/api/advisories').then(r => r.ok ? r.json() : null),
        fetch('/api/certificates').then(r => r.ok ? r.json() : null),
        fetch('/api/events').then(r => r.ok ? r.json() : null)
      ]);

      if (resStudents) setStudents(resStudents);
      if (resCourses) setCourses(resCourses);
      if (resAttendance) setAttendance(resAttendance);
      if (resMarks) setMarks(resMarks);
      if (resDocs) setDocuments(resDocs);
      if (resFees) setFees(resFees);
      if (resTimetable) setTimetable(resTimetable);
      if (resAnnouncements) setAnnouncements(resAnnouncements);
      if (resActivities) setActivities(resActivities);
      if (resAdvisories) setAdvisories(resAdvisories);
      if (resCertificates) setCertificates(resCertificates);
      if (resEvents) setEvents(resEvents);
    } catch (e) {
      console.warn('API endpoint fetch fallback to initial local seed data', e);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Handlers for Advisories
  const handleAddAdvisory = async (newAdvisory: Partial<AdvisoryNote>) => {
    try {
      const res = await fetch('/api/advisories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAdvisory)
      });
      if (res.ok) {
        const created: AdvisoryNote = await res.json();
        setAdvisories(prev => [created, ...prev]);
      } else {
        const fallback: AdvisoryNote = {
          id: 'adv_' + Date.now(),
          studentId: newAdvisory.studentId || 's4',
          studentName: newAdvisory.studentName || 'Student',
          authorName: currentUser.name || 'Faculty Advisor',
          authorRole: currentUser.title || 'Academic Advisor',
          riskCategory: newAdvisory.riskCategory || 'Attendance Risk',
          urgency: newAdvisory.urgency || 'High',
          title: newAdvisory.title || 'Academic Guidance Note',
          adviceText: newAdvisory.adviceText || '',
          actionPlan: newAdvisory.actionPlan || [],
          status: 'Active',
          createdAt: new Date().toISOString().split('T')[0]
        };
        setAdvisories(prev => [fallback, ...prev]);
      }
    } catch {
      // Local fallback
    }
  };

  const handleUpdateAdvisory = async (id: string, updated: Partial<AdvisoryNote>) => {
    setAdvisories(prev => prev.map(a => a.id === id ? { ...a, ...updated } : a));
    fetch(`/api/advisories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    }).catch(() => {});
  };

  // Handlers for Students
  const handleAddStudent = async (newStudent: Partial<Student>) => {
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent)
      });
      if (res.ok) {
        const created: Student = await res.json();
        setStudents(prev => [...prev, created]);
      } else {
        const fallback: Student = {
          id: 's_' + Date.now(),
          name: newStudent.name || 'New Student',
          email: newStudent.email || 'student@university.edu',
          phone: newStudent.phone || '+1 (555) 000-0000',
          age: newStudent.age || 20,
          gender: newStudent.gender || 'Female',
          department: newStudent.department || 'CSE',
          courseId: newStudent.courseId || 'c_cse',
          enrolledDate: newStudent.enrolledDate || new Date().toISOString().split('T')[0],
          address: newStudent.address || '',
          avatarUrl: newStudent.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
          status: newStudent.status || 'Active'
        };
        setStudents(prev => [...prev, fallback]);
      }
    } catch {
      // Local fallback
    }
  };

  const handleUpdateStudent = async (id: string, updated: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
    if (selectedStudent && selectedStudent.id === id) {
      setSelectedStudent(prev => prev ? { ...prev, ...updated } : null);
    }
    fetch(`/api/students/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    }).catch(() => {});
  };

  const handleDeleteStudent = async (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    fetch(`/api/students/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  // Handlers for Courses
  const handleAddCourse = async (newCourse: Partial<Course>) => {
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourse)
      });
      if (res.ok) {
        const created: Course = await res.json();
        setCourses(prev => [...prev, created]);
      }
    } catch {}
  };

  // Handlers for Attendance
  const handleBulkSaveAttendance = async (records: AttendanceRecord[]) => {
    setAttendance(prev => {
      const newArr = [...prev];
      records.forEach(rec => {
        const idx = newArr.findIndex(a => a.studentId === rec.studentId && a.date === rec.date);
        if (idx >= 0) newArr[idx] = rec;
        else newArr.push(rec);
      });
      return newArr;
    });

    fetch('/api/attendance/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records })
    }).catch(() => {});
  };

  // Handlers for Marks
  const handleAddMark = async (newMark: Partial<MarkRecord>) => {
    const res = await fetch('/api/marks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMark)
    });
    if (res.ok) {
      const created: MarkRecord = await res.json();
      setMarks(prev => [...prev, created]);
    }
  };

  const handleDeleteMark = async (id: string) => {
    setMarks(prev => prev.filter(m => m.id !== id));
    fetch(`/api/marks/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  // Handlers for Documents
  const handleUploadDocument = async (doc: Partial<DocumentRecord>) => {
    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc)
    });
    if (res.ok) {
      const created: DocumentRecord = await res.json();
      setDocuments(prev => [...prev, created]);
    }
  };

  // Handlers for Fees
  const handlePayFee = async (feeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setFees(prev => prev.map(f => f.id === feeId ? { ...f, status: 'Paid', paidDate: today } : f));
    fetch(`/api/fees/${feeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Paid', paidDate: today })
    }).catch(() => {});
  };

  const handleAddFee = async (fee: Partial<FeeRecord>) => {
    const res = await fetch('/api/fees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fee)
    });
    if (res.ok) {
      const created: FeeRecord = await res.json();
      setFees(prev => [...prev, created]);
    }
  };

  // Handlers for Timetable
  const handleAddTimetableSlot = async (slot: Partial<TimetableSlot>) => {
    const res = await fetch('/api/timetable', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slot)
    });
    if (res.ok) {
      const created: TimetableSlot = await res.json();
      setTimetable(prev => [...prev, created]);
    }
  };

  const handleDeleteTimetableSlot = async (id: string) => {
    setTimetable(prev => prev.filter(t => t.id !== id));
    fetch(`/api/timetable/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  // Handlers for Announcements
  const handleAddAnnouncement = async (ann: Partial<Announcement>) => {
    const res = await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ann)
    });
    if (res.ok) {
      const created: Announcement = await res.json();
      setAnnouncements(prev => [created, ...prev]);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    fetch(`/api/announcements/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  // Calculate at-risk count for sidebar badge
  const atRiskCount = students.filter(student => {
    const sAtt = attendance.filter(a => a.studentId === student.id);
    if (sAtt.length === 0) return false;
    const present = sAtt.filter(a => a.status === 'Present').length;
    return (present / sAtt.length) * 100 < 75;
  }).length;

  // Certificate Handlers
  const handleAddCertificate = async (cert: CertificateRecord) => {
    setCertificates(prev => [cert, ...prev]);
    try {
      await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cert)
      });
    } catch {
      // Local fallback already applied
    }
  };

  const handleDeleteCertificate = async (id: string) => {
    setCertificates(prev => prev.filter(c => c.id !== id));
    try {
      await fetch(`/api/certificates/${id}`, { method: 'DELETE' });
    } catch {
      // Local fallback
    }
  };

  // Event Handlers
  const handleAddEvent = async (event: EventActivity) => {
    setEvents(prev => [event, ...prev]);
    try {
      await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      });
    } catch {}
  };

  const handleDeleteEvent = async (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    try {
      await fetch(`/api/events/${id}`, { method: 'DELETE' });
    } catch {}
  };

  const handleAutoGenerateCertificate = async (evt: EventActivity) => {
    const certType: CertificateRecord['certificateType'] =
      evt.category.includes('Sports') ? 'Sports & Athletics Merit' :
      evt.category.includes('Hackathon') ? 'Hackathon Excellence' : 'Co-Curricular Winner';

    const newCert: CertificateRecord = {
      id: 'cert_' + Date.now(),
      studentId: evt.studentId,
      studentName: evt.studentName,
      department: evt.department,
      certificateType: certType,
      issueDate: new Date().toISOString().split('T')[0],
      citation: `In recognition of achieving ${evt.positionSecured} in "${evt.eventName}" organized by ${evt.organizer}. ${evt.achievementDescription}`,
      issuedBy: currentUser.name || 'University Department Chair',
      signerTitle: currentUser.title || 'Department Head',
      certificateCode: `CERT-2026-${(evt.department || 'GEN').toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      eventId: evt.id
    };

    await handleAddCertificate(newCert);

    setEvents(prev => prev.map(e => e.id === evt.id ? { ...e, certificateIssued: true, certificateId: newCert.id } : e));
    fetch(`/api/events/${evt.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ certificateIssued: true, certificateId: newCert.id })
    }).catch(() => {});
  };

  // --- STRICT ACCESS CONTROL SCOPE RULES ---
  // 1. Student Logged In: Sees ONLY their own record!
  // 2. Faculty Logged In: Sees ONLY students & data of THEIR OWN DEPARTMENT!
  // 3. Admin / Dean Logged In: Sees all records across departments.

  const effectiveStudents = userRole === 'Student'
    ? students.filter(s => s.id === (currentUser.studentId || 's4') || s.email.toLowerCase() === currentUser.email.toLowerCase())
    : userRole === 'Faculty' && currentUser.department
    ? students.filter(s => s.department === currentUser.department)
    : students;

  const effectiveStudentIds = new Set(effectiveStudents.map(s => s.id));

  const effectiveAttendance = userRole === 'Student' || userRole === 'Faculty'
    ? attendance.filter(a => effectiveStudentIds.has(a.studentId))
    : attendance;

  const effectiveMarks = userRole === 'Student' || userRole === 'Faculty'
    ? marks.filter(m => effectiveStudentIds.has(m.studentId))
    : marks;

  const effectiveFees = userRole === 'Student' || userRole === 'Faculty'
    ? fees.filter(f => effectiveStudentIds.has(f.studentId))
    : fees;

  const effectiveAdvisories = userRole === 'Student' || userRole === 'Faculty'
    ? advisories.filter(a => effectiveStudentIds.has(a.studentId))
    : advisories;

  const effectiveCertificates = userRole === 'Student'
    ? certificates.filter(c => effectiveStudentIds.has(c.studentId) || c.studentName.toLowerCase() === currentUser.name.toLowerCase())
    : userRole === 'Faculty' && currentUser.department
    ? certificates.filter(c => c.department === currentUser.department || effectiveStudentIds.has(c.studentId))
    : certificates;

  const effectiveEvents = userRole === 'Student'
    ? events.filter(e => effectiveStudentIds.has(e.studentId) || e.studentName.toLowerCase() === currentUser.name.toLowerCase())
    : userRole === 'Faculty' && currentUser.department
    ? events.filter(e => e.department === currentUser.department || effectiveStudentIds.has(e.studentId))
    : events;

  const effectiveCourses = userRole === 'Faculty' && currentUser.department
    ? courses.filter(c => c.department === currentUser.department)
    : courses;

  if (!isAuthenticated) {
    return <LoginPortal onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900 overflow-hidden antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={handleRoleChange}
        currentUser={currentUser}
        unreadAnnouncementsCount={announcements.length}
        atRiskCount={atRiskCount}
        openAIAdvisor={() => setIsAIAdvisorOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Page Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          userRole={userRole}
          currentUser={currentUser}
          onQuickAddStudent={() => {
            setActiveTab('students');
          }}
          onQuickNotice={() => setActiveTab('announcements')}
          onQuickAttendance={() => setActiveTab('attendance')}
          openAIAdvisor={() => setIsAIAdvisorOpen(true)}
          onLogout={handleLogout}
          unreadCount={announcements.length}
        />

        {/* Department Isolation Access Control Banner */}
        <div className="bg-slate-900 text-white px-4 py-2 text-xs font-semibold flex flex-wrap items-center justify-between border-b border-slate-800 shadow-2xs z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            {userRole === 'Student' ? (
              <span>
                <strong className="text-purple-300">Student Private Scope:</strong> Logged in as <u className="text-white font-bold">{currentUser.name}</u> ({currentUser.department} Dept) • Accessing exclusively your own student records & credentials.
              </span>
            ) : userRole === 'Faculty' ? (
              <span>
                <strong className="text-amber-300">Department Lock Active:</strong> Logged in as <u className="text-white font-bold">{currentUser.name}</u> ({currentUser.department} Dept HOD) • Portal restricted strictly to <span className="text-amber-200 font-extrabold">{currentUser.department}</span> students & events.
              </span>
            ) : (
              <span>
                <strong className="text-indigo-300">University Admin Scope:</strong> Logged in as <u className="text-white font-bold">{currentUser.name}</u> (University Dean) • Master access active across all 10 academic departments.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDatabaseModalOpen(true)}
              className="px-2.5 py-1 bg-indigo-950 hover:bg-indigo-900 border border-indigo-700/60 text-indigo-200 rounded-md text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Database className="w-3 h-3 text-indigo-400" />
              <span>DB Connected & Persisted</span>
            </button>
            <div className="text-[10px] text-slate-400 font-mono">
              Isolated Records: {effectiveStudents.length} Students
            </div>
          </div>
        </div>

        {/* Content Body Switcher */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              students={effectiveStudents}
              courses={effectiveCourses}
              attendance={effectiveAttendance}
              marks={effectiveMarks}
              fees={effectiveFees}
              activities={activities}
              announcements={announcements}
              onSelectStudent={setSelectedStudent}
              onNavigateTab={setActiveTab}
              openAIAdvisor={() => setIsAIAdvisorOpen(true)}
            />
          )}

          {activeTab === 'risk-zones' && (
            <RiskZonesView
              students={effectiveStudents}
              courses={effectiveCourses}
              attendance={effectiveAttendance}
              marks={effectiveMarks}
              advisories={effectiveAdvisories}
              currentUser={currentUser}
              userRole={userRole}
              onAddAdvisory={handleAddAdvisory}
              onUpdateAdvisory={handleUpdateAdvisory}
              onSelectStudent={(st) => {
                setSelectedStudent(st);
                setActiveTab('students');
              }}
            />
          )}

          {activeTab === 'events' && (
            <EventsAndCoCurricularView
              students={effectiveStudents}
              events={effectiveEvents}
              userRole={userRole}
              currentUser={currentUser}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onAutoGenerateCertificate={handleAutoGenerateCertificate}
            />
          )}

          {activeTab === 'students' && (
            <StudentsView
              students={effectiveStudents}
              courses={effectiveCourses}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              userRole={userRole}
              onSelectStudent={setSelectedStudent}
              onAddStudent={handleAddStudent}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesView
              courses={effectiveCourses}
              students={effectiveStudents}
              userRole={userRole}
              onAddCourse={handleAddCourse}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView
              students={effectiveStudents}
              courses={effectiveCourses}
              attendance={effectiveAttendance}
              userRole={userRole}
              onBulkSaveAttendance={handleBulkSaveAttendance}
            />
          )}

          {activeTab === 'grades' && (
            <GradesView
              marks={effectiveMarks}
              students={effectiveStudents}
              courses={effectiveCourses}
              userRole={userRole}
              onAddMark={handleAddMark}
              onDeleteMark={handleDeleteMark}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableView
              timetable={timetable}
              courses={effectiveCourses}
              userRole={userRole}
              onAddTimetableSlot={handleAddTimetableSlot}
              onDeleteTimetableSlot={handleDeleteTimetableSlot}
            />
          )}

          {activeTab === 'fees' && (
            <FeesView
              fees={effectiveFees}
              students={effectiveStudents}
              userRole={userRole}
              onPayFee={handlePayFee}
              onAddFee={handleAddFee}
            />
          )}

          {activeTab === 'announcements' && (
            <AnnouncementsView
              announcements={announcements}
              userRole={userRole}
              onAddAnnouncement={handleAddAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
            />
          )}

          {activeTab === 'certificates' && (
            <CertificateGeneratorView
              students={effectiveStudents}
              certificates={effectiveCertificates}
              userRole={userRole}
              currentUser={currentUser}
              onAddCertificate={handleAddCertificate}
              onDeleteCertificate={handleDeleteCertificate}
            />
          )}
        </main>
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <StudentDetailModal
          student={selectedStudent}
          courses={courses}
          attendance={attendance}
          marks={marks}
          fees={fees}
          documents={documents}
          userRole={userRole}
          onClose={() => setSelectedStudent(null)}
          onUpdateStudent={handleUpdateStudent}
          onDeleteStudent={handleDeleteStudent}
          onUploadDocument={handleUploadDocument}
          onPayFee={handlePayFee}
        />
      )}

      {/* AI Advisor Slide-over Copilot Drawer */}
      <AIAdvisorDrawer
        isOpen={isAIAdvisorOpen}
        onClose={() => setIsAIAdvisorOpen(false)}
      />

      {/* Database Inspector & Persistence Modal */}
      <DatabaseModal
        isOpen={isDatabaseModalOpen}
        onClose={() => setIsDatabaseModalOpen(false)}
        onDatabaseReset={() => {
          // Refresh state from API
          fetch('/api/students').then(r => r.ok ? r.json() : null).then(data => data && setStudents(data));
          fetch('/api/courses').then(r => r.ok ? r.json() : null).then(data => data && setCourses(data));
          fetch('/api/attendance').then(r => r.ok ? r.json() : null).then(data => data && setAttendance(data));
          fetch('/api/marks').then(r => r.ok ? r.json() : null).then(data => data && setMarks(data));
          fetch('/api/fees').then(r => r.ok ? r.json() : null).then(data => data && setFees(data));
          fetch('/api/announcements').then(r => r.ok ? r.json() : null).then(data => data && setAnnouncements(data));
          fetch('/api/advisories').then(r => r.ok ? r.json() : null).then(data => data && setAdvisories(data));
          fetch('/api/certificates').then(r => r.ok ? r.json() : null).then(data => data && setCertificates(data));
          fetch('/api/events').then(r => r.ok ? r.json() : null).then(data => data && setEvents(data));
        }}
      />
    </div>
  );
}
