import { User, Doctor, Appointment, MedicalReport } from '../types';

const TOKEN_KEY = 'greencare_session_token';
const USER_KEY = 'greencare_user_info';

export function setSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getSessionToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getSessionUser(): User | null {
  const data = localStorage.getItem(USER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data) as User;
  } catch {
    return null;
  }
}

const API_BASE_URL = ((import.meta as any).env.VITE_API_URL || '').replace(/\/$/, '');

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getSessionToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const requestUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  const response = await fetch(requestUrl, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errMsg = 'Something went wrong.';
    try {
      const errorData = await response.json();
      errMsg = errorData.message || errMsg;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth REST
  async login(payload: { email: string; password: string }) {
    const data = await request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    setSession(data.token, data.user);
    return data.user;
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    dob: string;
    bloodGroup: string;
    role: 'patient' | 'admin';
  }) {
    const data = await request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    setSession(data.token, data.user);
    return data.user;
  },

  async me() {
    try {
      const user = await request<User>('/api/auth/me');
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return user;
    } catch (err) {
      clearSession();
      throw err;
    }
  },

  // Doctors
  async getDoctors() {
    return request<Doctor[]>('/api/doctors');
  },

  async addDoctor(doc: Omit<Doctor, 'id' | 'rating' | 'status'>) {
    return request<Doctor>('/api/doctors', {
      method: 'POST',
      body: JSON.stringify(doc)
    });
  },

  async updateDoctor(id: string, doc: Partial<Doctor>) {
    return request<Doctor>(`/api/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(doc)
    });
  },

  async deleteDoctor(id: string) {
    return request<{ message: string }>(`/api/doctors/${id}`, {
      method: 'DELETE'
    });
  },

  // Appointments
  async getAppointments() {
    return request<Appointment[]>('/api/appointments');
  },

  async bookAppointment(payload: {
    doctorId: string;
    doctorName: string;
    departmentName: string;
    date: string;
    time: string;
    reason: string;
  }) {
    return request<Appointment>('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async updateAppointmentStatus(id: string, status: string) {
    return request<Appointment>(`/api/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  },

  // Medical Reports
  async getReports() {
    return request<MedicalReport[]>('/api/reports');
  },

  async uploadReport(payload: {
    reportName: string;
    description: string;
    fileName: string;
    fileSize: string;
    fileData?: string;
  }) {
    return request<MedicalReport>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async updateReportNotes(id: string, Notes: string) {
    return request<MedicalReport>(`/api/reports/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ doctorNotes: Notes })
    });
  },

  // Administration Stats
  async getAdminStats() {
    return request<{
      summary: {
        totalAppointments: number;
        pendingAppointments: number;
        approvedAppointments: number;
        completedAppointments: number;
        cancelledAppointments: number;
        totalPatients: number;
        totalDoctors: number;
      };
      doctorStats: {
        doctorName: string;
        specialty: string;
        bookingsCount: number;
        completedCount: number;
      }[];
      departmentDistribution: { [key: string]: number };
      patients: {
        id: string;
        name: string;
        email: string;
        phone?: string;
        dob?: string;
        bloodGroup?: string;
      }[];
    }>('/api/admin/stats');
  },

  async promoteUser(userId: string) {
    return request<{ message: string; user: User }>('/api/admin/promote', {
      method: 'POST',
      body: JSON.stringify({ userId })
    });
  },

  async createAdmin(payload: { name: string; email: string; password: string }) {
    return request<{ message: string; user: any }>('/api/admin/create-admin', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }
};
