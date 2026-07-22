import { Student, Course, AttendanceRecord, MarkRecord, FeeRecord, TimetableSlot, Announcement, ActivityLog, DocumentRecord, AdvisoryNote, UserProfile, CertificateRecord, EventActivity } from './types';

export const DEPARTMENTS = [
  { code: 'CSE', name: 'Computer Science & Engineering', icon: 'Laptop' },
  { code: 'CSC', name: 'Cyber Security & Cryptography', icon: 'ShieldCheck' },
  { code: 'CSD', name: 'Data Science & Big Analytics', icon: 'BarChart' },
  { code: 'CAI', name: 'Artificial Intelligence & ML', icon: 'Cpu' },
  { code: 'CST', name: 'Software Technology & Systems', icon: 'Code' },
  { code: 'CSM', name: 'Machine Learning & Neural Tech', icon: 'Brain' },
  { code: 'ECE', name: 'Electronics & Communication', icon: 'Radio' },
  { code: 'EEE', name: 'Electrical & Power Systems', icon: 'Zap' },
  { code: 'CIVIL', name: 'Civil & Structural Engineering', icon: 'Building' },
  { code: 'MECHANICAL', name: 'Mechanical & Robotics Eng.', icon: 'Cog' }
];

export const initialCourses: Course[] = [
  {
    id: 'c_cse',
    code: 'CSE-101',
    name: 'Computer Science & Core Software Engineering',
    description: 'Data structures, algorithms, object-oriented design, software engineering practices.',
    credits: 4,
    instructor: 'Dr. Grace Hopper',
    department: 'CSE',
    semester: 'Fall 2026'
  },
  {
    id: 'c_csc',
    code: 'CSC-201',
    name: 'Cyber Security, Ethical Hacking & Cryptography',
    description: 'Network security, penetration testing, public key infrastructure, and malware forensics.',
    credits: 4,
    instructor: 'Prof. Kevin Mitnick',
    department: 'CSC',
    semester: 'Fall 2026'
  },
  {
    id: 'c_csd',
    code: 'CSD-301',
    name: 'Data Science, Big Data & Machine Analytics',
    description: 'Data pipelines, statistical inference, Hadoop/Spark, data visualization, and predictive modeling.',
    credits: 4,
    instructor: 'Dr. Nate Silver',
    department: 'CSD',
    semester: 'Fall 2026'
  },
  {
    id: 'c_cai',
    code: 'CAI-401',
    name: 'Artificial Intelligence, LLMs & Computer Vision',
    description: 'Deep neural networks, generative AI models, reinforcement learning, and autonomous vision.',
    credits: 4,
    instructor: 'Dr. Fei-Fei Li',
    department: 'CAI',
    semester: 'Fall 2026'
  },
  {
    id: 'c_cst',
    code: 'CST-102',
    name: 'Cloud Computing, DevOps & Software Technology',
    description: 'Kubernetes, microservices, CI/CD pipelines, cloud infrastructure, and enterprise architectures.',
    credits: 4,
    instructor: 'Prof. Satya Nadella',
    department: 'CST',
    semester: 'Fall 2026'
  },
  {
    id: 'c_csm',
    code: 'CSM-202',
    name: 'Machine Learning Systems & Pattern Recognition',
    description: 'Supervised & unsupervised learning algorithms, ensemble methods, and automated ML pipelines.',
    credits: 4,
    instructor: 'Dr. Andrew Ng',
    department: 'CSM',
    semester: 'Fall 2026'
  },
  {
    id: 'c_ece',
    code: 'ECE-301',
    name: 'Electronics, Microprocessors & Signal Processing',
    description: 'Embedded microcontrollers, VLSI circuit design, digital signal processing, and IoT hardware.',
    credits: 4,
    instructor: 'Prof. Alan Turing',
    department: 'ECE',
    semester: 'Fall 2026'
  },
  {
    id: 'c_eee',
    code: 'EEE-201',
    name: 'Electrical Power, Smart Grids & High Voltage',
    description: 'Power electronics, renewable energy integration, AC/DC transmission, and transformer design.',
    credits: 4,
    instructor: 'Prof. Nikola Tesla',
    department: 'EEE',
    semester: 'Fall 2026'
  },
  {
    id: 'c_civil',
    code: 'CIVIL-101',
    name: 'Civil Engineering, Structural CAD & Geotechnics',
    description: 'Structural mechanics, reinforced concrete design, surveying, and earthquake engineering.',
    credits: 4,
    instructor: 'Dr. Arthur Casagrande',
    department: 'CIVIL',
    semester: 'Fall 2026'
  },
  {
    id: 'c_mech',
    code: 'MECH-102',
    name: 'Mechanical Design, Thermodynamics & Industrial Robotics',
    description: 'Fluid dynamics, heat transfer, CAD 3D modeling, manufacturing processes, and robotic arms.',
    credits: 4,
    instructor: 'Prof. Richard Feynman',
    department: 'MECHANICAL',
    semester: 'Fall 2026'
  }
];

// Avatar image pools for realistic rendering
const avatarPool = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80'
];

// Seed 70 students across the 10 departments (7 students per department)
const rawStudentSeedData = [
  // MECHANICAL (7)
  { name: 'Rajesh Kumar', dept: 'MECHANICAL', cId: 'c_mech', status: 'Active', gender: 'Male', age: 21 },
  { name: 'Vikram Singh', dept: 'MECHANICAL', cId: 'c_mech', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Rahul Sharma', dept: 'MECHANICAL', cId: 'c_mech', status: 'Active', gender: 'Male', age: 20 },
  { name: 'Arjun Reddy', dept: 'MECHANICAL', cId: 'c_mech', status: 'Active', gender: 'Male', age: 21 },
  { name: 'Sneha Verma', dept: 'MECHANICAL', cId: 'c_mech', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Karthik Raja', dept: 'MECHANICAL', cId: 'c_mech', status: 'On Leave', gender: 'Male', age: 23 },
  { name: 'Priya Nair', dept: 'MECHANICAL', cId: 'c_mech', status: 'Active', gender: 'Female', age: 21 },

  // EEE (7)
  { name: 'Aditya Roy', dept: 'EEE', cId: 'c_eee', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Ananya Sen', dept: 'EEE', cId: 'c_eee', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Rohan Gupta', dept: 'EEE', cId: 'c_eee', status: 'Active', gender: 'Male', age: 21 },
  { name: 'Suresh Prabhu', dept: 'EEE', cId: 'c_eee', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Divya Joshi', dept: 'EEE', cId: 'c_eee', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Varun Teja', dept: 'EEE', cId: 'c_eee', status: 'Active', gender: 'Male', age: 21 },
  { name: 'Kavya Madhavan', dept: 'EEE', cId: 'c_eee', status: 'On Leave', gender: 'Female', age: 22 },

  // ECE (7)
  { name: 'Daniel Craig', dept: 'ECE', cId: 'c_ece', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Sameer Khan', dept: 'ECE', cId: 'c_ece', status: 'Active', gender: 'Male', age: 21 },
  { name: 'Pooja Hegde', dept: 'ECE', cId: 'c_ece', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Siddharth Malhotra', dept: 'ECE', cId: 'c_ece', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Meera Krishnan', dept: 'ECE', cId: 'c_ece', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Abhinav Bindra', dept: 'ECE', cId: 'c_ece', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Neha Kakkar', dept: 'ECE', cId: 'c_ece', status: 'Active', gender: 'Female', age: 20 },

  // CIVIL (7)
  { name: 'Ramesh Babu', dept: 'CIVIL', cId: 'c_civil', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Tanvi Saxena', dept: 'CIVIL', cId: 'c_civil', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Harish Chandra', dept: 'CIVIL', cId: 'c_civil', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Swati Deshmukh', dept: 'CIVIL', cId: 'c_civil', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Manoj Tiwari', dept: 'CIVIL', cId: 'c_civil', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Aarti Rao', dept: 'CIVIL', cId: 'c_civil', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Chetan Bhagat', dept: 'CIVIL', cId: 'c_civil', status: 'Active', gender: 'Male', age: 22 },

  // CSE (7)
  { name: 'Alice Vance', dept: 'CSE', cId: 'c_cse', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Benjamin Sisko', dept: 'CSE', cId: 'c_cse', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Aarav Patel', dept: 'CSE', cId: 'c_cse', status: 'Active', gender: 'Male', age: 21 },
  { name: 'Ishaan Sharma', dept: 'CSE', cId: 'c_cse', status: 'Active', gender: 'Male', age: 20 },
  { name: 'Riya Kapoor', dept: 'CSE', cId: 'c_cse', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Aakash Verma', dept: 'CSE', cId: 'c_cse', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Simran Gill', dept: 'CSE', cId: 'c_cse', status: 'Active', gender: 'Female', age: 20 },

  // CSC (Cyber Security) (7)
  { name: 'Kevin Mitnick', dept: 'CSC', cId: 'c_csc', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Edward Snowden', dept: 'CSC', cId: 'c_csc', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Preeti Menon', dept: 'CSC', cId: 'c_csc', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Tarun Chawla', dept: 'CSC', cId: 'c_csc', status: 'Active', gender: 'Male', age: 20 },
  { name: 'Shruti Hassan', dept: 'CSC', cId: 'c_csc', status: 'Active', gender: 'Female', age: 22 },
  { name: 'Vishal Bharadwaj', dept: 'CSC', cId: 'c_csc', status: 'Active', gender: 'Male', age: 21 },
  { name: 'Deepak Hooda', dept: 'CSC', cId: 'c_csc', status: 'Active', gender: 'Male', age: 22 },

  // CSD (Data Science) (7)
  { name: 'Nate Silver', dept: 'CSD', cId: 'c_csd', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Anushka Sharma', dept: 'CSD', cId: 'c_csd', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Pranav Mistry', dept: 'CSD', cId: 'c_csd', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Shreya Ghoshal', dept: 'CSD', cId: 'c_csd', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Rohit Sharma', dept: 'CSD', cId: 'c_csd', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Malini Roy', dept: 'CSD', cId: 'c_csd', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Nithin Kamath', dept: 'CSD', cId: 'c_csd', status: 'Active', gender: 'Male', age: 23 },

  // CAI (Artificial Intelligence) (7)
  { name: 'Chloe Zhao', dept: 'CAI', cId: 'c_cai', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Yann LeCun', dept: 'CAI', cId: 'c_cai', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Maya Lin', dept: 'CAI', cId: 'c_cai', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Sanjay Dutt', dept: 'CAI', cId: 'c_cai', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Trisha Krishnan', dept: 'CAI', cId: 'c_cai', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Gautam Adani', dept: 'CAI', cId: 'c_cai', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Bhavana Menon', dept: 'CAI', cId: 'c_cai', status: 'Active', gender: 'Female', age: 20 },

  // CST (Software Technology) (7)
  { name: 'Linus Torvalds', dept: 'CST', cId: 'c_cst', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Satya Nadella', dept: 'CST', cId: 'c_cst', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Sundar Pichai', dept: 'CST', cId: 'c_cst', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Rashmika Mandanna', dept: 'CST', cId: 'c_cst', status: 'Active', gender: 'Female', age: 20 },
  { name: 'Vivek Ramaswamy', dept: 'CST', cId: 'c_cst', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Kiran Bedi', dept: 'CST', cId: 'c_cst', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Alok Nath', dept: 'CST', cId: 'c_cst', status: 'Active', gender: 'Male', age: 22 },

  // CSM (Machine Learning) (7)
  { name: 'Andrew Ng', dept: 'CSM', cId: 'c_csm', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Demis Hassabis', dept: 'CSM', cId: 'c_csm', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Ilya Sutskever', dept: 'CSM', cId: 'c_csm', status: 'Active', gender: 'Male', age: 22 },
  { name: 'Sunita Williams', dept: 'CSM', cId: 'c_csm', status: 'Active', gender: 'Female', age: 21 },
  { name: 'Kalpana Chawla', dept: 'CSM', cId: 'c_csm', status: 'Active', gender: 'Female', age: 22 },
  { name: 'APJ Abdul Kalam', dept: 'CSM', cId: 'c_csm', status: 'Active', gender: 'Male', age: 23 },
  { name: 'Homi Bhabha', dept: 'CSM', cId: 'c_csm', status: 'Active', gender: 'Male', age: 22 }
];

export const initialStudents: Student[] = rawStudentSeedData.map((item, index) => {
  const sNum = index + 1;
  const id = `s${sNum}`;
  const cleanName = item.name.toLowerCase().replace(/\s+/g, '.');
  return {
    id,
    name: item.name,
    email: `${cleanName}@university.edu`,
    phone: `+91 987${sNum.toString().padStart(3, '0')} ${100 + sNum}`,
    age: item.age,
    gender: item.gender as any,
    department: item.dept,
    courseId: item.cId,
    enrolledDate: '2025-09-01',
    address: `${100 + sNum} University Tech Enclave, Campus Block ${item.dept}`,
    avatarUrl: avatarPool[index % avatarPool.length],
    guardianName: `Guardian of ${item.name.split(' ')[0]}`,
    guardianPhone: `+91 912${sNum.toString().padStart(3, '0')} ${200 + sNum}`,
    status: item.status as any
  };
});

// Generate Attendance Records for all 70 students across 5 recent dates
const dates = ['2026-07-21', '2026-07-20', '2026-07-19', '2026-07-18', '2026-07-17'];
const generatedAttendance: AttendanceRecord[] = [];

initialStudents.forEach((student, index) => {
  dates.forEach((date, dateIdx) => {
    // Specific students intentionally marked absent/late to simulate At-Risk zones (<75%)
    const isAtRiskStudent = index % 7 === 3 || student.id === 's4' || student.id === 's13' || student.id === 's22';
    let status: AttendanceRecord['status'] = 'Present';

    if (isAtRiskStudent) {
      if (dateIdx === 0 || dateIdx === 1 || dateIdx === 3) {
        status = 'Absent';
      } else if (dateIdx === 2) {
        status = 'Late';
      }
    } else {
      if (dateIdx === 1 && index % 5 === 0) status = 'Late';
      if (dateIdx === 3 && index % 11 === 0) status = 'Absent';
    }

    generatedAttendance.push({
      id: `att_${student.id}_${dateIdx}`,
      studentId: student.id,
      date,
      status,
      notes: status === 'Absent' ? 'Missed roll call session' : status === 'Late' ? 'Arrived 10 mins late' : 'Punctual'
    });
  });
});

export const initialAttendance = generatedAttendance;

// Generate Mark Records for all 70 students
const generatedMarks: MarkRecord[] = [];
initialStudents.forEach((student, index) => {
  const isAtRisk = index % 7 === 3 || student.id === 's4';
  const base1 = isAtRisk ? 58 : 78 + (index % 20);
  const base2 = isAtRisk ? 64 : 82 + (index % 15);

  generatedMarks.push({
    id: `m_${student.id}_1`,
    studentId: student.id,
    subjectName: `${student.department} Core Midterm Exam`,
    marksObtained: Math.min(100, base1),
    maxMarks: 100,
    examDate: '2026-06-15',
    semester: 'Fall 2026'
  });

  generatedMarks.push({
    id: `m_${student.id}_2`,
    studentId: student.id,
    subjectName: `${student.department} Practical Lab Evaluation`,
    marksObtained: Math.min(100, base2),
    maxMarks: 100,
    examDate: '2026-06-20',
    semester: 'Fall 2026'
  });
});

export const initialMarks = generatedMarks;

export const initialDocuments: DocumentRecord[] = [
  { id: 'd1', studentId: 's1', name: 'High_School_Transcript_Alice.pdf', type: 'PDF Document', size: '1.4 MB', uploadDate: '2025-09-01' },
  { id: 'd2', studentId: 's1', name: 'National_Identity_Card.jpg', type: 'Image', size: '520 KB', uploadDate: '2025-09-02' },
  { id: 'd3', studentId: 's4', name: 'Enrollment_Verification_Daniel.pdf', type: 'PDF Document', size: '890 KB', uploadDate: '2025-09-02' }
];

// Generate Fees for all 70 students
export const initialFees: FeeRecord[] = initialStudents.map((s, index) => {
  const isOverdue = index % 7 === 3 || s.id === 's4';
  const isPending = index % 3 === 0;

  return {
    id: `f_${s.id}`,
    studentId: s.id,
    amount: 4500,
    dueDate: '2026-08-15',
    paidDate: !isOverdue && !isPending ? '2026-07-10' : undefined,
    status: isOverdue ? 'Overdue' : isPending ? 'Pending' : 'Paid',
    description: `${s.department} Fall Semester Tuition Fee`
  };
});

export const initialTimetable: TimetableSlot[] = [
  { id: 't1', courseId: 'c_cse', day: 'Monday', startTime: '09:00', endTime: '10:30', room: 'CSE Lab 101', subject: 'Data Structures & Algorithms', instructor: 'Dr. Grace Hopper' },
  { id: 't2', courseId: 'c_csc', day: 'Tuesday', startTime: '11:00', endTime: '12:30', room: 'Cyber Security Lab', subject: 'Network Security & Hacking', instructor: 'Prof. Kevin Mitnick' },
  { id: 't3', courseId: 'c_csd', day: 'Wednesday', startTime: '09:00', endTime: '10:30', room: 'Data Center 3', subject: 'Big Data & Hadoop Pipelines', instructor: 'Dr. Nate Silver' },
  { id: 't4', courseId: 'c_cai', day: 'Thursday', startTime: '14:00', endTime: '15:30', room: 'AI Innovation Hub', subject: 'Deep Neural Networks & LLMs', instructor: 'Dr. Fei-Fei Li' },
  { id: 't5', courseId: 'c_ece', day: 'Friday', startTime: '10:00', endTime: '11:30', room: 'Microelectronics Lab', subject: 'Microprocessors & Embedded IoT', instructor: 'Prof. Alan Turing' },
  { id: 't6', courseId: 'c_mech', day: 'Monday', startTime: '13:00', endTime: '14:30', room: 'Robotics Workshop', subject: 'CAD 3D & Robotic Kinematics', instructor: 'Prof. Richard Feynman' }
];

export const initialAnnouncements: Announcement[] = [
  {
    id: 'a1',
    title: 'Fall 2026 Mid-Semester Exam Schedule for All 10 Departments',
    content: 'Mid-semester exams for Mechanical, EEE, ECE, Civil, CSE, CSC, CSD, CAI, CST, and CSM commence August 10th.',
    date: '2026-07-21',
    author: 'Dean of Academic Affairs',
    category: 'Exam',
    pinned: true
  },
  {
    id: 'a2',
    title: 'Inter-Departmental Tech Expo & AI Robotics Challenge',
    content: 'Registration open for CSE, ECE, EEE, Mechanical & AI students. Cash prizes & research sponsorships!',
    date: '2026-07-19',
    author: 'Campus Innovation Cell',
    category: 'Event',
    pinned: true
  },
  {
    id: 'a3',
    title: 'Mandatory Attendance Warning for At-Risk Students (<75%)',
    content: 'Students with attendance below 75% in any subject must complete early intervention notes issued by department heads.',
    date: '2026-07-18',
    author: 'Academic Registrar',
    category: 'Urgent'
  }
];

export const initialActivities: ActivityLog[] = [
  { id: 'act1', description: 'Database populated with 70 students across 10 academic departments', timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), category: 'student', user: 'Admin' },
  { id: 'act2', description: 'Real-time attendance & marks synchronized via Express backend API', timestamp: new Date(Date.now() - 3600000 * 1).toISOString(), category: 'attendance', user: 'System' }
];

export const initialAdvisories: AdvisoryNote[] = [
  {
    id: 'adv1',
    studentId: 's4',
    studentName: 'Daniel Craig',
    authorName: 'Prof. Alan Turing',
    authorRole: 'ECE Department Coordinator',
    riskCategory: 'Attendance Risk',
    urgency: 'High',
    title: 'Attendance Deficit Warning in ECE-301 (60%)',
    adviceText: 'Your attendance in Electronics & Signal Processing is currently at 60%. Attendance below 75% disqualifies you from taking the final semester exam.',
    actionPlan: [
      'Attend mandatory Friday remedial lab in Microelectronics Lab',
      'Submit catch-up assignment on Digital Filters',
      'Meet with Prof. Turing on Thursday'
    ],
    createdAt: '2026-07-20',
    status: 'Active'
  },
  {
    id: 'adv2',
    studentId: 's18',
    studentName: 'Swati Deshmukh',
    authorName: 'Dr. Arthur Casagrande',
    authorRole: 'Civil Dept Head',
    riskCategory: 'Academic Score Risk',
    urgency: 'Medium',
    title: 'Structural Mechanics Score Remediation (58%)',
    adviceText: 'Your midterm score in Concrete Design requires additional focus. Please attend peer tutoring sessions.',
    actionPlan: [
      'Complete CAD practice sheet #3',
      'Join Tuesday Civil study group'
    ],
    createdAt: '2026-07-19',
    status: 'Active'
  }
];

export const demoUsers: UserProfile[] = [
  // Super Admin / Dean
  {
    id: 'u_admin_1',
    name: 'Dr. Richard Nixon',
    email: 'richard.nixon@university.edu',
    role: 'Admin',
    department: 'Academic Affairs',
    title: 'Chief Academic Officer & University Dean (Full Access)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  },

  // 10 Department Faculty Presets (Department Restricted)
  {
    id: 'u_staff_cse',
    name: 'Dr. Grace Hopper',
    email: 'grace.hopper@university.edu',
    role: 'Faculty',
    department: 'CSE',
    title: 'HOD & Professor • Computer Science (CSE Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_csc',
    name: 'Prof. Kevin Mitnick',
    email: 'kevin.mitnick@university.edu',
    role: 'Faculty',
    department: 'CSC',
    title: 'HOD • Cyber Security & Cryptography (CSC Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_csd',
    name: 'Dr. Nate Silver',
    email: 'nate.silver@university.edu',
    role: 'Faculty',
    department: 'CSD',
    title: 'HOD • Data Science & Big Analytics (CSD Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_cai',
    name: 'Dr. Fei-Fei Li',
    email: 'feifei.li@university.edu',
    role: 'Faculty',
    department: 'CAI',
    title: 'HOD • AI & Machine Learning (CAI Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_cst',
    name: 'Prof. Satya Nadella',
    email: 'satya.nadella@university.edu',
    role: 'Faculty',
    department: 'CST',
    title: 'HOD • Software Technology & Cloud (CST Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_csm',
    name: 'Dr. Geoffrey Hinton',
    email: 'geoffrey.hinton@university.edu',
    role: 'Faculty',
    department: 'CSM',
    title: 'HOD • Neural Tech & Machine Learning (CSM Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_ece',
    name: 'Prof. Alan Turing',
    email: 'alan.turing@university.edu',
    role: 'Faculty',
    department: 'ECE',
    title: 'HOD • Electronics & Comm. (ECE Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_eee',
    name: 'Dr. Nikola Tesla',
    email: 'nikola.tesla@university.edu',
    role: 'Faculty',
    department: 'EEE',
    title: 'HOD • Electrical & Power Systems (EEE Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_civil',
    name: 'Dr. Arthur Casagrande',
    email: 'arthur.casagrande@university.edu',
    role: 'Faculty',
    department: 'CIVIL',
    title: 'HOD • Civil & Structural Engineering (CIVIL Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_staff_mech',
    name: 'Prof. Richard Feynman',
    email: 'richard.feynman@university.edu',
    role: 'Faculty',
    department: 'MECHANICAL',
    title: 'HOD • Mechanical & Robotics Eng. (MECHANICAL Dept)',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'
  },

  // Student Presets across Departments
  {
    id: 'u_student_1',
    name: 'Alice Vance',
    email: 'alice.vance@university.edu',
    role: 'Student',
    studentId: 's29',
    department: 'CSE',
    title: '3rd Year CSE Student (Honor Roll)',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_student_2',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@university.edu',
    role: 'Student',
    studentId: 's1',
    department: 'MECHANICAL',
    title: '3rd Year Mechanical Student (Robot Design Winner)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'u_student_4',
    name: 'Daniel Craig',
    email: 'daniel.craig@university.edu',
    role: 'Student',
    studentId: 's4',
    department: 'ECE',
    title: '2nd Year ECE Student (Circuits Lead)',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
  }
];

export const initialCertificates: CertificateRecord[] = [
  {
    id: 'cert_1',
    studentId: 's29',
    studentName: 'Alice Vance',
    department: 'CSE',
    certificateType: 'Academic Excellence',
    issueDate: '2026-07-21',
    citation: 'In recognition of outstanding academic performance, achieving top percentile marks in Computer Science & Core Engineering for the Fall 2026 semester.',
    issuedBy: 'Dr. Grace Hopper',
    signerTitle: 'Head of Computer Science',
    certificateCode: 'CERT-2026-CSE-001'
  },
  {
    id: 'cert_2',
    studentId: 's1',
    studentName: 'Rajesh Kumar',
    department: 'MECHANICAL',
    certificateType: 'Research & Innovation',
    issueDate: '2026-07-20',
    citation: 'For exemplary innovation and project design in 3D CAD modeling and Industrial Robotics Systems.',
    issuedBy: 'Prof. Richard Feynman',
    signerTitle: 'Head of Mechanical Engineering',
    certificateCode: 'CERT-2026-MECH-002'
  }
];

export const initialEventActivities: EventActivity[] = [
  {
    id: 'evt_1',
    studentId: 's29',
    studentName: 'Alice Vance',
    department: 'CSE',
    category: 'Technical Hackathon',
    eventName: 'National AI & Fullstack Innovation Hackathon 2026',
    organizer: 'TechCorp University League',
    eventDate: '2026-07-15',
    positionSecured: '1st Place (Gold)',
    achievementDescription: 'Developed an automated AI agent for university schedule optimization in under 24 hours.',
    certificateIssued: true,
    certificateId: 'cert_1'
  },
  {
    id: 'evt_2',
    studentId: 's1',
    studentName: 'Rajesh Kumar',
    department: 'MECHANICAL',
    category: 'Co-Curricular',
    eventName: 'Inter-University Robotics & Autonomous Rover Challenge',
    organizer: 'National Engineering Council',
    eventDate: '2026-07-10',
    positionSecured: '1st Place (Gold)',
    achievementDescription: 'Designed an obstacle-avoiding robotic arm with custom gearboxes and micro-controller integration.',
    certificateIssued: true,
    certificateId: 'cert_2'
  },
  {
    id: 'evt_3',
    studentId: 's4',
    studentName: 'Daniel Craig',
    department: 'ECE',
    category: 'Paper Presentation',
    eventName: 'IEEE Embedded Systems & VLSI Symposium',
    organizer: 'IEEE Student Chapter',
    eventDate: '2026-07-02',
    positionSecured: '2nd Place (Silver)',
    achievementDescription: 'Presented research paper on ultra-low power signal processing for IoT sensors.',
    certificateIssued: false
  },
  {
    id: 'evt_4',
    studentId: 's2',
    studentName: 'Priya Sharma',
    department: 'CSC',
    category: 'Technical Hackathon',
    eventName: 'Global Cyber CTF Warfare League',
    organizer: 'CyberSec Global',
    eventDate: '2026-06-28',
    positionSecured: '1st Place (Gold)',
    achievementDescription: 'Solved 14 cryptography and reverse engineering challenges to secure 1st rank globally.',
    certificateIssued: false
  },
  {
    id: 'evt_5',
    studentId: 's10',
    studentName: 'Meera Nair',
    department: 'CAI',
    category: 'Co-Curricular',
    eventName: 'State AI Model Competition 2026',
    organizer: 'AI Research Forum',
    eventDate: '2026-06-20',
    positionSecured: '3rd Place (Bronze)',
    achievementDescription: 'Trained a real-time computer vision model for plant disease diagnosis.',
    certificateIssued: false
  },
  {
    id: 'evt_6',
    studentId: 's1',
    studentName: 'Rajesh Kumar',
    department: 'MECHANICAL',
    category: 'Sports',
    eventName: 'Inter-College Athletics 100m Sprint',
    organizer: 'University Sports Committee',
    eventDate: '2026-05-18',
    positionSecured: '1st Place (Gold)',
    achievementDescription: 'Broke university record with a 10.42s finish in men\'s track athletics.',
    certificateIssued: false
  }
];

