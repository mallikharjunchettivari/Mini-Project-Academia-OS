import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { pool, initDb, seedIfEmpty, rowToAdvisory, rowToEvent, rowToAnnouncement } from './src/db/mysql';
import mysql from 'mysql2/promise';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '10mb' }));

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
      headers: { 'User-Agent': 'aistudio-build' }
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

// Helper — log an activity to MySQL
async function logActivity(description: string, category: string, user: string = 'Admin') {
  try {
    const id = 'act_' + Math.random().toString(36).substring(2, 9);
    await pool.execute(
      `INSERT INTO activity_logs (id, description, timestamp, category, user) VALUES (?, ?, ?, ?, ?)`,
      [id, description, new Date().toISOString(), category, user]
    );
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
}

// ---------------------------------------------------------------------------
// HEALTH & DATABASE STATS
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/database/stats', async (_req, res) => {
  try {
    const departmentsList = ['MECHANICAL', 'EEE', 'ECE', 'CIVIL', 'CSE', 'CSC', 'CSD', 'CAI', 'CST', 'CSM'];
    const [[{ totalStudents }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalStudents FROM students');
    const [[{ totalCourses }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalCourses FROM courses');
    const [[{ totalAttendanceRecords }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalAttendanceRecords FROM attendance');
    const [[{ totalMarkRecords }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalMarkRecords FROM marks');
    const [[{ totalAdvisories }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalAdvisories FROM advisories');
    const [[{ totalCertificates }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalCertificates FROM certificates');
    const [[{ totalEvents }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalEvents FROM events');

    const deptBreakdownPromises = departmentsList.map(async (dept) => {
      const [[{ cnt }]] = await pool.execute<mysql.RowDataPacket[]>(
        'SELECT COUNT(*) AS cnt FROM students WHERE department = ?', [dept]
      );
      return { department: dept, studentCount: cnt };
    });
    const departmentBreakdown = await Promise.all(deptBreakdownPromises);

    res.json({
      totalStudents, totalCourses,
      totalDepartments: departmentsList.length,
      totalAttendanceRecords, totalMarkRecords, totalAdvisories, totalCertificates, totalEvents,
      departmentBreakdown,
      databaseUrl: process.env.MYSQL_DATABASE || 'academia_os',
      apiBaseUrl: process.env.VITE_API_BASE_URL || '/api',
      status: 'MySQL Active & Connected',
      uptime: process.uptime()
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/database/export', async (_req, res) => {
  try {
    const [students]      = await pool.execute('SELECT * FROM students');
    const [courses]       = await pool.execute('SELECT * FROM courses');
    const [attendance]    = await pool.execute('SELECT * FROM attendance');
    const [marks]         = await pool.execute('SELECT * FROM marks');
    const [documents]     = await pool.execute('SELECT * FROM documents');
    const [fees]          = await pool.execute('SELECT * FROM fees');
    const [timetable]     = await pool.execute('SELECT * FROM timetable');
    const [announcements] = await pool.execute('SELECT * FROM announcements');
    const [activities]    = await pool.execute('SELECT * FROM activity_logs');
    const [advisories]    = await pool.execute('SELECT * FROM advisories');
    const [certificates]  = await pool.execute('SELECT * FROM certificates');
    const [events]        = await pool.execute('SELECT * FROM events');
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="university_database_backup.json"');
    res.json({ students, courses, attendance, marks, documents, fees, timetable, announcements, activities, advisories, certificates, events, exportedAt: new Date().toISOString() });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/database/reset', async (_req, res) => {
  try {
    const tables = ['events','certificates','advisories','activity_logs','announcements','timetable','fees','documents','marks','attendance','students','courses'];
    for (const t of tables) await pool.execute(`TRUNCATE TABLE \`${t}\``);
    await seedIfEmpty();
    await logActivity('Database state reset to default university seeds', 'ai');
    res.json({ success: true, message: 'Database reset to default seeds.' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// STUDENTS
// ---------------------------------------------------------------------------
app.get('/api/students', async (req, res) => {
  try {
    const { department, search } = req.query;
    let sql = 'SELECT * FROM students WHERE 1=1';
    const params: any[] = [];
    if (department && typeof department === 'string') {
      sql += ' AND department = ?'; params.push(department);
    }
    if (search && typeof search === 'string') {
      sql += ' AND (name LIKE ? OR id LIKE ? OR email LIKE ? OR department LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(sql, params);
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/students', async (req, res) => {
  try {
    const s = req.body;
    s.id = s.id || 's_' + Date.now();
    await pool.execute(
      `INSERT INTO students (id, name, email, phone, age, gender, department, courseId,
        enrolledDate, address, avatarUrl, guardianName, guardianPhone, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [s.id, s.name, s.email, s.phone, s.age, s.gender, s.department, s.courseId,
       s.enrolledDate?.split('T')[0] ?? null, s.address, s.avatarUrl,
       s.guardianName ?? null, s.guardianPhone ?? null, s.status ?? 'Active']
    );
    await logActivity(`Added new student: ${s.name}`, 'student');
    res.status(201).json(s);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const s = req.body;
    await pool.execute(
      `UPDATE students SET name=?, email=?, phone=?, age=?, gender=?, department=?, courseId=?,
        enrolledDate=?, address=?, avatarUrl=?, guardianName=?, guardianPhone=?, status=?
       WHERE id=?`,
      [s.name, s.email, s.phone, s.age, s.gender, s.department, s.courseId,
       s.enrolledDate?.split('T')[0] ?? null, s.address, s.avatarUrl,
       s.guardianName ?? null, s.guardianPhone ?? null, s.status, id]
    );
    const [[updated]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM students WHERE id=?', [id]);
    if (!updated) return res.status(404).json({ error: 'Student not found' });
    await logActivity(`Updated details for student: ${updated.name}`, 'student');
    res.json(updated);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [[row]] = await pool.execute<mysql.RowDataPacket[]>('SELECT name FROM students WHERE id=?', [id]);
    await pool.execute('DELETE FROM students WHERE id=?', [id]);
    if (row) await logActivity(`Deleted student record: ${row.name}`, 'student');
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// COURSES
// ---------------------------------------------------------------------------
app.get('/api/courses', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM courses');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/courses', async (req, res) => {
  try {
    const c = req.body;
    c.id = c.id || 'c_' + Date.now();
    await pool.execute(
      `INSERT INTO courses (id, code, name, description, credits, instructor, department, semester)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [c.id, c.code, c.name, c.description, c.credits, c.instructor, c.department, c.semester]
    );
    await logActivity(`Created new course: ${c.code} - ${c.name}`, 'course');
    res.status(201).json(c);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put('/api/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const c = req.body;
    await pool.execute(
      `UPDATE courses SET code=?, name=?, description=?, credits=?, instructor=?, department=?, semester=? WHERE id=?`,
      [c.code, c.name, c.description, c.credits, c.instructor, c.department, c.semester, id]
    );
    const [[updated]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM courses WHERE id=?', [id]);
    if (!updated) return res.status(404).json({ error: 'Course not found' });
    await logActivity(`Updated course: ${updated.code}`, 'course');
    res.json(updated);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// ATTENDANCE
// ---------------------------------------------------------------------------
app.get('/api/attendance', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM attendance ORDER BY date DESC');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/attendance/bulk', async (req, res) => {
  try {
    const { records } = req.body as { records: any[] };
    if (!Array.isArray(records)) return res.status(400).json({ error: 'Invalid input format' });
    for (const rec of records) {
      rec.id = rec.id || 'att_' + Math.random().toString(36).substring(2, 9);
      await pool.execute(
        `INSERT INTO attendance (id, studentId, date, status, notes) VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status=VALUES(status), notes=VALUES(notes)`,
        [rec.id, rec.studentId, rec.date?.split('T')[0] ?? null, rec.status, rec.notes ?? null]
      );
    }
    await logActivity(`Bulk attendance marked for ${records.length} records on ${records[0]?.date || 'today'}`, 'attendance');
    res.json({ success: true, count: records.length });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// MARKS
// ---------------------------------------------------------------------------
app.get('/api/marks', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM marks ORDER BY examDate DESC');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/marks', async (req, res) => {
  try {
    const m = req.body;
    m.id = m.id || 'm_' + Date.now();
    await pool.execute(
      `INSERT INTO marks (id, studentId, subjectName, marksObtained, maxMarks, examDate, semester) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [m.id, m.studentId, m.subjectName, m.marksObtained, m.maxMarks, m.examDate?.split('T')[0] ?? null, m.semester]
    );
    const [[student]] = await pool.execute<mysql.RowDataPacket[]>('SELECT name FROM students WHERE id=?', [m.studentId]);
    await logActivity(`Recorded grade for ${student?.name || m.studentId} in ${m.subjectName}: ${m.marksObtained}/${m.maxMarks}`, 'marks');
    res.status(201).json(m);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/marks/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM marks WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// DOCUMENTS
// ---------------------------------------------------------------------------
app.get('/api/documents', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM documents ORDER BY uploadDate DESC');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/documents', async (req, res) => {
  try {
    const d = req.body;
    d.id = d.id || 'doc_' + Date.now();
    await pool.execute(
      `INSERT INTO documents (id, studentId, name, type, size, uploadDate) VALUES (?, ?, ?, ?, ?, ?)`,
      [d.id, d.studentId, d.name, d.type, d.size, d.uploadDate?.split('T')[0] ?? null]
    );
    await logActivity(`Uploaded document: ${d.name}`, 'student');
    res.status(201).json(d);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/documents/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM documents WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// FEES
// ---------------------------------------------------------------------------
app.get('/api/fees', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM fees ORDER BY dueDate ASC');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/fees', async (req, res) => {
  try {
    const f = req.body;
    f.id = f.id || 'f_' + Date.now();
    await pool.execute(
      `INSERT INTO fees (id, studentId, amount, dueDate, paidDate, status, description) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [f.id, f.studentId, f.amount, f.dueDate?.split('T')[0] ?? null, f.paidDate?.split('T')[0] ?? null, f.status ?? 'Pending', f.description]
    );
    await logActivity(`Added fee invoice of $${f.amount} for student`, 'fee');
    res.status(201).json(f);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put('/api/fees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const f = req.body;
    await pool.execute(
      `UPDATE fees SET amount=?, dueDate=?, paidDate=?, status=?, description=? WHERE id=?`,
      [f.amount, f.dueDate?.split('T')[0] ?? null, f.paidDate?.split('T')[0] ?? null, f.status, f.description, id]
    );
    const [[updated]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM fees WHERE id=?', [id]);
    if (!updated) return res.status(404).json({ error: 'Fee record not found' });
    await logActivity(`Fee status updated to ${updated.status} for record ${id}`, 'fee');
    res.json(updated);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// TIMETABLE
// ---------------------------------------------------------------------------
app.get('/api/timetable', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM timetable ORDER BY FIELD(day,"Monday","Tuesday","Wednesday","Thursday","Friday"), startTime');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/timetable', async (req, res) => {
  try {
    const t = req.body;
    t.id = t.id || 't_' + Date.now();
    await pool.execute(
      `INSERT INTO timetable (id, courseId, day, startTime, endTime, room, subject, instructor) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [t.id, t.courseId, t.day, t.startTime, t.endTime, t.room, t.subject, t.instructor]
    );
    await logActivity(`Added timetable slot: ${t.day} ${t.startTime} - ${t.subject}`, 'course');
    res.status(201).json(t);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/timetable/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM timetable WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// ANNOUNCEMENTS
// ---------------------------------------------------------------------------
app.get('/api/announcements', async (_req, res) => {
  try {
    const [rows] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM announcements ORDER BY pinned DESC, date DESC');
    res.json(rows.map(rowToAnnouncement));
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/announcements', async (req, res) => {
  try {
    const an = req.body;
    an.id = an.id || 'a_' + Date.now();
    an.date = an.date || new Date().toISOString().split('T')[0];
    await pool.execute(
      `INSERT INTO announcements (id, title, content, date, author, category, pinned) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [an.id, an.title, an.content, an.date, an.author, an.category, an.pinned ? 1 : 0]
    );
    await logActivity(`Posted announcement: ${an.title}`, 'announcement');
    res.status(201).json(an);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/announcements/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM announcements WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// ACTIVITIES
// ---------------------------------------------------------------------------
app.get('/api/activities', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 50');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// ADVISORIES & INTERVENTIONS
// ---------------------------------------------------------------------------
app.get('/api/advisories', async (_req, res) => {
  try {
    const [rows] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM advisories ORDER BY createdAt DESC');
    res.json(rows.map(rowToAdvisory));
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/advisories', async (req, res) => {
  try {
    const adv = req.body;
    adv.id = adv.id || 'adv_' + Date.now();
    adv.createdAt = adv.createdAt || new Date().toISOString().split('T')[0];
    adv.status = adv.status || 'Active';
    await pool.execute(
      `INSERT INTO advisories (id, studentId, studentName, authorName, authorRole, riskCategory,
        urgency, title, adviceText, actionPlan, createdAt_field, status, studentResponse, studentResponseDate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [adv.id, adv.studentId, adv.studentName, adv.authorName, adv.authorRole, adv.riskCategory,
       adv.urgency, adv.title, adv.adviceText, JSON.stringify(adv.actionPlan ?? []),
       adv.createdAt, adv.status, adv.studentResponse ?? null, adv.studentResponseDate ?? null]
    );
    await logActivity(`Issued staff advisory for student ${adv.studentName}: "${adv.title}"`, 'ai');
    res.status(201).json(adv);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put('/api/advisories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const adv = req.body;
    await pool.execute(
      `UPDATE advisories SET studentId=?, studentName=?, authorName=?, authorRole=?, riskCategory=?,
        urgency=?, title=?, adviceText=?, actionPlan=?, createdAt_field=?, status=?,
        studentResponse=?, studentResponseDate=? WHERE id=?`,
      [adv.studentId, adv.studentName, adv.authorName, adv.authorRole, adv.riskCategory,
       adv.urgency, adv.title, adv.adviceText, JSON.stringify(adv.actionPlan ?? []),
       adv.createdAt, adv.status, adv.studentResponse ?? null, adv.studentResponseDate ?? null, id]
    );
    const [[updated]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM advisories WHERE id=?', [id]);
    if (!updated) return res.status(404).json({ error: 'Advisory not found' });
    await logActivity(`Updated advisory for ${updated.studentName} (${updated.status})`, 'ai');
    res.json(rowToAdvisory(updated));
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/advisories/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM advisories WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// CERTIFICATES & MERIT APPRECIATION
// ---------------------------------------------------------------------------
app.get('/api/certificates', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM certificates ORDER BY issueDate DESC');
    res.json(rows);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/certificates', async (req, res) => {
  try {
    const cert = req.body;
    cert.id = cert.id || 'cert_' + Date.now();
    cert.issueDate = cert.issueDate || new Date().toISOString().split('T')[0];
    cert.certificateCode = cert.certificateCode || `CERT-${new Date().getFullYear()}-${(cert.department || 'GEN').toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    await pool.execute(
      `INSERT INTO certificates (id, studentId, studentName, department, certificateType,
        issueDate, citation, issuedBy, signerTitle, certificateCode, eventId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cert.id, cert.studentId, cert.studentName, cert.department, cert.certificateType,
       cert.issueDate, cert.citation, cert.issuedBy, cert.signerTitle,
       cert.certificateCode, cert.eventId ?? null]
    );
    await logActivity(`Issued Merit Appreciation Certificate (${cert.certificateType}) to ${cert.studentName}`, 'student');
    res.status(201).json(cert);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/certificates/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM certificates WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// EVENTS & CO-CURRICULAR ACTIVITIES
// ---------------------------------------------------------------------------
app.get('/api/events', async (_req, res) => {
  try {
    const [rows] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM events ORDER BY eventDate DESC');
    res.json(rows.map(rowToEvent));
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/events', async (req, res) => {
  try {
    const ev = req.body;
    ev.id = ev.id || 'evt_' + Date.now();
    await pool.execute(
      `INSERT INTO events (id, studentId, studentName, department, category, eventName,
        organizer, eventDate, positionSecured, achievementDescription, certificateIssued, certificateId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ev.id, ev.studentId, ev.studentName, ev.department, ev.category, ev.eventName,
       ev.organizer, ev.eventDate?.split('T')[0] ?? null, ev.positionSecured,
       ev.achievementDescription, ev.certificateIssued ? 1 : 0, ev.certificateId ?? null]
    );
    await logActivity(`Recorded co-curricular activity (${ev.category}): ${ev.eventName} for ${ev.studentName}`, 'student');
    res.status(201).json(ev);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.put('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const ev = req.body;
    await pool.execute(
      `UPDATE events SET studentId=?, studentName=?, department=?, category=?, eventName=?,
        organizer=?, eventDate=?, positionSecured=?, achievementDescription=?,
        certificateIssued=?, certificateId=? WHERE id=?`,
      [ev.studentId, ev.studentName, ev.department, ev.category, ev.eventName,
       ev.organizer, ev.eventDate?.split('T')[0] ?? null, ev.positionSecured,
       ev.achievementDescription, ev.certificateIssued ? 1 : 0, ev.certificateId ?? null, id]
    );
    const [[updated]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM events WHERE id=?', [id]);
    if (!updated) return res.status(404).json({ error: 'Event not found' });
    res.json(rowToEvent(updated));
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/events/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM events WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ---------------------------------------------------------------------------
// AI ENDPOINTS (GEMINI API)
// ---------------------------------------------------------------------------

// AI Co-curricular & Extra-curricular Analytics
app.post('/api/ai/analyze-activities', async (req, res) => {
  try {
    const { department } = req.body;
    let sql = 'SELECT * FROM events';
    const params: any[] = [];
    if (department && department !== 'ALL') { sql += ' WHERE department = ?'; params.push(department); }
    const [targetEvents] = await pool.execute<mysql.RowDataPacket[]>(sql, params);

    const prompt = `Analyze the student participation & achievements in co-curricular, extra-curricular, sports, and technical hackathon events for Department: ${department || 'All Departments'}.
Events Snapshot: ${JSON.stringify(targetEvents)}

Provide a concise JSON analysis report:
- summary: string (2-3 sentences analyzing active engagement, top domains, and departmental achievement rate)
- topPerformingAreas: string[] (3 bullet points, e.g. "Dominant in National Technical Hackathons", "High Athletics Medal Tally")
- recommendedGrowthAreas: string[] (2 bullet points, e.g. "Encourage more paper presentations at IEEE conferences")
- participationScore: string (e.g. "88/100 • Exemplary Level")`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            topPerformingAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedGrowthAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
            participationScore: { type: Type.STRING }
          },
          required: ['summary', 'topPerformingAreas', 'recommendedGrowthAreas', 'participationScore']
        }
      }
    });
    await logActivity(`Generated AI Activity Analysis for ${department || 'All Departments'}`, 'ai');
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error generating AI activity analysis:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze activities' });
  }
});

// AI Generate Staff Intervention Advisory
app.post('/api/ai/generate-advisory', async (req, res) => {
  try {
    const { studentId, riskCategory, customFocus } = req.body;
    const [[student]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM students WHERE id=?', [studentId]);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const [[course]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM courses WHERE id=?', [student.courseId]);
    const [sAtt] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM attendance WHERE studentId=?', [student.id]);
    const sPresent = sAtt.filter(a => a.status === 'Present').length;
    const attPct = sAtt.length > 0 ? Math.round((sPresent / sAtt.length) * 100) : 100;
    const [sMarks] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM marks WHERE studentId=?', [student.id]);

    const prompt = `You are a Senior Academic Advisor crafting an official early intervention advice note for an at-risk university student.
Student Details:
- Name: ${student.name}
- Program: ${course ? course.code + ' - ' + course.name : 'General Studies'}
- Attendance Rate: ${attPct}% (${sPresent}/${sAtt.length} sessions attended)
- Recent Subject Scores: ${JSON.stringify(sMarks.map((m: any) => ({ subject: m.subjectName, score: `${m.marksObtained}/${m.maxMarks}` })))}
- Risk Zone Focus: ${riskCategory || 'Attendance & Academic Performance Risk'}
- Additional Staff Note: ${customFocus || 'N/A'}

Generate a structured JSON response for the intervention note:
- title: string (Clear, encouraging, actionable headline, max 10 words)
- adviceText: string (2-3 sentences of empathetic, clear guidance)
- actionPlan: string[] (3-4 concise, measurable, mandatory action steps)
- urgency: "High" | "Medium" | "Low"`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            adviceText: { type: Type.STRING },
            actionPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
            urgency: { type: Type.STRING }
          },
          required: ['title', 'adviceText', 'actionPlan', 'urgency']
        }
      }
    });
    await logActivity(`Generated AI Early Intervention Note for ${student.name}`, 'ai');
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
    const [[student]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM students WHERE id=?', [studentId]);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const [[course]] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM courses WHERE id=?', [student.courseId]);
    const [studentAttendance] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM attendance WHERE studentId=?', [studentId]);
    const [studentMarks] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM marks WHERE studentId=?', [studentId]);
    const [studentFees] = await pool.execute<mysql.RowDataPacket[]>('SELECT * FROM fees WHERE studentId=?', [studentId]);

    const totalClasses = studentAttendance.length;
    const presentClasses = studentAttendance.filter(a => a.status === 'Present').length;
    const attendancePct = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 100;
    const avgScore = studentMarks.length > 0
      ? (studentMarks.reduce((acc: number, m: any) => acc + (m.marksObtained / m.maxMarks) * 100, 0) / studentMarks.length).toFixed(1)
      : 'N/A';

    const prompt = `You are a Lead Academic Advisor at a university portal. Analyze the following student data and return a JSON performance report:
Student Name: ${student.name}
Enrolled Program: ${course ? course.name : 'Unassigned'} (${course ? course.code : ''})
Attendance Rate: ${attendancePct}% (${presentClasses}/${totalClasses} sessions)
Average Score: ${avgScore}%
Recent Subject Marks: ${JSON.stringify(studentMarks.map((m: any) => ({ subject: m.subjectName, score: `${m.marksObtained}/${m.maxMarks}` })))}
Tuition Fee Status: ${JSON.stringify(studentFees.map((f: any) => ({ desc: f.description, status: f.status, dueDate: f.dueDate })))}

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
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallSummary: { type: Type.STRING },
            academicPerformance: { type: Type.STRING },
            attendanceInsight: { type: Type.STRING },
            keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            areasForImprovement: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedActionPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
            predictedGradeRange: { type: Type.STRING }
          },
          required: ['overallSummary', 'academicPerformance', 'attendanceInsight', 'keyStrengths', 'areasForImprovement', 'recommendedActionPlan', 'predictedGradeRange']
        }
      }
    });
    await logActivity(`Generated AI Report for ${student.name}`, 'ai');
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error generating AI student report:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI student report' });
  }
});

// AI Academic Copilot / Advisor Chat
app.post('/api/ai/advisor', async (req, res) => {
  try {
    const { message } = req.body;
    const [[{ totalStudents }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalStudents FROM students');
    const [[{ pendingFees }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS pendingFees FROM fees WHERE status IN ("Pending","Overdue")');
    const [[{ totalAnnouncements }]] = await pool.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS totalAnnouncements FROM announcements');
    const [courses] = await pool.execute<mysql.RowDataPacket[]>('SELECT code FROM courses');

    const systemPrompt = `You are "Aura", the AI Academic Intelligence Advisor built into the University Student Portal. You provide clear, professional, empathetic, and actionable advice to faculty, institutional directors, and students.
Current Portal Context Snapshot:
- Total Enrolled Students: ${totalStudents}
- Courses: ${courses.map((c: any) => c.code).join(', ')}
- Pending Fees Count: ${pendingFees}
- Active Announcements: ${totalAnnouncements}

User Query / Message: "${message}"

Give a direct, well-structured, clear response with relevant advice, strategies, or insights.`;

    const ai = getGeminiClient();
    if (!ai) {
      const localReply = generateLocalAdvisorReply(message || '');
      await logActivity(`Local AI Advisor fallback used for: "${(message || '').substring(0, 30)}..."`, 'ai');
      return res.json({ reply: localReply });
    }
    const response = await ai.models.generateContent({ model: 'gemini-2.0-flash', contents: systemPrompt });
    await logActivity(`Consulted AI Advisor: "${message.substring(0, 30)}..."`, 'ai');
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
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswerIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ['question', 'options', 'correctAnswerIndex', 'explanation']
          }
        }
      }
    });
    await logActivity(`Generated AI Quiz for course ${courseName}`, 'ai');
    res.json(JSON.parse(response.text || '[]'));
  } catch (error: any) {
    console.error('Error generating AI Quiz:', error);
    res.status(500).json({ error: error.message || 'Failed to generate quiz' });
  }
});

// ---------------------------------------------------------------------------
// Server Boot — init MySQL then start
// ---------------------------------------------------------------------------
async function startServer() {
  // Init MySQL: create tables + seed data
  await initDb();
  await seedIfEmpty();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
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
