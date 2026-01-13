
export interface DocumentAttachment {
  name: string;
  type: string;
  url: string; // Blob URL or base64
  dateAdded: string;
}

export interface SubItem {
  id: string;
  name: string; // e.g., "Chamber of Commerce", "Employee Contract"
  startDate: string;
  endDate: string;
  document?: DocumentAttachment;
  status: 'active' | 'warning' | 'expired';
}

export interface Service {
  id: string;
  name: string; // e.g., "Commercial Registration", "Qiwa", "Absher"
  category: string; // e.g., "Government", "HR", "Municipal"
  startDate?: string;
  endDate?: string;
  dueDate?: string;
  document?: DocumentAttachment;
  items: SubItem[];
  logo?: string; // URL/Blob for the platform logo
}

export interface EmployeeDocument {
  id: string;
  name: string; // e.g. "Iqama", "Passport", "Contract"
  type: 'iqama' | 'passport' | 'contract' | 'medical' | 'license' | 'other';
  number?: string; // Document Number
  startDate?: string;
  endDate: string;
  document?: DocumentAttachment;
}

export interface Employee {
  id: string;
  name: string;
  jobTitle: string;
  nationality: string;
  salaryAmount?: number;
  photo?: string;
  documents: EmployeeDocument[];
}

export interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'declined';
  createdBy: 'admin' | 'user';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  companyId?: string;
  // New Fields
  fullName?: string;
  idNumber?: string;
  contactNumber?: string;
  birthDate?: string;
  socialStatus?: string;
  nationalAddress?: string;
  email?: string;
}

export interface Violation {
  id: string;
  authority: string;
  violationNumber: string;
  violationClause: string;
  amount: number;
  date: string;
  objectionStartDate: string;
  objectionEndDate: string;
  notes: string;
  attachment?: DocumentAttachment;
}

export interface Individual {
  id: string;
  fullName: string;
  idNumber: string;
  contactNumber: string;
  birthDate: string;
  socialStatus: string;
  nationalAddress: string;
  email: string;
  notes?: string;
}

export interface Company {
  id: string;
  name: string;
  ownerName: string;
  mobileNumber: string;
  activity?: string; // Business sector/activity (Deprecated)
  activities?: string[]; // Multiple business sectors/activities
  email?: string; // Added email for password recovery
  username: string; // For their specific login
  password: string; // For their specific login
  services: Service[];
  employees: Employee[];
  appointments: Appointment[];
  violations?: Violation[]; // Added violations list
  invoices?: Invoice[];
}

export interface GovernmentPlatform {
  id: string;
  name: string;
  url: string;
  description?: string;
}

export interface AiExtractionResult {
  title?: string;
  startDate?: string;
  endDate?: string;
}

export type UserRole = 'admin' | 'user';
export type Language = 'ar' | 'en' | 'ur';

export interface UserSession {
  role: UserRole;
  companyId?: string; // If role is user
  name: string;
}
export interface Invoice {
  id: string;
  invoiceNumber: string;
  amount: number;
  penaltyAmount: number;
  issueDate: string;
  dueDate: string;
  status: 'paid' | 'unpaid' | 'overdue';
}
