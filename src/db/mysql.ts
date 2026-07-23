import mysql from 'mysql2/promise';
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
} from '../mockData';

// ---------------------------------------------------------------------------
// Connection Pool
// ---------------------------------------------------------------------------
export const pool = mysql.createPool({
  host:     process.env.MYSQL_HOST     || 'localhost',
  port:     Number(process.env.MYSQL_PORT || 3306),
  user:     process.env.MYSQL_USER     || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'academia_os',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00',
});

// ---------------------------------------------------------------------------
// Schema Initialisation  — CREATE TABLE IF NOT EXISTS for all 12 entities
// ---------------------------------------------------------------------------
export async function initDb(): Promise<void> {
  const conn = await pool.getConnection();
  try {
    // Test connectivity first
    await conn.ping();
    console.log('✅ MySQL connected successfully');

    // 1. Students
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS students (
        id            VARCHAR(64)  PRIMARY KEY,
        name          VARCHAR(255) NOT NULL,
        email         VARCHAR(255) NOT NULL,
        phone         VARCHAR(50),
        age           INT,
        gender        ENUM('Male','Female','Other'),
        department    VARCHAR(50),
        courseId      VARCHAR(64),
        enrolledDate  DATE,
        address       TEXT,
        avatarUrl     TEXT,
        guardianName  VARCHAR(255),
        guardianPhone VARCHAR(50),
        status        ENUM('Active','On Leave','Graduated','Suspended') DEFAULT 'Active',
        createdAt     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 2. Courses
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS courses (
        id          VARCHAR(64)  PRIMARY KEY,
        code        VARCHAR(50)  NOT NULL,
        name        VARCHAR(255) NOT NULL,
        description TEXT,
        credits     INT          DEFAULT 4,
        instructor  VARCHAR(255),
        department  VARCHAR(50),
        semester    VARCHAR(50),
        createdAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 3. Attendance
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS attendance (
        id        VARCHAR(64) PRIMARY KEY,
        studentId VARCHAR(64) NOT NULL,
        date      DATE        NOT NULL,
        status    ENUM('Present','Absent','Late','Excused') NOT NULL,
        notes     TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_student (studentId),
        INDEX idx_date    (date)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 4. Marks
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS marks (
        id             VARCHAR(64)  PRIMARY KEY,
        studentId      VARCHAR(64)  NOT NULL,
        subjectName    VARCHAR(255),
        marksObtained  DECIMAL(5,2) NOT NULL,
        maxMarks       DECIMAL(5,2) NOT NULL,
        examDate       DATE,
        semester       VARCHAR(50),
        createdAt      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_student (studentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 5. Documents
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS documents (
        id         VARCHAR(64)  PRIMARY KEY,
        studentId  VARCHAR(64)  NOT NULL,
        name       VARCHAR(255) NOT NULL,
        type       VARCHAR(100),
        size       VARCHAR(50),
        uploadDate DATE,
        createdAt  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_student (studentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 6. Fees
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS fees (
        id          VARCHAR(64) PRIMARY KEY,
        studentId   VARCHAR(64) NOT NULL,
        amount      DECIMAL(10,2) NOT NULL,
        dueDate     DATE,
        paidDate    DATE,
        status      ENUM('Paid','Pending','Overdue') DEFAULT 'Pending',
        description TEXT,
        createdAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_student (studentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 7. Timetable
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS timetable (
        id         VARCHAR(64) PRIMARY KEY,
        courseId   VARCHAR(64),
        day        ENUM('Monday','Tuesday','Wednesday','Thursday','Friday') NOT NULL,
        startTime  VARCHAR(10),
        endTime    VARCHAR(10),
        room       VARCHAR(100),
        subject    VARCHAR(255),
        instructor VARCHAR(255),
        createdAt  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 8. Announcements
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS announcements (
        id        VARCHAR(64)  PRIMARY KEY,
        title     VARCHAR(255) NOT NULL,
        content   TEXT,
        date      DATE,
        author    VARCHAR(255),
        category  ENUM('Academic','Exam','Event','Urgent'),
        pinned    TINYINT(1) DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 9. Activity Logs
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id          VARCHAR(64)  PRIMARY KEY,
        description TEXT         NOT NULL,
        timestamp   VARCHAR(50),
        category    ENUM('student','course','attendance','marks','fee','announcement','ai'),
        user        VARCHAR(100),
        createdAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_ts (timestamp)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 10. Advisories (actionPlan stored as JSON array)
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS advisories (
        id                  VARCHAR(64)  PRIMARY KEY,
        studentId           VARCHAR(64)  NOT NULL,
        studentName         VARCHAR(255),
        authorName          VARCHAR(255),
        authorRole          VARCHAR(255),
        riskCategory        ENUM('Attendance Risk','Academic Score Risk','Skill Gap','General Guidance'),
        urgency             ENUM('High','Medium','Low'),
        title               VARCHAR(255),
        adviceText          TEXT,
        actionPlan          JSON,
        createdAt_field     DATE,
        status              ENUM('Active','Acknowledged','Resolved') DEFAULT 'Active',
        studentResponse     TEXT,
        studentResponseDate DATE,
        createdAt           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_student (studentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 11. Certificates
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS certificates (
        id              VARCHAR(64)  PRIMARY KEY,
        studentId       VARCHAR(64)  NOT NULL,
        studentName     VARCHAR(255),
        department      VARCHAR(50),
        certificateType VARCHAR(100),
        issueDate       DATE,
        citation        TEXT,
        issuedBy        VARCHAR(255),
        signerTitle     VARCHAR(255),
        certificateCode VARCHAR(100),
        eventId         VARCHAR(64),
        createdAt       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_student (studentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 12. Events / Co-Curricular Activities
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS events (
        id                     VARCHAR(64)  PRIMARY KEY,
        studentId              VARCHAR(64)  NOT NULL,
        studentName            VARCHAR(255),
        department             VARCHAR(50),
        category               VARCHAR(100),
        eventName              VARCHAR(255),
        organizer              VARCHAR(255),
        eventDate              DATE,
        positionSecured        VARCHAR(100),
        achievementDescription TEXT,
        certificateIssued      TINYINT(1) DEFAULT 0,
        certificateId          VARCHAR(64),
        createdAt              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_student (studentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('✅ All 12 MySQL tables initialised');
  } finally {
    conn.release();
  }
}

// ---------------------------------------------------------------------------
// Helper: parse date string → null-safe value for MySQL DATE columns
// ---------------------------------------------------------------------------
function toDateVal(d: string | undefined | null): string | null {
  if (!d) return null;
  // Already YYYY-MM-DD
  const iso = d.split('T')[0];
  return iso || null;
}

// ---------------------------------------------------------------------------
// Seed — insert mock data only if each table is empty
// ---------------------------------------------------------------------------
export async function seedIfEmpty(): Promise<void> {
  const conn = await pool.getConnection();
  try {
    // --- Courses ---
    const [cRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM courses');
    if (cRows[0].cnt === 0) {
      for (const c of initialCourses) {
        await conn.execute(
          `INSERT INTO courses (id, code, name, description, credits, instructor, department, semester)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [c.id, c.code, c.name, c.description, c.credits, c.instructor, c.department, c.semester]
        );
      }
      console.log(`✅ Seeded ${initialCourses.length} courses`);
    }

    // --- Students ---
    const [sRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM students');
    if (sRows[0].cnt === 0) {
      for (const s of initialStudents) {
        await conn.execute(
          `INSERT INTO students (id, name, email, phone, age, gender, department, courseId,
            enrolledDate, address, avatarUrl, guardianName, guardianPhone, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [s.id, s.name, s.email, s.phone, s.age, s.gender, s.department, s.courseId,
           toDateVal(s.enrolledDate), s.address, s.avatarUrl,
           s.guardianName ?? null, s.guardianPhone ?? null, s.status]
        );
      }
      console.log(`✅ Seeded ${initialStudents.length} students`);
    }

    // --- Attendance ---
    const [aRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM attendance');
    if (aRows[0].cnt === 0) {
      for (const a of initialAttendance) {
        await conn.execute(
          `INSERT INTO attendance (id, studentId, date, status, notes) VALUES (?, ?, ?, ?, ?)`,
          [a.id, a.studentId, toDateVal(a.date), a.status, a.notes ?? null]
        );
      }
      console.log(`✅ Seeded ${initialAttendance.length} attendance records`);
    }

    // --- Marks ---
    const [mRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM marks');
    if (mRows[0].cnt === 0) {
      for (const m of initialMarks) {
        await conn.execute(
          `INSERT INTO marks (id, studentId, subjectName, marksObtained, maxMarks, examDate, semester)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [m.id, m.studentId, m.subjectName, m.marksObtained, m.maxMarks, toDateVal(m.examDate), m.semester]
        );
      }
      console.log(`✅ Seeded ${initialMarks.length} mark records`);
    }

    // --- Documents ---
    const [dRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM documents');
    if (dRows[0].cnt === 0) {
      for (const d of initialDocuments) {
        await conn.execute(
          `INSERT INTO documents (id, studentId, name, type, size, uploadDate) VALUES (?, ?, ?, ?, ?, ?)`,
          [d.id, d.studentId, d.name, d.type, d.size, toDateVal(d.uploadDate)]
        );
      }
      console.log(`✅ Seeded ${initialDocuments.length} documents`);
    }

    // --- Fees ---
    const [fRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM fees');
    if (fRows[0].cnt === 0) {
      for (const f of initialFees) {
        await conn.execute(
          `INSERT INTO fees (id, studentId, amount, dueDate, paidDate, status, description)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [f.id, f.studentId, f.amount, toDateVal(f.dueDate), toDateVal(f.paidDate ?? null), f.status, f.description]
        );
      }
      console.log(`✅ Seeded ${initialFees.length} fee records`);
    }

    // --- Timetable ---
    const [tRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM timetable');
    if (tRows[0].cnt === 0) {
      for (const t of initialTimetable) {
        await conn.execute(
          `INSERT INTO timetable (id, courseId, day, startTime, endTime, room, subject, instructor)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [t.id, t.courseId, t.day, t.startTime, t.endTime, t.room, t.subject, t.instructor]
        );
      }
      console.log(`✅ Seeded ${initialTimetable.length} timetable slots`);
    }

    // --- Announcements ---
    const [anRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM announcements');
    if (anRows[0].cnt === 0) {
      for (const an of initialAnnouncements) {
        await conn.execute(
          `INSERT INTO announcements (id, title, content, date, author, category, pinned)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [an.id, an.title, an.content, toDateVal(an.date), an.author, an.category, an.pinned ? 1 : 0]
        );
      }
      console.log(`✅ Seeded ${initialAnnouncements.length} announcements`);
    }

    // --- Activity Logs ---
    const [acRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM activity_logs');
    if (acRows[0].cnt === 0) {
      for (const ac of initialActivities) {
        await conn.execute(
          `INSERT INTO activity_logs (id, description, timestamp, category, user) VALUES (?, ?, ?, ?, ?)`,
          [ac.id, ac.description, ac.timestamp, ac.category, ac.user]
        );
      }
      console.log(`✅ Seeded ${initialActivities.length} activity logs`);
    }

    // --- Advisories ---
    const [advRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM advisories');
    if (advRows[0].cnt === 0) {
      for (const adv of initialAdvisories) {
        await conn.execute(
          `INSERT INTO advisories (id, studentId, studentName, authorName, authorRole, riskCategory,
            urgency, title, adviceText, actionPlan, createdAt_field, status, studentResponse, studentResponseDate)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [adv.id, adv.studentId, adv.studentName, adv.authorName, adv.authorRole,
           adv.riskCategory, adv.urgency, adv.title, adv.adviceText,
           JSON.stringify(adv.actionPlan), toDateVal(adv.createdAt), adv.status,
           adv.studentResponse ?? null, toDateVal(adv.studentResponseDate ?? null)]
        );
      }
      console.log(`✅ Seeded ${initialAdvisories.length} advisories`);
    }

    // --- Certificates ---
    const [certRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM certificates');
    if (certRows[0].cnt === 0) {
      for (const cert of initialCertificates) {
        await conn.execute(
          `INSERT INTO certificates (id, studentId, studentName, department, certificateType,
            issueDate, citation, issuedBy, signerTitle, certificateCode, eventId)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [cert.id, cert.studentId, cert.studentName, cert.department, cert.certificateType,
           toDateVal(cert.issueDate), cert.citation, cert.issuedBy, cert.signerTitle,
           cert.certificateCode, cert.eventId ?? null]
        );
      }
      console.log(`✅ Seeded ${initialCertificates.length} certificates`);
    }

    // --- Events ---
    const [evRows] = await conn.execute<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM events');
    if (evRows[0].cnt === 0) {
      for (const ev of initialEventActivities) {
        await conn.execute(
          `INSERT INTO events (id, studentId, studentName, department, category, eventName,
            organizer, eventDate, positionSecured, achievementDescription, certificateIssued, certificateId)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [ev.id, ev.studentId, ev.studentName, ev.department, ev.category, ev.eventName,
           ev.organizer, toDateVal(ev.eventDate), ev.positionSecured, ev.achievementDescription,
           ev.certificateIssued ? 1 : 0, ev.certificateId ?? null]
        );
      }
      console.log(`✅ Seeded ${initialEventActivities.length} events`);
    }

    console.log('✅ Database seed check complete — all data ready');
  } finally {
    conn.release();
  }
}

// ---------------------------------------------------------------------------
// Helper: map DB row → typed object (parse JSON columns, booleans, dates)
// ---------------------------------------------------------------------------
export function rowToAdvisory(row: any) {
  return {
    ...row,
    actionPlan: typeof row.actionPlan === 'string' ? JSON.parse(row.actionPlan) : (row.actionPlan ?? []),
    createdAt: row.createdAt_field ?? row.createdAt,
  };
}

export function rowToEvent(row: any) {
  return {
    ...row,
    certificateIssued: Boolean(row.certificateIssued),
  };
}

export function rowToAnnouncement(row: any) {
  return {
    ...row,
    pinned: Boolean(row.pinned),
  };
}
