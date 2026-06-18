export interface User {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'admin';
  phone?: string;
  dob?: string;
  bloodGroup?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  departmentId: string;
  email: string;
  phone: string;
  availability: string[]; // e.g. ['Monday', 'Wednesday', 'Friday']
  hours: string; // e.g. '09:00 AM - 05:00 PM'
  image: string;
  bio: string;
  rating: number;
  status: 'active' | 'inactive';
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  departmentName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  reason: string;
  status: 'pending' | 'approved' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface MedicalReport {
  id: string;
  patientId: string;
  reportName: string;
  description: string;
  fileName: string;
  fileSize: string;
  fileData?: string; // Optional Base64 data or contents
  uploadDate: string;
  doctorNotes?: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  iconName: string;
  image: string;
}
