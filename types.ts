
export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export const DEPARTMENTS = [
  'AI&DS',
  'CSE',
  'IT',
  'ECE',
  'EEE',
  'MECH',
  'CIVIL'
];

export interface ParentDetails {
  fatherName: string;
  motherName: string;
  fatherContact?: string;
  motherContact?: string;
  fatherEmail?: string;
  motherEmail?: string;
  address?: string;
}

export interface AcademicRecord {
  semester: number;
  gpa: number;
  credits: number;
  backlogs: number;
  internalMarks: Record<string, number>;
  externalMarks: Record<string, number>;
}

export interface SkillrackDetails {
  medals: number;
  level: number;
  totalSolved: number;
  dcCount: number;
  dtCount: number;
  tracksSolved: number;
  tutorialsSolved: number;
  levelBreakdown: number[]; // Array of 6 counts representing level ranges
  languages: Record<string, number>; // Language name mapped to solved count
}

export interface NPTELCourse {
  id: string;
  title: string;
  status: 'Enrolled' | 'Completed';
  certificateUrl?: string;
}

export interface PTMLog {
  id: string;
  date: string;
  teacherId: string;
  studentId: string;
  suggestion: string;
  parentFeedback: string;
}

export interface LeaveDetail {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  field: string;
  oldValue: string;
  newValue: string;
  changedBy: string;
}

export interface Student {
  id: string;
  name: string;
  photoUrl: string;
  email: string;
  password?: string;
  phone?: string;
  address?: string;
  year: number; // 1, 2, 3, 4
  department: string;
  proctorId: string;
  parents: ParentDetails;
  academicRecords: AcademicRecord[];
  attendance: Record<string, number>;
  skillrack: SkillrackDetails;
  internships: string[];
  achievements: string[];
  competitions: string[];
  workshops: string[];
  coCurricular: string[];
  extraCurricular: string[];
  ptmLogs: PTMLog[];
  leaves: LeaveDetail[];
  nptel?: NPTELCourse[];
  history: HistoryEntry[];
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  password?: string;
  photoUrl?: string;
  department: string;
  assignedStudents: string[];
  history: HistoryEntry[];
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  photoUrl?: string;
}
