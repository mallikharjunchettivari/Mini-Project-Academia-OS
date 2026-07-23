/**
 * Academia OS — MySQL Setup Wizard
 * Run: npm run setup:db
 *
 * Launches a browser popup to collect MySQL credentials,
 * auto-creates the database & all 12 schemas, then saves to .env
 */

import express from 'express';
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env');
const SETUP_PORT = 4321;

const app = express();
app.use(express.json());

// ---------------------------------------------------------------------------
// All 12 CREATE TABLE statements (same as src/db/mysql.ts)
// ---------------------------------------------------------------------------
const CREATE_TABLES = [
  `CREATE TABLE IF NOT EXISTS students (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS courses (
    id          VARCHAR(64)  PRIMARY KEY,
    code        VARCHAR(50)  NOT NULL,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    credits     INT          DEFAULT 4,
    instructor  VARCHAR(255),
    department  VARCHAR(50),
    semester    VARCHAR(50),
    createdAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS attendance (
    id        VARCHAR(64) PRIMARY KEY,
    studentId VARCHAR(64) NOT NULL,
    date      DATE        NOT NULL,
    status    ENUM('Present','Absent','Late','Excused') NOT NULL,
    notes     TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_student (studentId),
    INDEX idx_date    (date)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS marks (
    id             VARCHAR(64)  PRIMARY KEY,
    studentId      VARCHAR(64)  NOT NULL,
    subjectName    VARCHAR(255),
    marksObtained  DECIMAL(5,2) NOT NULL,
    maxMarks       DECIMAL(5,2) NOT NULL,
    examDate       DATE,
    semester       VARCHAR(50),
    createdAt      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_student (studentId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS documents (
    id         VARCHAR(64)  PRIMARY KEY,
    studentId  VARCHAR(64)  NOT NULL,
    name       VARCHAR(255) NOT NULL,
    type       VARCHAR(100),
    size       VARCHAR(50),
    uploadDate DATE,
    createdAt  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_student (studentId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS fees (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS timetable (
    id         VARCHAR(64) PRIMARY KEY,
    courseId   VARCHAR(64),
    day        ENUM('Monday','Tuesday','Wednesday','Thursday','Friday') NOT NULL,
    startTime  VARCHAR(10),
    endTime    VARCHAR(10),
    room       VARCHAR(100),
    subject    VARCHAR(255),
    instructor VARCHAR(255),
    createdAt  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS announcements (
    id        VARCHAR(64)  PRIMARY KEY,
    title     VARCHAR(255) NOT NULL,
    content   TEXT,
    date      DATE,
    author    VARCHAR(255),
    category  ENUM('Academic','Exam','Event','Urgent'),
    pinned    TINYINT(1) DEFAULT 0,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS activity_logs (
    id          VARCHAR(64)  PRIMARY KEY,
    description TEXT         NOT NULL,
    timestamp   VARCHAR(50),
    category    ENUM('student','course','attendance','marks','fee','announcement','ai'),
    user        VARCHAR(100),
    createdAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ts (timestamp)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS advisories (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS certificates (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS events (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

const TABLE_NAMES = [
  'students','courses','attendance','marks','documents','fees',
  'timetable','announcements','activity_logs','advisories','certificates','events'
];

// ---------------------------------------------------------------------------
// API: Test connection + provision DB + create tables + write .env
// ---------------------------------------------------------------------------
app.post('/api/setup', async (req, res) => {
  const { host, port, user, password, database } = req.body as {
    host: string; port: number; user: string; password: string; database: string;
  };

  const steps: string[] = [];
  try {
    // Step 1: Connect without selecting a DB so we can CREATE DATABASE
    const rootConn = await mysql.createConnection({ host, port, user, password });
    steps.push('✅ Connected to MySQL server');

    // Step 2: Create the database if it doesn't exist
    await rootConn.execute(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    steps.push(`✅ Database \`${database}\` ready`);
    await rootConn.end();

    // Step 3: Reconnect on the target database
    const dbConn = await mysql.createConnection({ host, port, user, password, database });
    steps.push(`✅ Switched to database \`${database}\``);

    // Step 4: Create all 12 tables
    for (let i = 0; i < CREATE_TABLES.length; i++) {
      await dbConn.execute(CREATE_TABLES[i]);
      steps.push(`✅ Table \`${TABLE_NAMES[i]}\` created`);
    }
    await dbConn.end();

    // Step 5: Read existing .env, patch MySQL vars, write back
    let envContent = '';
    if (fs.existsSync(ENV_PATH)) {
      envContent = fs.readFileSync(ENV_PATH, 'utf-8');
    }

    const mysqlVars: Record<string, string> = {
      MYSQL_HOST: host,
      MYSQL_PORT: String(port),
      MYSQL_USER: user,
      MYSQL_PASSWORD: password,
      MYSQL_DATABASE: database,
      // Also update the old DATABASE_URL to point at MySQL
      DATABASE_URL: `mysql://${user}:${password}@${host}:${port}/${database}`,
    };

    for (const [key, value] of Object.entries(mysqlVars)) {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      const line = `${key}="${value}"`;
      if (regex.test(envContent)) {
        envContent = envContent.replace(regex, line);
      } else {
        envContent += `\n${line}`;
      }
    }
    fs.writeFileSync(ENV_PATH, envContent.trim() + '\n', 'utf-8');
    steps.push('✅ .env file updated with MySQL credentials');

    res.json({ success: true, steps });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message, steps });
  }
});

// ---------------------------------------------------------------------------
// Serve the Setup Wizard HTML page
// ---------------------------------------------------------------------------
app.get('/', (_req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Academia OS — MySQL Setup Wizard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"/>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg:        #0a0f1e;
      --surface:   #111827;
      --border:    #1f2d45;
      --accent:    #3b82f6;
      --accent2:   #8b5cf6;
      --green:     #22c55e;
      --red:       #ef4444;
      --text:      #f1f5f9;
      --muted:     #94a3b8;
      --input-bg:  #0f172a;
    }

    body {
      font-family: 'Inter', sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    /* Animated mesh gradient background */
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      background:
        radial-gradient(ellipse 80% 60% at 20% 10%, rgba(59,130,246,.18) 0%, transparent 60%),
        radial-gradient(ellipse 60% 50% at 80% 90%, rgba(139,92,246,.15) 0%, transparent 60%),
        radial-gradient(ellipse 50% 40% at 50% 50%, rgba(16,185,129,.08) 0%, transparent 70%);
      pointer-events: none;
      z-index: 0;
    }

    .card {
      position: relative;
      z-index: 1;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      width: 100%;
      max-width: 520px;
      padding: 40px 44px;
      box-shadow: 0 25px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.04) inset;
      animation: slideUp .5s cubic-bezier(.16,1,.3,1);
    }

    @keyframes slideUp {
      from { opacity:0; transform: translateY(32px) scale(.97); }
      to   { opacity:1; transform: translateY(0)   scale(1);    }
    }

    /* Header */
    .header { text-align: center; margin-bottom: 36px; }
    .logo {
      display: inline-flex; align-items: center; justify-content: center;
      width: 64px; height: 64px; border-radius: 16px; margin-bottom: 16px;
      background: linear-gradient(135deg, var(--accent), var(--accent2));
      font-size: 28px; box-shadow: 0 8px 32px rgba(59,130,246,.4);
    }
    h1 { font-size: 22px; font-weight: 700; margin-bottom: 6px; }
    .subtitle { font-size: 13px; color: var(--muted); line-height: 1.5; }

    /* DB badge */
    .db-badge {
      display: inline-flex; align-items: center; gap: 6px;
      background: rgba(59,130,246,.1); border: 1px solid rgba(59,130,246,.25);
      border-radius: 99px; padding: 4px 12px; font-size: 12px;
      color: var(--accent); margin-top: 10px;
    }
    .db-badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--green); animation: pulse 2s infinite; }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }

    /* Form */
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .form-grid .full { grid-column: 1/-1; }

    .field { display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 12px; font-weight: 600; color: var(--muted); letter-spacing: .5px; text-transform: uppercase; }
    input {
      background: var(--input-bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      color: var(--text);
      font-family: inherit;
      font-size: 14px;
      padding: 11px 14px;
      outline: none;
      transition: border-color .2s, box-shadow .2s;
    }
    input::placeholder { color: #334155; }
    input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(59,130,246,.15);
    }

    /* Password row */
    .pw-wrap { position: relative; }
    .pw-wrap input { width: 100%; padding-right: 44px; }
    .eye-btn {
      position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; color: var(--muted);
      font-size: 16px; line-height: 1; padding: 4px;
      transition: color .2s;
    }
    .eye-btn:hover { color: var(--text); }

    /* Divider */
    .divider { border: none; border-top: 1px solid var(--border); margin: 20px 0; }

    /* Submit */
    button.submit {
      width: 100%; padding: 13px;
      background: linear-gradient(135deg, var(--accent), var(--accent2));
      border: none; border-radius: 12px;
      color: #fff; font-family: inherit; font-size: 15px; font-weight: 700;
      cursor: pointer; letter-spacing: .3px;
      transition: opacity .2s, transform .15s, box-shadow .2s;
      box-shadow: 0 4px 20px rgba(59,130,246,.35);
      margin-top: 6px;
    }
    button.submit:hover { opacity: .92; transform: translateY(-1px); box-shadow: 0 8px 28px rgba(59,130,246,.45); }
    button.submit:active { transform: translateY(0); }
    button.submit:disabled { opacity: .5; cursor: not-allowed; transform: none; }

    /* Progress Log */
    #log-box {
      display: none;
      margin-top: 24px;
      background: #070d1a;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 18px;
      max-height: 260px;
      overflow-y: auto;
      font-family: 'Courier New', monospace;
      font-size: 12.5px;
      line-height: 1.8;
    }
    .log-line { display: flex; align-items: flex-start; gap: 8px; animation: fadeIn .3s ease; }
    @keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:none} }
    .log-line.ok   { color: var(--green); }
    .log-line.err  { color: var(--red); }
    .log-line.info { color: var(--muted); }

    /* Success / Error banners */
    .banner {
      display: none; margin-top: 20px; border-radius: 12px;
      padding: 16px 18px; font-size: 13px; line-height: 1.6;
    }
    .banner.success {
      background: rgba(34,197,94,.1); border: 1px solid rgba(34,197,94,.25); color: var(--green);
    }
    .banner.error {
      background: rgba(239,68,68,.1); border: 1px solid rgba(239,68,68,.25); color: var(--red);
    }
    .banner strong { display: block; font-size: 14px; font-weight: 700; margin-bottom: 4px; }

    /* Spinner */
    .spinner {
      display: inline-block; width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,.3); border-top-color: #fff;
      border-radius: 50%; animation: spin .7s linear infinite;
      vertical-align: middle; margin-right: 8px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Scrollbar */
    #log-box::-webkit-scrollbar { width: 4px; }
    #log-box::-webkit-scrollbar-track { background: transparent; }
    #log-box::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

    .restart-note {
      margin-top: 14px; padding: 12px 14px;
      background: rgba(139,92,246,.1); border: 1px solid rgba(139,92,246,.25);
      border-radius: 10px; font-size: 12px; color: #a78bfa; line-height: 1.5;
    }
    .restart-note strong { display: block; margin-bottom: 2px; }
  </style>
</head>
<body>
<div class="card">
  <div class="header">
    <div class="logo">🎓</div>
    <h1>Academia OS — MySQL Setup</h1>
    <p class="subtitle">Enter your MySQL credentials below.<br/>All 12 database schemas will be created automatically.</p>
    <div class="db-badge">MySQL Database Wizard</div>
  </div>

  <form id="setupForm" autocomplete="off">
    <div class="form-grid">
      <!-- Host -->
      <div class="field">
        <label>Host</label>
        <input id="host" type="text" value="localhost" placeholder="localhost" required/>
      </div>
      <!-- Port -->
      <div class="field">
        <label>Port</label>
        <input id="port" type="number" value="3306" placeholder="3306" required/>
      </div>
      <!-- User -->
      <div class="field">
        <label>Username</label>
        <input id="user" type="text" value="root" placeholder="root" required/>
      </div>
      <!-- Password -->
      <div class="field">
        <label>Password</label>
        <div class="pw-wrap">
          <input id="password" type="password" placeholder="••••••••"/>
          <button type="button" class="eye-btn" id="eyeBtn" title="Toggle visibility">👁</button>
        </div>
      </div>
      <!-- Database name — full width -->
      <div class="field full">
        <label>Database Name (will be created if missing)</label>
        <input id="database" type="text" value="academia_os" placeholder="academia_os" required/>
      </div>
    </div>

    <hr class="divider"/>

    <button type="submit" class="submit" id="submitBtn">
      🚀 &nbsp;Connect & Create All Schemas
    </button>
  </form>

  <!-- Progress log -->
  <div id="log-box"></div>

  <!-- Banners -->
  <div class="banner success" id="successBanner">
    <strong>✅ Setup Complete!</strong>
    All 12 tables have been created in <span id="dbNameSpan"></span>.<br/>
    Your <code>.env</code> file has been updated with the MySQL credentials.
  </div>
  <div class="banner error" id="errorBanner">
    <strong>❌ Setup Failed</strong>
    <span id="errorMsg"></span>
  </div>

  <div class="restart-note" id="restartNote" style="display:none">
    <strong>Next step</strong>
    Run <code>npm run dev</code> in your terminal — the app will boot with MySQL and seed all data automatically.
  </div>
</div>

<script>
  // Eye toggle
  document.getElementById('eyeBtn').onclick = () => {
    const pw = document.getElementById('password');
    pw.type = pw.type === 'password' ? 'text' : 'password';
  };

  const logBox = document.getElementById('log-box');
  function addLog(text, type = 'info') {
    logBox.style.display = 'block';
    const line = document.createElement('div');
    line.className = 'log-line ' + type;
    line.textContent = text;
    logBox.appendChild(line);
    logBox.scrollTop = logBox.scrollHeight;
  }

  document.getElementById('setupForm').onsubmit = async (e) => {
    e.preventDefault();

    const btn = document.getElementById('submitBtn');
    const successBanner = document.getElementById('successBanner');
    const errorBanner   = document.getElementById('errorBanner');
    const restartNote   = document.getElementById('restartNote');

    // Reset UI
    logBox.innerHTML = '';
    logBox.style.display = 'none';
    successBanner.style.display = 'none';
    errorBanner.style.display   = 'none';
    restartNote.style.display   = 'none';

    const payload = {
      host:     document.getElementById('host').value.trim(),
      port:     Number(document.getElementById('port').value),
      user:     document.getElementById('user').value.trim(),
      password: document.getElementById('password').value,
      database: document.getElementById('database').value.trim(),
    };

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Setting up MySQL…';
    addLog('⏳ Connecting to MySQL…', 'info');

    try {
      const res  = await fetch('/api/setup', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();

      // Show step-by-step log
      if (data.steps && data.steps.length) {
        for (const step of data.steps) {
          await new Promise(r => setTimeout(r, 180));
          addLog(step, step.startsWith('✅') ? 'ok' : 'err');
        }
      }

      if (data.success) {
        await new Promise(r => setTimeout(r, 300));
        document.getElementById('dbNameSpan').textContent = payload.database;
        successBanner.style.display = 'block';
        restartNote.style.display   = 'block';
        btn.innerHTML = '✅ Setup Complete!';
        btn.style.background = 'linear-gradient(135deg,#16a34a,#15803d)';
      } else {
        errorBanner.style.display = 'block';
        document.getElementById('errorMsg').textContent = data.error || 'Unknown error.';
        btn.disabled = false;
        btn.innerHTML = '🔄 &nbsp;Retry';
      }
    } catch (err) {
      errorBanner.style.display = 'block';
      document.getElementById('errorMsg').textContent = 'Network error: ' + err.message;
      btn.disabled = false;
      btn.innerHTML = '🔄 &nbsp;Retry';
    }
  };
</script>
</body>
</html>`);
});

// ---------------------------------------------------------------------------
// Start the wizard server and open the browser
// ---------------------------------------------------------------------------
const server = app.listen(SETUP_PORT, async () => {
  const url = `http://localhost:${SETUP_PORT}`;
  console.log('\n');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║    🎓  Academia OS — MySQL Setup Wizard           ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Opening:  ${url}                   ║`);
  console.log('║  Fill in your MySQL credentials in the browser.  ║');
  console.log('║  Press Ctrl+C to exit after setup is complete.   ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  // Auto-open in default browser
  const { exec } = await import('child_process');
  const platform = process.platform;
  const cmd = platform === 'win32'
    ? `start "" "${url}"`
    : platform === 'darwin'
    ? `open "${url}"`
    : `xdg-open "${url}"`;
  exec(cmd);
});

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${SETUP_PORT} is in use. Please close whatever is running on it and try again.`);
  } else {
    console.error('❌ Setup server error:', err);
  }
  process.exit(1);
});
