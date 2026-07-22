import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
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
  initialEventActivities
} from './src/mockData';
import { Student, Course, AttendanceRecord, MarkRecord, DocumentRecord, FeeRecord, TimetableSlot, Announcement, ActivityLog, AdvisoryNote, CertificateRecord, EventActivity } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Database Connectivity URL & Persistence Configuration from .env
const DATABASE_URL = process.env.DATABASE_URL || 'sqlite://./data/database_store.db';
const DATABASE_STORE_PATH = process.env.DATABASE_STORE_PATH || './data/database_store.json';
const DB_FILE_PATH = path.isAbsolute(DATABASE_STORE_PATH) 
  ? DATABASE_STORE_PATH 
  : path.join(process.cwd(), DATABASE_STORE_PATH);

// In-Memory Database Stores
let studentsStore: Student[] = [...initialStudents];
let coursesStore: Course[] = [...initialCourses];
let attendanceStore: AttendanceRecord[] = [...initialAttendance];
let marksStore: MarkRecord[] = [...initialMarks];
let documentsStore: DocumentRecord[] = [...initialDocuments];
let feesStore: FeeRecord[] = [...initialFees];
let timetableStore: TimetableSlot[] = [...initialTimetable];
let announcementsStore: Announcement[] = [...initialAnnouncements];
let activitiesStore: ActivityLog[] = [...initialActivities];
let advisoriesStore: AdvisoryNote[] = [...initialAdvisories];
let certificatesStore: CertificateRecord[] = [...initialCertificates];
let eventsStore: EventActivity[] = [...initialEventActivities];

let lastSavedTimestamp = new Date().toISOString();

function saveDbToDisk() {
  try {
    const dbDir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    lastSavedTimestamp = new Date().toISOString();
    const data = {
      studentsStore,
      coursesStore,
      attendanceStore,
      marksStore,
      documentsStore,
      feesStore,
      timetableStore,
      announcementsStore,
      activitiesStore,
      advisoriesStore,
      certificatesStore,
      eventsStore,
      lastSaved: lastSavedTimestamp
    };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing DB persistence to disk:', err);
  }
}

function loadDbFromDisk() {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const fileContent = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      const data = JSON.parse(fileContent);
      if (Array.isArray(data.studentsStore)) studentsStore = data.studentsStore;
      if (Array.isArray(data.coursesStore)) coursesStore = data.coursesStore;
      if (Array.isArray(data.attendanceStore)) attendanceStore = data.attendanceStore;
      if (Array.isArray(data.marksStore)) marksStore = data.marksStore;
      if (Array.isArray(data.documentsStore)) documentsStore = data.documentsStore;
      if (Array.isArray(data.feesStore)) feesStore = data.feesStore;
      if (Array.isArray(data.timetableStore)) timetableStore = data.timetableStore;
      if (Array.isArray(data.announcementsStore)) announcementsStore = data.announcementsStore;
      if (Array.isArray(data.activitiesStore)) activitiesStore = data.activitiesStore;
      if (Array.isArray(data.advisoriesStore)) advisoriesStore = data.advisoriesStore;
      if (Array.isArray(data.certificatesStore)) certificatesStore = data.certificatesStore;
      if (Array.isArray(data.eventsStore)) eventsStore = data.eventsStore;
      if (data.lastSaved) lastSavedTimestamp = data.lastSaved;
      console.log(`Database successfully loaded from persistent storage (${DB_FILE_PATH}).`);
    } else {
      saveDbToDisk();
      console.log('Database initialized with default seed dataset.');
    }
  } catch (err) {
    console.error('Error reading DB persistence from disk:', err);
  }
}

// Auto-load persistent database state on boot
loadDbFromDisk();

function logActivity(description: string, category: ActivityLog['category'], user: string = 'Admin') {
  const newLog: ActivityLog = {
    id: 'act_' + Math.random().toString(36).substring(2, 9),
    description,
    timestamp: new Date().toISOString(),
    category,
    user
  };
  activitiesStore.unshift(newLog);
  if (activitiesStore.length > 50) activitiesStore.pop();
}

// Gemini AI Setup
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not configured - AI endpoints will use local fallbacks where available.');
    return null as unknown as GoogleGenAI;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
};

// Local fallback for advisor replies when Gemini key is not provided
function generateLocalAdvisorReply(message: string) {
  const q = (message || '').toLowerCase();
  if (!q.trim()) return 'Hello — I am Aura. How can I help you with attendance, courses, or student records today?';

  if (q.includes('attendance')) {
    return 'To improve attendance: (1) send targeted reminders to students with <75% attendance; (2) introduce short in-class engagement checks; (3) offer flexible office-hours for those falling behind.';
  }

  if (q.includes('syllabus') || q.includes('course') || q.includes('outline')) {
    return 'For a course syllabus: provide course objectives, weekly topics, assessment schedule, grading policy, and required readings. I can draft a 6–8 week outline if you tell me the course name and level.';
  }

  if (q.includes('announcement') || q.includes('notice')) {
    return 'Draft suggestion: "Mid-term exams next week. Please review the exam guidelines and confirm attendance. Contact academic office for clash resolution." — I can tailor this further if you provide dates.';
  }

  return 'I can help with student analytics, intervention plans, and course content. Please provide more details (student id, course name, or the specific question) and I will assist.';
}

// --- API ROUTES ---

// HEALTH & DATABASE STATS
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/database/stats', (req, res) => {
  const departmentsList = ['MECHANICAL', 'EEE', 'ECE', 'CIVIL', 'CSE', 'CSC', 'CSD', 'CAI', 'CST', 'CSM'];
  const departmentBreakdown = departmentsList.map(dept => {
    const deptStudents = studentsStore.filter(s => s.department === dept);
    return {
      department: dept,
      studentCount: deptStudents.length
    };
  });

  res.json({
    totalStudents: studentsStore.length,
    totalCourses: coursesStore.length,
    totalDepartments: departmentsList.length,
    totalAttendanceRecords: attendanceStore.length,
    totalMarkRecords: marksStore.length,
    totalAdvisories: advisoriesStore.length,
    totalCertificates: certificatesStore.length,
    totalEvents: eventsStore.length,
    departmentBreakdown,
    databaseUrl: DATABASE_URL,
    databaseStorePath: DATABASE_STORE_PATH,
    persistenceFilePath: DB_FILE_PATH,
    apiBaseUrl: process.env.VITE_API_BASE_URL || '/api',
    lastSaved: lastSavedTimestamp,
    envLoaded: true,
    status: 'Database Active & Persisted to Disk',
    uptime: process.uptime()
  });
});

app.get('/api/database/export', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="university_database_backup.json"');
  res.json({
    studentsStore,
    coursesStore,
    attendanceStore,
    marksStore,
    documentsStore,
    feesStore,
    timetableStore,
    announcementsStore,
    activitiesStore,
    advisoriesStore,
    certificatesStore,
    eventsStore,
    exportedAt: new Date().toISOString()
  });
});

app.post('/api/database/reset', (req, res) => {
  studentsStore = [...initialStudents];
  coursesStore = [...initialCourses];
  attendanceStore = [...initialAttendance];
  marksStore = [...initialMarks];
  documentsStore = [...initialDocuments];
  feesStore = [...initialFees];
  timetableStore = [...initialTimetable];
  announcementsStore = [...initialAnnouncements];
  activitiesStore = [...initialActivities];
  advisoriesStore = [...initialAdvisories];
  certificatesStore = [...initialCertificates];
  eventsStore = [...initialEventActivities];
  
  logActivity('Database state reset to default university seeds', 'ai');
  saveDbToDisk();
  res.json({ success: true, message: 'Database reset to default seeds and saved to disk.' });
});

// STUDENTS
app.get('/api/students', (req, res) => {
  const { department, search } = req.query;
  let filtered = [...studentsStore];

  if (department && typeof department === 'string') {
    filtered = filtered.filter(s => s.department === department);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    filtered = filtered.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.department && s.department.toLowerCase().includes(q))
    );
  }

  res.json(filtered);
});

app.post('/api/students', (req, res) => {
  const studentData: Student = req.body;
  studentData.id = studentData.id || 's_' + Date.now();
  studentsStore.push(studentData);
  logActivity(`Added new student: ${studentData.name}`, 'student');
  saveDbToDisk();
  res.status(201).json(studentData);
});

app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const index = studentsStore.findIndex(s => s.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Student not found' });
  }
  studentsStore[index] = { ...studentsStore[index], ...req.body };
  logActivity(`Updated details for student: ${studentsStore[index].name}`, 'student');
  saveDbToDisk();
  res.json(studentsStore[index]);
});

app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const student = studentsStore.find(s => s.id === id);
  studentsStore = studentsStore.filter(s => s.id !== id);
  if (student) {
    logActivity(`Deleted student record: ${student.name}`, 'student');
  }
  saveDbToDisk();
  res.json({ success: true });
});

// COURSES
app.get('/api/courses', (req, res) => {
  res.json(coursesStore);
});

app.post('/api/courses', (req, res) => {
  const courseData: Course = req.body;
  courseData.id = courseData.id || 'c_' + Date.now();
  coursesStore.push(courseData);
  logActivity(`Created new course: ${courseData.code} - ${courseData.name}`, 'course');
  saveDbToDisk();
  res.status(201).json(courseData);
});

app.put('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  const index = coursesStore.findIndex(c => c.id === id);
  if (index === -1) return res.status(404).json({ error: 'Course not found' });
  coursesStore[index] = { ...coursesStore[index], ...req.body };
  logActivity(`Updated course: ${coursesStore[index].code}`, 'course');
  saveDbToDisk();
  res.json(coursesStore[index]);
});

// ATTENDANCE
app.get('/api/attendance', (req, res) => {
  res.json(attendanceStore);
});

app.post('/api/attendance/bulk', (req, res) => {
  const { records }: { records: AttendanceRecord[] } = req.body;
  if (!Array.isArray(records)) {
    return res.status(400).json({ error: 'Invalid input format' });
  }

  for (const rec of records) {
    const existingIndex = attendanceStore.findIndex(
      a => a.studentId === rec.studentId && a.date === rec.date
    );
    if (existingIndex >= 0) {
      attendanceStore[existingIndex] = { ...attendanceStore[existingIndex], ...rec };
    } else {
      attendanceStore.push({
        ...rec,
        id: rec.id || 'att_' + Math.random().toString(36).substring(2, 9)
      });
    }
  }

  logActivity(`Bulk attendance marked for ${records.length} records on ${records[0]?.date || 'today'}`, 'attendance');
  saveDbToDisk();
  res.json({ success: true, count: records.length });
});

// MARKS
app.get('/api/marks', (req, res) => {
  res.json(marksStore);
});

app.post('/api/marks', (req, res) => {
  const mark: MarkRecord = req.body;
  mark.id = mark.id || 'm_' + Date.now();
  marksStore.push(mark);
  const student = studentsStore.find(s => s.id === mark.studentId);
  logActivity(`Recorded grade for ${student?.name || mark.studentId} in ${mark.subjectName}: ${mark.marksObtained}/${mark.maxMarks}`, 'marks');
  saveDbToDisk();
  res.status(201).json(mark);
});

app.delete('/api/marks/:id', (req, res) => {
  const { id } = req.params;
  marksStore = marksStore.filter(m => m.id !== id);
  saveDbToDisk();
  res.json({ success: true });
});

// DOCUMENTS
app.get('/api/documents', (req, res) => {
  res.json(documentsStore);
});

app.post('/api/documents', (req, res) => {
  const doc: DocumentRecord = req.body;
  doc.id = doc.id || 'doc_' + Date.now();
  documentsStore.push(doc);
  logActivity(`Uploaded document: ${doc.name}`, 'student');
  saveDbToDisk();
  res.status(201).json(doc);
});

app.delete('/api/documents/:id', (req, res) => {
  const { id } = req.params;
  documentsStore = documentsStore.filter(d => d.id !== id);
  saveDbToDisk();
  res.json({ success: true });
});

// FEES
app.get('/api/fees', (req, res) => {
  res.json(feesStore);
});

app.put('/api/fees/:id', (req, res) => {
  const { id } = req.params;
  const index = feesStore.findIndex(f => f.id === id);
  if (index === -1) return res.status(404).json({ error: 'Fee record not found' });
  feesStore[index] = { ...feesStore[index], ...req.body };
  logActivity(`Fee status updated to ${feesStore[index].status} for record ${id}`, 'fee');
  saveDbToDisk();
  res.json(feesStore[index]);
});

app.post('/api/fees', (req, res) => {
  const fee: FeeRecord = req.body;
  fee.id = fee.id || 'f_' + Date.now();
  feesStore.push(fee);
  logActivity(`Added fee invoice of $${fee.amount} for student`, 'fee');
  saveDbToDisk();
  res.status(201).json(fee);
});

// TIMETABLE
app.get('/api/timetable', (req, res) => {
  res.json(timetableStore);
});

app.post('/api/timetable', (req, res) => {
  const slot: TimetableSlot = req.body;
  slot.id = slot.id || 't_' + Date.now();
  timetableStore.push(slot);
  logActivity(`Added timetable slot: ${slot.day} ${slot.startTime} - ${slot.subject}`, 'course');
  saveDbToDisk();
  res.status(201).json(slot);
});

app.delete('/api/timetable/:id', (req, res) => {
  const { id } = req.params;
  timetableStore = timetableStore.filter(t => t.id !== id);
  saveDbToDisk();
  res.json({ success: true });
});

// ANNOUNCEMENTS
app.get('/api/announcements', (req, res) => {
  res.json(announcementsStore);
});

app.post('/api/announcements', (req, res) => {
  const ann: Announcement = req.body;
  ann.id = ann.id || 'a_' + Date.now();
  ann.date = ann.date || new Date().toISOString().split('T')[0];
  announcementsStore.unshift(ann);
  logActivity(`Posted announcement: ${ann.title}`, 'announcement');
  saveDbToDisk();
  res.status(201).json(ann);
});

app.delete('/api/announcements/:id', (req, res) => {
  const { id } = req.params;
  announcementsStore = announcementsStore.filter(a => a.id !== id);
  saveDbToDisk();
  res.json({ success: true });
});

// ACTIVITIES
app.get('/api/activities', (req, res) => {
  res.json(activitiesStore);
});

// ADVISORIES & INTERVENTIONS
app.get('/api/advisories', (req, res) => {
  res.json(advisoriesStore);
});

app.post('/api/advisories', (req, res) => {
  const advisory: AdvisoryNote = req.body;
  advisory.id = advisory.id || 'adv_' + Date.now();
  advisory.createdAt = advisory.createdAt || new Date().toISOString().split('T')[0];
  advisory.status = advisory.status || 'Active';
  advisoriesStore.unshift(advisory);
  logActivity(`Issued staff advisory for student ${advisory.studentName}: "${advisory.title}"`, 'ai');
  saveDbToDisk();
  res.status(201).json(advisory);
});

app.put('/api/advisories/:id', (req, res) => {
  const { id } = req.params;
  const index = advisoriesStore.findIndex(a => a.id === id);
  if (index === -1) return res.status(404).json({ error: 'Advisory not found' });
  advisoriesStore[index] = { ...advisoriesStore[index], ...req.body };
  logActivity(`Updated advisory for ${advisoriesStore[index].studentName} (${advisoriesStore[index].status})`, 'ai');
  saveDbToDisk();
  res.json(advisoriesStore[index]);
});

app.delete('/api/advisories/:id', (req, res) => {
  const { id } = req.params;
  advisoriesStore = advisoriesStore.filter(a => a.id !== id);
  saveDbToDisk();
  res.json({ success: true });
});

// CERTIFICATES & MERIT APPRECIATION
app.get('/api/certificates', (req, res) => {
  res.json(certificatesStore);
});

app.post('/api/certificates', (req, res) => {
  const cert: CertificateRecord = req.body;
  cert.id = cert.id || 'cert_' + Date.now();
  cert.issueDate = cert.issueDate || new Date().toISOString().split('T')[0];
  cert.certificateCode = cert.certificateCode || `CERT-${new Date().getFullYear()}-${(cert.department || 'GEN').toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
  certificatesStore.unshift(cert);
  logActivity(`Issued Merit Appreciation Certificate (${cert.certificateType}) to ${cert.studentName}`, 'student');
  saveDbToDisk();
  res.status(201).json(cert);
});

app.delete('/api/certificates/:id', (req, res) => {
  const { id } = req.params;
  certificatesStore = certificatesStore.filter(c => c.id !== id);
  saveDbToDisk();
  res.json({ success: true });
});

// EVENTS & CO-CURRICULAR ACTIVITIES
app.get('/api/events', (req, res) => {
  res.json(eventsStore);
});

app.post('/api/events', (req, res) => {
  const eventData: EventActivity = req.body;
  eventData.id = eventData.id || 'evt_' + Date.now();
  eventsStore.unshift(eventData);
  logActivity(`Recorded co-curricular activity (${eventData.category}): ${eventData.eventName} for ${eventData.studentName}`, 'student');
  saveDbToDisk();
  res.status(201).json(eventData);
});

app.put('/api/events/:id', (req, res) => {
  const { id } = req.params;
  const index = eventsStore.findIndex(e => e.id === id);
  if (index === -1) return res.status(404).json({ error: 'Event activity not found' });
  eventsStore[index] = { ...eventsStore[index], ...req.body };
  saveDbToDisk();
  res.json(eventsStore[index]);
});

app.delete('/api/events/:id', (req, res) => {
  const { id } = req.params;
  eventsStore = eventsStore.filter(e => e.id !== id);
  saveDbToDisk();
  res.json({ success: true });
});

// AI Co-curricular & Extra-curricular Analytics
app.post('/api/ai/analyze-activities', async (req, res) => {
  try {
    const { department } = req.body;
    let targetEvents = [...eventsStore];
    if (department && department !== 'ALL') {
      targetEvents = targetEvents.filter(e => e.department === department);
    }

    const prompt = `Analyze the student participation & achievements in co-curricular, extra-curricular, sports, and technical hackathon events for Department: ${department || 'All Departments'}.
Events Snapshot: ${JSON.stringify(targetEvents)}

Provide a concise JSON analysis report:
- summary: string (2-3 sentences analyzing active engagement, top domains, and departmental achievement rate)
- topPerformingAreas: string[] (3 bullet points, e.g. "Dominant in National Technical Hackathons", "High Athletics Medal Tally")
- recommendedGrowthAreas: string[] (2 bullet points, e.g. "Encourage more paper presentations at IEEE conferences")
- participationScore: string (e.g. "88/100 • Exemplary Level")`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            topPerformingAreas: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendedGrowthAreas: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            participationScore: { type: Type.STRING }
          },
          required: ['summary', 'topPerformingAreas', 'recommendedGrowthAreas', 'participationScore']
        }
      }
    });

    logActivity(`Generated AI Activity Analysis for ${department || 'All Departments'}`, 'ai');
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error generating AI activity analysis:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze activities' });
  }
});


// --- AI ENDPOINTS (GEMINI API) ---

// AI Generate Staff Intervention Advisory
app.post('/api/ai/generate-advisory', async (req, res) => {
  try {
    const { studentId, riskCategory, customFocus } = req.body;
    const student = studentsStore.find(s => s.id === studentId);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const course = coursesStore.find(c => c.id === student.courseId);
    const sAtt = attendanceStore.filter(a => a.studentId === student.id);
    const sPresent = sAtt.filter(a => a.status === 'Present').length;
    const attPct = sAtt.length > 0 ? Math.round((sPresent / sAtt.length) * 100) : 100;
    const sMarks = marksStore.filter(m => m.studentId === student.id);

    const prompt = `You are a Senior Academic Advisor crafting an official early intervention advice note for an at-risk university student.
Student Details:
- Name: ${student.name}
- Program: ${course ? course.code + ' - ' + course.name : 'General Studies'}
- Attendance Rate: ${attPct}% (${sPresent}/${sAtt.length} sessions attended)
- Recent Subject Scores: ${JSON.stringify(sMarks.map(m => ({ subject: m.subjectName, score: `${m.marksObtained}/${m.maxMarks}` })))}
- Risk Zone Focus: ${riskCategory || 'Attendance & Academic Performance Risk'}
- Additional Staff Note: ${customFocus || 'N/A'}

Generate a structured JSON response for the intervention note:
- title: string (Clear, encouraging, actionable headline, max 10 words)
- adviceText: string (2-3 sentences of empathetic, clear guidance explaining why intervention is needed and how staff can support)
- actionPlan: string[] (3-4 concise, measurable, mandatory action steps for the student to complete)
- urgency: "High" | "Medium" | "Low"`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            adviceText: { type: Type.STRING },
            actionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            urgency: { type: Type.STRING }
          },
          required: ['title', 'adviceText', 'actionPlan', 'urgency']
        }
      }
    });

    logActivity(`Generated AI Early Intervention Note for ${student.name}`, 'ai');
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error generating AI advisory:', error);
    res.status(500).json({ error: error.message || 'Failed to generate advisory' });
  }
});

// AI Student Academic & Behavioral Synthesis
app.post('/api/ai/student-report', async (req, res) => {
  try {
    const { studentId } = req.body;
    const student = studentsStore.find(s => s.id === studentId);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const course = coursesStore.find(c => c.id === student.courseId);
    const studentAttendance = attendanceStore.filter(a => a.studentId === student.id);
    const studentMarks = marksStore.filter(m => m.studentId === student.id);
    const studentFees = feesStore.filter(f => f.studentId === student.id);

    const totalClasses = studentAttendance.length;
    const presentClasses = studentAttendance.filter(a => a.status === 'Present').length;
    const attendancePct = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 100;

    const avgScore = studentMarks.length > 0
      ? (studentMarks.reduce((acc, m) => acc + (m.marksObtained / m.maxMarks) * 100, 0) / studentMarks.length).toFixed(1)
      : 'N/A';

    const prompt = `You are a Lead Academic Advisor at a university portal. Analyze the following student data and return a JSON performance report:
Student Name: ${student.name}
Enrolled Program: ${course ? course.name : 'Unassigned'} (${course ? course.code : ''})
Attendance Rate: ${attendancePct}% (${presentClasses}/${totalClasses} sessions)
Average Score: ${avgScore}%
Recent Subject Marks: ${JSON.stringify(studentMarks.map(m => ({ subject: m.subjectName, score: `${m.marksObtained}/${m.maxMarks}` })))}
Tuition Fee Status: ${JSON.stringify(studentFees.map(f => ({ desc: f.description, status: f.status, dueDate: f.dueDate })))}

Generate a structured report in JSON format with fields:
- overallSummary: string (2-3 sentences concise executive summary)
- academicPerformance: string (1-2 sentences on subject mastery)
- attendanceInsight: string (1-2 sentences on punctuality and risk level if attendance < 75%)
- keyStrengths: string[] (3 bullet points)
- areasForImprovement: string[] (2-3 bullet points)
- recommendedActionPlan: string[] (3 actionable steps for faculty and student)
- predictedGradeRange: string (e.g. "A / A-" or "B+ / B")`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallSummary: { type: Type.STRING },
            academicPerformance: { type: Type.STRING },
            attendanceInsight: { type: Type.STRING },
            keyStrengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            areasForImprovement: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendedActionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            predictedGradeRange: { type: Type.STRING }
          },
          required: ['overallSummary', 'academicPerformance', 'attendanceInsight', 'keyStrengths', 'areasForImprovement', 'recommendedActionPlan', 'predictedGradeRange']
        }
      }
    });

    logActivity(`Generated AI Report for ${student.name}`, 'ai');
    const resultJson = JSON.parse(response.text || '{}');
    res.json(resultJson);
  } catch (error: any) {
    console.error('Error generating AI student report:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI student report' });
  }
});

// AI Academic Copilot / Advisor Chat
app.post('/api/ai/advisor', async (req, res) => {
  try {
    const { message, context } = req.body;

    const systemPrompt = `You are "Aura", the AI Academic Intelligence Advisor built into the University Student Portal. You provide clear, professional, empathetic, and actionable advice to faculty, institutional directors, and students.
Current Portal Context Snapshot:
- Total Enrolled Students: ${studentsStore.length}
- Courses: ${coursesStore.map(c => c.code).join(', ')}
- Pending Fees Count: ${feesStore.filter(f => f.status === 'Pending' || f.status === 'Overdue').length}
- Active Announcements: ${announcementsStore.length}

User Query / Message: "${message}"

Give a direct, well-structured, clear response with relevant advice, strategies, or insights. If asked about student performance or portal management, reference practical educational strategies.`;

    const ai = getGeminiClient();
    if (!ai) {
      const localReply = generateLocalAdvisorReply(message || '');
      logActivity(`Local AI Advisor fallback used for: "${(message || '').substring(0, 30)}..."`, 'ai');
      return res.json({ reply: localReply });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: systemPrompt
    });

    logActivity(`Consulted AI Advisor: "${message.substring(0, 30)}..."`, 'ai');
    res.json({ reply: response.text });
  } catch (error: any) {
    console.error('Error with AI Advisor:', error);
    res.status(500).json({ error: error.message || 'AI Advisor service error' });
  }
});

// AI Quiz Generator for Course Modules
app.post('/api/ai/generate-quiz', async (req, res) => {
  try {
    const { courseName, topic, numberOfQuestions = 3 } = req.body;

    const prompt = `Generate a ${numberOfQuestions}-question multiple choice practice quiz for the course "${courseName}" on topic: "${topic || 'General Core Concepts'}".
Return a JSON array of questions where each question has:
- question: string
- options: string[] (exactly 4 options)
- correctAnswerIndex: number (0, 1, 2, or 3)
- explanation: string (brief explanation of why the answer is correct)`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswerIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ['question', 'options', 'correctAnswerIndex', 'explanation']
          }
        }
      }
    });

    logActivity(`Generated AI Quiz for course ${courseName}`, 'ai');
    res.json(JSON.parse(response.text || '[]'));
  } catch (error: any) {
    console.error('Error generating AI Quiz:', error);
    res.status(500).json({ error: error.message || 'Failed to generate quiz' });
  }
});


// Start server function handling Vite middleware and static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Management Portal server listening on port ${PORT}`);
  });
}

export default app;

if (!process.env.VERCEL) {
  startServer();
}

