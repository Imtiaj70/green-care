import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

// Ensure the data directory exists
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'db.json');

// Interface structures for server storage
interface DbSchema {
  users: any[];
  doctors: any[];
  appointments: any[];
  reports: any[];
  sessions: { [token: string]: { userId: string; role: string; expiresAt: number } };
}

// Seed values
const INITIAL_DOCTORS = [
  {
    id: 'doc-1',
    name: 'Dr. Evelyn Sinclair',
    specialty: 'Senior Cardiologist',
    departmentId: 'cardiology',
    email: 'evelyn.sinclair@greencare.org',
    phone: '+1 (555) 381-9201',
    availability: ['Monday', 'Tuesday', 'Thursday'],
    hours: '09:00 AM - 03:00 PM',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'With over 14 years of clinical experience, Dr. Sinclair specializes in interventional cardiology, heart failure management, and preventive cardiovascular care.',
    rating: 4.9,
    status: 'active'
  },
  {
    id: 'doc-2',
    name: 'Dr. Marcus Vance',
    specialty: 'Pediatric Specialist',
    departmentId: 'pediatrics',
    email: 'marcus.vance@greencare.org',
    phone: '+1 (555) 720-3391',
    availability: ['Monday', 'Wednesday', 'Friday'],
    hours: '10:00 AM - 04:00 PM',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Dr. Vance focuses on child wellness, asthma therapies, developmental psychology, and nurturing pediatric vaccination schedules.',
    rating: 4.8,
    status: 'active'
  },
  {
    id: 'doc-3',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Orthopedic Surgeon',
    departmentId: 'orthopedics',
    email: 'sarah.jenkins@greencare.org',
    phone: '+1 (555) 441-2092',
    availability: ['Wednesday', 'Thursday', 'Friday'],
    hours: '08:30 AM - 04:30 PM',
    image: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Specializing in sports arthroscopy, complex fractures, joint replacements, and restorative hand surgeries.',
    rating: 4.7,
    status: 'active'
  },
  {
    id: 'doc-4',
    name: 'Dr. Alistair Sterling',
    specialty: 'Consultant Neurologist',
    departmentId: 'neurology',
    email: 'alistair.sterling@greencare.org',
    phone: '+1 (555) 912-3211',
    availability: ['Tuesday', 'Wednesday'],
    hours: '01:00 PM - 06:00 PM',
    image: 'https://images.unsplash.com/photo-1622902047395-309e32678469?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Extensively trained in electroencephalography (EEG) mapping, memory disorders, migraine therapy, and neurodegenerative conditions.',
    rating: 4.9,
    status: 'active'
  },
  {
    id: 'doc-5',
    name: 'Dr. Clara Thorne',
    specialty: 'Clinical Dermatologist',
    departmentId: 'dermatology',
    email: 'clara.thorne@greencare.org',
    phone: '+1 (555) 811-3094',
    availability: ['Monday', 'Thursday', 'Friday'],
    hours: '09:00 AM - 01:00 PM',
    image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Dr. Thorne represents our lead skin-cancer screener, utilizing advanced dermoscopy alongside cosmetic restorative treatments.',
    rating: 4.6,
    status: 'active'
  }
];

// Helper to load/save mock database state
function loadDb(): DbSchema {
  if (!fs.existsSync(DB_PATH)) {
    const defaultData: DbSchema = {
      users: [
        {
          id: 'u-admin',
          name: 'Admin Director',
          email: 'admin@greencare.org',
          password: 'admin', // standard literal string password for simple sandbox environments
          role: 'admin',
          phone: '+1 (555) 999-0000'
        },
        {
          id: 'u-patient-jane',
          name: 'Jane Doe',
          email: 'patient@greencare.org',
          password: 'password',
          role: 'patient',
          phone: '+1 (555) 124-5821',
          dob: '1992-06-21',
          bloodGroup: 'O+'
        }
      ],
      doctors: INITIAL_DOCTORS,
      appointments: [
        {
          id: 'apt-1',
          patientId: 'u-patient-jane',
          patientName: 'Jane Doe',
          patientEmail: 'patient@greencare.org',
          patientPhone: '+1 (555) 124-5821',
          doctorId: 'doc-1',
          doctorName: 'Dr. Evelyn Sinclair',
          departmentName: 'Cardiology',
          date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
          time: '10:30 AM',
          reason: 'Follow-up cardiovascular check from previous ECG chart.',
          status: 'approved',
          createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 'apt-2',
          patientId: 'u-patient-jane',
          patientName: 'Jane Doe',
          patientEmail: 'patient@greencare.org',
          patientPhone: '+1 (555) 124-5821',
          doctorId: 'doc-2',
          doctorName: 'Dr. Marcus Vance',
          departmentName: 'Pediatrics',
          date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], // 5 days from now
          time: '02:15 PM',
          reason: 'Routine developmental pediatrics screening and immunization inquiry.',
          status: 'pending',
          createdAt: new Date(Date.now() - 43200000).toISOString()
        }
      ],
      reports: [
        {
          id: 'rep-1',
          patientId: 'u-patient-jane',
          reportName: 'Complete Lipid Panel',
          description: 'Standard lipid profiles comprising HDL, LDL, and total triglyceride indexes.',
          fileName: 'lipid_panel_q2.pdf',
          fileSize: '142 KB',
          uploadDate: '2026-05-15',
          doctorNotes: 'Cholesterol parameters are in pristine ranges. Maintain physical routines and balanced dieting.'
        }
      ],
      sessions: {}
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function saveDb(data: DbSchema) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Medium parsing payload size to accommodate Base64 file reports
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Middleware to authenticate sessions
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Authorization token not provided.' });
    }

    const db = loadDb();
    const session = db.sessions[token];

    if (!session) {
      return res.status(403).json({ message: 'Invalid or expired session token.' });
    }

    if (Date.now() > session.expiresAt) {
      // Clean up expired session
      delete db.sessions[token];
      saveDb(db);
      return res.status(403).json({ message: 'Session token has expired.' });
    }

    const user = db.users.find(u => u.id === session.userId);
    if (!user) {
      return res.status(404).json({ message: 'Authorized user not found.' });
    }

    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    next();
  };

  // Auth Endpoints: Register
  app.post('/api/auth/register', (req: any, res: any) => {
    const { name, email, password, phone, dob, bloodGroup, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required fields.' });
    }

    const db = loadDb();
    const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email address already exists.' });
    }

    const newUser = {
      id: 'u-' + Math.random().toString(36).substr(2, 9),
      name,
      email: email.toLowerCase(),
      password, // clear string for visual coding sandbox
      role: 'patient', // production: every online registration automatically receives patient role
      phone: phone || '',
      dob: dob || '',
      bloodGroup: bloodGroup || ''
    };

    db.users.push(newUser);
    saveDb(db);

    // Generate Session Token
    const token = 'session-' + Math.random().toString(36).substr(2, 16) + Math.random().toString(36).substr(2, 16);
    db.sessions[token] = {
      userId: newUser.id,
      role: newUser.role,
      expiresAt: Date.now() + 86400 * 1000 * 7 // expires in 7 days
    };
    saveDb(db);

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({
      token,
      user: userWithoutPassword
    });
  });

  // Auth Endpoints: Login
  app.post('/api/auth/login', (req: any, res: any) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required fields.' });
    }

    const db = loadDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email address or password credentials.' });
    }

    // Generate Session Token
    const token = 'session-' + Math.random().toString(36).substr(2, 16) + Math.random().toString(36).substr(2, 16);
    db.sessions[token] = {
      userId: user.id,
      role: user.role,
      expiresAt: Date.now() + 86400 * 1000 * 7
    };
    saveDb(db);

    const { password: _, ...userWithoutPassword } = user;
    res.json({
      token,
      user: userWithoutPassword
    });
  });

  // Auth Endpoints: Get Current User (Self info)
  app.get('/api/auth/me', authenticateToken, (req: any, res: any) => {
    const db = loadDb();
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  // Doctor Catalog APIs: Get Doctors List
  app.get('/api/doctors', (req: any, res: any) => {
    const db = loadDb();
    res.json(db.doctors);
  });

  // Admin Doctor Modification API: Create/Update/Delete Doctor
  app.post('/api/doctors', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Administration access required.' });
    }

    const { name, specialty, departmentId, email, phone, availability, hours, bio, image } = req.body;

    if (!name || !specialty || !departmentId || !email) {
      return res.status(400).json({ message: 'Name, specialty, department, and email are required.' });
    }

    const db = loadDb();
    const newDoc = {
      id: 'doc-' + Math.random().toString(36).substr(2, 9),
      name,
      specialty,
      departmentId,
      email,
      phone: phone || '',
      availability: availability || ['Monday', 'Wednesday', 'Friday'],
      hours: hours || '09:00 AM - 05:00 PM',
      bio: bio || '',
      image: image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&h=400&q=80',
      rating: 5.0,
      status: 'active'
    };

    db.doctors.push(newDoc);
    saveDb(db);
    res.status(201).json(newDoc);
  });

  app.put('/api/doctors/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Administration access required.' });
    }

    const { id } = req.params;
    const db = loadDb();
    const doctorIndex = db.doctors.findIndex(d => d.id === id);

    if (doctorIndex === -1) {
      return res.status(404).json({ message: 'Doctor record not found.' });
    }

    db.doctors[doctorIndex] = {
      ...db.doctors[doctorIndex],
      ...req.body
    };

    saveDb(db);
    res.json(db.doctors[doctorIndex]);
  });

  app.delete('/api/doctors/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Administration access required.' });
    }

    const { id } = req.params;
    const db = loadDb();
    const filteredDocs = db.doctors.filter(d => d.id !== id);

    if (filteredDocs.length === db.doctors.length) {
      return res.status(404).json({ message: 'Doctor record not found.' });
    }

    db.doctors = filteredDocs;
    saveDb(db);
    res.json({ message: 'Doctor record removed successfully.' });
  });

  // Appointment APIs: Read Appointments
  app.get('/api/appointments', authenticateToken, (req: any, res: any) => {
    const db = loadDb();
    if (req.user.role === 'admin') {
      // Admins see all bookings
      res.json(db.appointments);
    } else {
      // Patients see only their own
      const mine = db.appointments.filter(a => a.patientId === req.user.id);
      res.json(mine);
    }
  });

  // Appointment APIs: Book Appointment
  app.post('/api/appointments', authenticateToken, (req: any, res: any) => {
    const { doctorId, doctorName, departmentName, date, time, reason } = req.body;

    if (!doctorId || !doctorName || !date || !time) {
      return res.status(400).json({ message: 'Doctor name, booking date, and selection timeslots are required.' });
    }

    const db = loadDb();
    const patientUser = db.users.find(u => u.id === req.user.id);

    const newAppointment = {
      id: 'apt-' + Math.random().toString(36).substr(2, 9),
      patientId: req.user.id,
      patientName: req.user.name,
      patientEmail: req.user.email,
      patientPhone: patientUser?.phone || '',
      doctorId,
      doctorName,
      departmentName: departmentName || 'General Practice',
      date,
      time,
      reason: reason || 'Routine Clinical Consulting Visit',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    db.appointments.push(newAppointment);
    saveDb(db);
    res.status(201).json(newAppointment);
  });

  // Appointment APIs: Modify Appointment (Status Approval/Complete/Cancel)
  app.put('/api/appointments/:id', authenticateToken, (req: any, res: any) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'State status parameter is required.' });
    }

    const db = loadDb();
    const aptIndex = db.appointments.findIndex(a => a.id === id);

    if (aptIndex === -1) {
      return res.status(404).json({ message: 'Appointment record not found.' });
    }

    const originalApt = db.appointments[aptIndex];

    // Check permissions: Admins can update anything. Patients can only cancel their own.
    if (req.user.role !== 'admin' && originalApt.patientId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: Unauthorized access to this appointment schedule.' });
    }

    if (req.user.role !== 'admin') {
      if (status !== 'cancelled') {
        return res.status(403).json({ message: 'Patients can only cancel scheduling.' });
      }
    }

    db.appointments[aptIndex].status = status;
    saveDb(db);
    res.json(db.appointments[aptIndex]);
  });

  // Medical Reports APIs: Read
  app.get('/api/reports', authenticateToken, (req: any, res: any) => {
    const db = loadDb();
    if (req.user.role === 'admin') {
      res.json(db.reports);
    } else {
      const mine = db.reports.filter(r => r.patientId === req.user.id);
      res.json(mine);
    }
  });

  // Medical Reports APIs: Upload Report
  app.post('/api/reports', authenticateToken, (req: any, res: any) => {
    const { reportName, description, fileName, fileSize, fileData } = req.body;

    if (!reportName || !fileName) {
      return res.status(400).json({ message: 'Report title and file attachment are required.' });
    }

    const db = loadDb();
    const newReport = {
      id: 'rep-' + Math.random().toString(36).substr(2, 9),
      patientId: req.user.id,
      reportName,
      description: description || 'No secondary details outlined.',
      fileName,
      fileSize: fileSize || 'Unknown size',
      fileData: fileData || '', // Base64 or plain document contents
      uploadDate: new Date().toISOString().split('T')[0],
      doctorNotes: ''
    };

    db.reports.push(newReport);
    saveDb(db);
    res.status(201).json(newReport);
  });

  // Medical Reports APIs: Admin Edit / Append Doctor Notes
  app.put('/api/reports/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Administration level required.' });
    }

    const { id } = req.params;
    const { doctorNotes } = req.body;

    const db = loadDb();
    const repIndex = db.reports.findIndex(r => r.id === id);

    if (repIndex === -1) {
      return res.status(404).json({ message: 'Report cataloged file not found.' });
    }

    db.reports[repIndex].doctorNotes = doctorNotes || '';
    saveDb(db);
    res.json(db.reports[repIndex]);
  });

  // Administrative stats API
  app.get('/api/admin/stats', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Administration access required.' });
    }

    const db = loadDb();
    const totalAppointments = db.appointments.length;
    const pendingAppointments = db.appointments.filter(a => a.status === 'pending').length;
    const approvedAppointments = db.appointments.filter(a => a.status === 'approved').length;
    const cancelledAppointments = db.appointments.filter(a => a.status === 'cancelled').length;
    const completedAppointments = db.appointments.filter(a => a.status === 'completed').length;
    
    // Count distinct patient users
    const patientUsers = db.users.filter(u => u.role === 'patient');
    const totalPatients = patientUsers.length;
    const totalDoctors = db.doctors.filter(d => d.status === 'active').length;

    // Doctor schedules counts grouped for metrics
    const doctorStats = db.doctors.map(d => {
      const docBookings = db.appointments.filter(a => a.doctorId === d.id);
      return {
        doctorName: d.name,
        specialty: d.specialty,
        bookingsCount: docBookings.length,
        completedCount: docBookings.filter(b => b.status === 'completed').length
      };
    });

    // Breakdown by department
    const departmentDistribution: { [key: string]: number } = {};
    db.appointments.forEach(apt => {
      const deptName = apt.departmentName;
      departmentDistribution[deptName] = (departmentDistribution[deptName] || 0) + 1;
    });

    res.json({
      summary: {
        totalAppointments,
        pendingAppointments,
        approvedAppointments,
        completedAppointments,
        cancelledAppointments,
        totalPatients,
        totalDoctors
      },
      doctorStats,
      departmentDistribution,
      patients: db.users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone,
        dob: u.dob,
        bloodGroup: u.bloodGroup
      }))
    });
  });

  // Promote a user to Admin (protected, only existing admins can promote)
  app.post('/api/admin/promote', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden. Administration permission level required.' });
    }

    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required.' });
    }

    const db = loadDb();
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    user.role = 'admin';
    saveDb(db);

    res.json({ message: `Successfully promoted ${user.name} to Administrator role!`, userId, userRole: 'admin' });
  });

  // Direct administrator creation (protected, only existing admins can create or enroll administrators)
  app.post('/api/admin/create-admin', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden. Administration permission level required.' });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required fields.' });
    }

    const db = loadDb();
    const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email address already exists.' });
    }

    const newAdmin = {
      id: 'u-' + Math.random().toString(36).substr(2, 9),
      name,
      email: email.toLowerCase(),
      password,
      role: 'admin',
      phone: '',
      dob: '',
      bloodGroup: ''
    };

    db.users.push(newAdmin);
    saveDb(db);

    res.status(201).json({
      message: `Created brand new administrator profile: ${name}`,
      user: {
        id: newAdmin.id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: 'admin'
      }
    });
  });

  // Mount Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: any, res: any) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GreenCare Server running on express listening to port ${PORT}`);
  });
}

startServer().catch(console.error);
