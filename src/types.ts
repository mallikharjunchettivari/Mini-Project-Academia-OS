export type UserRole = 'Admin' | 'Faculty' | 'Student';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  studentId?: string; // Links to Student.id if role === 'Student'
  department?: string;
  title?: string;
  avatarUrl: string;
}

export interface AdvisoryNote {
  id: string;
  studentId: string;
  studentName: string;
  authorName: string;
  authorRole: string;
  riskCategory: 'Attendance Risk' | 'Academic Score Risk' | 'Skill Gap' | 'General Guidance';
  urgency: 'High' | 'Medium' | 'Low';
  title: string;
  adviceText: string;
  actionPlan: string[];
  createdAt: string;
  status: 'Active' | 'Acknowledged' | 'Resolved';
  studentResponse?: string;
  studentResponseDate?: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  department: string;
  courseId: string;
  enrolledDate: string;
  address: string;
  avatarUrl: string;
  guardianName?: string;
  guardianPhone?: string;
  status: 'Active' | 'On Leave' | 'Graduated' | 'Suspended';
}

export interface Course {
  id: string;
  code: string;
  name: string;
  description: string;
  credits: number;
  instructor: string;
  department: string;
  semester: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  notes?: string;
}

export interface MarkRecord {
  id: string;
  studentId: string;
  subjectName: string;
  marksObtained: number;
  maxMarks: number;
  examDate: string;
  semester: string;
}

export interface DocumentRecord {
  id: string;
  studentId: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  description: string;
}

export interface TimetableSlot {
  id: string;
  courseId: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  startTime: string; // e.g. "09:00"
  endTime: string;   // e.g. "10:30"
  room: string;
  subject: string;
  instructor: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  category: 'Academic' | 'Exam' | 'Event' | 'Urgent';
  pinned?: boolean;
}

export interface ActivityLog {
  id: string;
  description: string;
  timestamp: string;
  category: 'student' | 'course' | 'attendance' | 'marks' | 'fee' | 'announcement' | 'ai';
  user: string;
}

export interface AIStudentAnalysis {
  overallSummary: string;
  academicPerformance: string;
  attendanceInsight: string;
  keyStrengths: string[];
  areasForImprovement: string[];
  recommendedActionPlan: string[];
  predictedGradeRange: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface CertificateRecord {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  certificateType: 'Academic Excellence' | 'Department Rank #1' | "Dean's Merit List" | 'Research & Innovation' | 'Leadership Honor' | 'Co-Curricular Winner' | 'Sports & Athletics Merit' | 'Hackathon Excellence';
  issueDate: string;
  citation: string;
  issuedBy: string;
  signerTitle: string;
  certificateCode: string;
  eventId?: string;
}

export interface EventActivity {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  category: 'Co-Curricular' | 'Extra-Curricular' | 'Sports' | 'Cultural' | 'Technical Hackathon' | 'Paper Presentation' | 'Social Service';
  eventName: string;
  organizer: string;
  eventDate: string;
  positionSecured: '1st Place (Gold)' | '2nd Place (Silver)' | '3rd Place (Bronze)' | 'Special Merit Mention' | 'Active Participant';
  achievementDescription: string;
  certificateIssued: boolean;
  certificateId?: string;
}

