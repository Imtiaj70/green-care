import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../lib/api';
import { Appointment, MedicalReport, Doctor, User } from '../types';
import { DEPARTMENTS } from '../data/staticData';
import { 
  Users, UserCheck, Calendar, Activity, CheckSquare, 
  XOctagon, RefreshCw, Plus, Trash2, Edit3, Save, FileText, 
  ActivitySquare, Search, ChevronRight, CheckCircle, HelpCircle, UserPlus, FileWarning, Eye 
} from 'lucide-react';

interface AdminProps {
  doctors: Doctor[];
  onDoctorsListChange: () => void; // Reload home catalog upon adding doctors
}

export default function Admin({ doctors, onDoctorsListChange }: AdminProps) {
  // Global stats from full stack server
  const [stats, setStats] = useState<any>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reports, setReports] = useState<MedicalReport[]>([]);

  // Subsections
  const [activeSubTab, setActiveSubTab] = useState<'appointments' | 'doctors' | 'reports' | 'users'>('appointments');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // Form states: Direct administrator account creation
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');

  // Filter modes
  const [aptStatusFilter, setAptStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form states: Creating brand-new doctor
  const [newDocName, setNewDocName] = useState('');
  const [newDocSpecialty, setNewDocSpecialty] = useState('');
  const [newDocDeptId, setNewDocDeptId] = useState('cardiology');
  const [newDocEmail, setNewDocEmail] = useState('');
  const [newDocPhone, setNewDocPhone] = useState('');
  const [newDocHours, setNewDocHours] = useState('09:00 AM - 05:00 PM');
  const [newDocBio, setNewDocBio] = useState('');
  const [newDocAvail, setNewDocAvail] = useState<string[]>(['Monday', 'Wednesday', 'Friday']);

  // Editing existing doctor state
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [editingBio, setEditingBio] = useState('');
  const [editingHours, setEditingHours] = useState('');

  // Editing report notes state
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [reportDocNotes, setReportDocNotes] = useState('');

  // Loading indicator states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'err' } | null>(null);

  // Sync data
  const loadAdminState = async () => {
    setLoading(true);
    setNotification(null);
    try {
      const statsResponse = await api.getAdminStats();
      setStats(statsResponse);
      
      const aptsList = await api.getAppointments();
      setAppointments(aptsList);

      const repsList = await api.getReports();
      setReports(repsList);
    } catch (err: any) {
      setNotification({
        msg: err.message || 'Operation forbidden. Review authentication levels.',
        type: 'err'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminState();
  }, []);

  // Modify Appointment Status
  const handleUpdateStatus = async (id: string, newStatus: string) => {
    setActionLoading(true);
    setNotification(null);
    try {
      await api.updateAppointmentStatus(id, newStatus);
      setNotification({ msg: `Appointment status is now updated to ${newStatus}.`, type: 'success' });
      await loadAdminState();
    } catch (err: any) {
      setNotification({ msg: err.message || 'Modification error.', type: 'err' });
    } finally {
      setActionLoading(false);
    }
  };

  // Create new Doctor Profile
  const handleCreateDoctorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName || !newDocSpecialty || !newDocEmail) {
      setNotification({ msg: 'Please enter Name, Practice Specialty, and Contact Email.', type: 'err' });
      return;
    }

    setActionLoading(true);
    setNotification(null);
    try {
      await api.addDoctor({
        name: newDocName,
        specialty: newDocSpecialty,
        departmentId: newDocDeptId,
        email: newDocEmail,
        phone: newDocPhone || '+1 (555) 555-0199',
        hours: newDocHours,
        bio: newDocBio || 'Board certified medicine consultant with pioneering experience.',
        availability: newDocAvail,
        image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&h=400&q=80'
      });
      setNotification({ msg: `Created new profile for ${newDocName}!`, type: 'success' });
      
      // Clear forms
      setNewDocName('');
      setNewDocSpecialty('');
      setNewDocEmail('');
      setNewDocPhone('');
      setNewDocBio('');
      
      // Sync list
      await loadAdminState();
      onDoctorsListChange();
    } catch (err: any) {
      setNotification({ msg: err.message || 'Failed to enroll new cardiologist/pediatrician.', type: 'err' });
    } finally {
      setActionLoading(false);
    }
  };

  // Modify Clinician Availability
  const handleSaveDocEdits = async (id: string) => {
    setActionLoading(true);
    setNotification(null);
    try {
      await api.updateDoctor(id, { bio: editingBio, hours: editingHours });
      setNotification({ msg: 'Specialist practitioner updated successfully.', type: 'success' });
      setEditingDocId(null);
      await loadAdminState();
      onDoctorsListChange();
    } catch (err: any) {
      setNotification({ msg: err.message || 'Save error.', type: 'err' });
    } finally {
      setActionLoading(false);
    }
  };

  // Disable / delete clinician from roster
  const handleRemDoc = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this medical specialist from the clinical directory?')) return;
    setActionLoading(true);
    setNotification(null);
    try {
      await api.deleteDoctor(id);
      setNotification({ msg: 'Specialist removed from clinical catalog.', type: 'success' });
      await loadAdminState();
      onDoctorsListChange();
    } catch (err: any) {
      setNotification({ msg: err.message || 'Removal failed.', type: 'err' });
    } finally {
      setActionLoading(false);
    }
  };

  // Submit doctor advisor notes back to standard patient records index
  const handleWriteNotesSubmit = async (repId: string) => {
    if (!reportDocNotes) {
      setNotification({ msg: 'Please provide clinical diagnosis details first.', type: 'err' });
      return;
    }

    setActionLoading(true);
    setNotification(null);
    try {
      await api.updateReportNotes(repId, reportDocNotes);
      setNotification({ msg: 'Advisor notes updated in user medical vault successfully.', type: 'success' });
      setEditingReportId(null);
      setReportDocNotes('');
      await loadAdminState();
    } catch (err: any) {
      setNotification({ msg: err.message || 'Notes upload error.', type: 'err' });
    } finally {
      setActionLoading(false);
    }
  };

  // Promote a patient user to Admin status
  const handlePromoteUser = async (userId: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to promote ${name} to Administrator role? This grants them full administrative privileges.`)) {
      return;
    }
    setActionLoading(true);
    setNotification(null);
    try {
      await api.promoteUser(userId);
      setNotification({ msg: `Successfully promoted ${name} to Administrator database index!`, type: 'success' });
      await loadAdminState();
    } catch (err: any) {
      setNotification({ msg: err.message || 'Promotion request failed.', type: 'err' });
    } finally {
      setActionLoading(false);
    }
  };

  // Create a brand new Administrator account directly
  const handleCreateAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName || !newAdminEmail || !newAdminPassword) {
      setNotification({ msg: 'All administrator enrollment fields are required.', type: 'err' });
      return;
    }
    setActionLoading(true);
    setNotification(null);
    try {
      await api.createAdmin({
        name: newAdminName,
        email: newAdminEmail,
        password: newAdminPassword
      });
      setNotification({ msg: `Successfully created brand new Administrator: ${newAdminName}!`, type: 'success' });
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminPassword('');
      await loadAdminState();
    } catch (err: any) {
      setNotification({ msg: err.message || 'Administrator registration failed.', type: 'err' });
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle selection check on Days Arrays
  const handleDaySelectToggle = (day: string) => {
    if (newDocAvail.includes(day)) {
      setNewDocAvail(newDocAvail.filter(d => d !== day));
    } else {
      setNewDocAvail([...newDocAvail, day]);
    }
  };

  // Filtering list calculators
  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => {
      const matchesSearch = 
        a.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.reason.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = aptStatusFilter === 'all' || a.status === aptStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [appointments, searchTerm, aptStatusFilter]);

  const daysPreset = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="bg-[#F4F7F4] min-h-screen flex flex-col lg:flex-row gap-6 p-3 sm:p-6 lg:p-8" id="admin-view-viewport">
      
      {/* STATIC LEFT SIDEBAR - Visible only on Desktop >= 1024px */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border border-[#E0E8E0] rounded-2xl p-5 space-y-6 shrink-0 h-fit sticky top-20">
        <div className="space-y-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">Hospital Console</h3>
          <p className="text-[10px] text-slate-400 font-medium">Administrator Control Board.</p>
        </div>
        
        <nav className="flex flex-col gap-1.5">
          <button
            onClick={() => { setActiveSubTab('appointments'); setNotification(null); }}
            className={`w-full text-left px-4 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-between ${
              activeSubTab === 'appointments' ? 'bg-[#2D5A27] text-white shadow' : 'text-slate-600 hover:bg-[#F0F5F0] hover:text-[#2D5A27]'
            }`}
          >
            <span>Session Scheduling</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeSubTab === 'appointments' ? 'bg-white/20 text-white font-black' : 'bg-slate-100 text-slate-500'}`}>
              {appointments.length}
            </span>
          </button>
          
          <button
            onClick={() => { setActiveSubTab('doctors'); setNotification(null); }}
            className={`w-full text-left px-4 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-between ${
              activeSubTab === 'doctors' ? 'bg-[#2D5A27] text-white shadow' : 'text-slate-600 hover:bg-[#F0F5F0] hover:text-[#2D5A27]'
            }`}
          >
            <span>Roster & Staff</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeSubTab === 'doctors' ? 'bg-white/20 text-white font-black' : 'bg-slate-100 text-slate-500'}`}>
              {doctors.length}
            </span>
          </button>

          <button
            onClick={() => { setActiveSubTab('reports'); setNotification(null); }}
            className={`w-full text-left px-4 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-between ${
              activeSubTab === 'reports' ? 'bg-[#2D5A27] text-white shadow' : 'text-slate-600 hover:bg-[#F0F5F0] hover:text-[#2D5A27]'
            }`}
          >
            <span>Diagnostic Files</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeSubTab === 'reports' ? 'bg-white/20 text-white font-black' : 'bg-slate-100 text-slate-500'}`}>
              {reports.length}
            </span>
          </button>

          <button
            onClick={() => { setActiveSubTab('users'); setNotification(null); }}
            className={`w-full text-left px-4 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-between ${
              activeSubTab === 'users' ? 'bg-[#2D5A27] text-white shadow' : 'text-slate-600 hover:bg-[#F0F5F0] hover:text-[#2D5A27]'
            }`}
          >
            <span>Access Controls</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeSubTab === 'users' ? 'bg-white/20 text-white font-black' : 'bg-slate-100 text-slate-500'}`}>
              {stats?.patients?.length || 0}
            </span>
          </button>
        </nav>

        <button
          onClick={loadAdminState}
          disabled={loading}
          className="w-full flex items-center justify-center space-x-1.5 py-2.5 text-[11px] font-bold text-slate-600 bg-slate-50 rounded-xl hover:bg-[#F0F5F0] hover:text-slate-900 border border-slate-100 transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Reload Core Engine</span>
        </button>
      </aside>

      {/* MOBILE NAV BAR DRAWER TOGGLER BAR - Visible only below 1024px */}
      <div className="lg:hidden flex items-center justify-between bg-white border border-[#E0E8E0] rounded-xl px-4 py-3 w-full" id="admin-mobile-tab-bar">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Section View</span>
          <span className="text-xs font-bold text-[#1E3E1A] capitalize">
            {activeSubTab === 'appointments' && 'Session Scheduling'}
            {activeSubTab === 'doctors' && 'Roster & Staff'}
            {activeSubTab === 'reports' && 'Diagnostic Files'}
            {activeSubTab === 'users' && 'Access Controls'}
          </span>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setShowMobileSidebar(true)}
            className="px-3.5 py-2 bg-[#F0F5F0] hover:bg-[#E2ECE2] text-[#2D5A27] text-xs font-bold rounded-xl border border-emerald-100 transition"
          >
            Switch Tab Menu
          </button>
          
          <button
            onClick={loadAdminState}
            disabled={loading}
            className="h-9 w-9 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-500 transition active:scale-95"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER MODAL OVERLAY */}
      {showMobileSidebar && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-slate-900/40 backdrop-blur-xs" id="mobile-drawer-overlay">
          <div className="bg-white w-72 h-full max-w-[80vw] shadow-2xl p-6 flex flex-col justify-between" id="mobile-drawer-content">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="text-xs font-black text-emerald-800 uppercase tracking-wider">Console Options</h3>
                  <p className="text-[9px] text-slate-400 leading-none mt-1">Hospital Core Panel</p>
                </div>
                <button
                  onClick={() => setShowMobileSidebar(false)}
                  className="h-8 w-8 rounded-lg bg-slate-50 text-slate-400 font-bold hover:bg-slate-100 text-xs flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              <nav className="flex flex-col gap-1.5">
                {[
                  { id: 'appointments', label: 'Session Scheduling', badge: appointments.length },
                  { id: 'doctors', label: 'Roster & Staff', badge: doctors.length },
                  { id: 'reports', label: 'Diagnostic Files', badge: reports.length },
                  { id: 'users', label: 'Access Controls', badge: stats?.patients?.length || 0 }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSubTab(item.id as any);
                      setNotification(null);
                      setShowMobileSidebar(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-between ${
                      activeSubTab === item.id ? 'bg-[#2D5A27] text-white' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                      activeSubTab === item.id ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {item.badge}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            <button
              onClick={() => {
                loadAdminState();
                setShowMobileSidebar(false);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-3 text-xs font-bold text-slate-700 bg-slate-50 border rounded-xl"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Full Reload System</span>
            </button>
          </div>
          <div className="flex-1" onClick={() => setShowMobileSidebar(false)} />
        </div>
      )}

      {/* CORE WORKSPACE - Spans remaining width on Desktop */}
      <div className="flex-1 space-y-6 min-w-0" id="admin-main-content-layout">

        {/* 1. SECTION LOGGED NOTIFIERS */}
        {notification && (
          <div 
            className={`p-4 rounded-xl text-xs flex items-center justify-between shadow-sm border ${
              notification.type === 'success' 
                ? 'bg-emerald-50 border-[#CFDFCF] text-[#2D5A27]' 
                : 'bg-rose-50 border-rose-100 text-rose-800'
            }`}
            id="admin-alert"
          >
            <div className="flex items-center space-x-2">
              <span className="font-bold">{notification.type === 'success' ? 'Authorized Response:' : 'Operational Error:'}</span>
              <span>{notification.msg}</span>
            </div>
            <button onClick={() => setNotification(null)} className="font-bold underline text-[10px] ml-4 hover:opacity-80">
              Acknowledge
            </button>
          </div>
        )}

        {/* 2. LIVE METRIC TILES SUMMARY (Bento stack vertically on small monitors) */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4" id="admin-analytics-row">
            
            <div className="bg-white border border-[#E0E8E0] p-4 rounded-xl shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Visits</span>
              <p className="text-xl sm:text-2xl font-bold text-[#1B301B] mt-0.5">{stats.summary.totalAppointments}</p>
            </div>
            
            <div className="bg-[#F0F5F0] border border-[#CFDFCF] p-4 rounded-xl shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-[#2D5A27]">Pending Visits</span>
              <p className="text-xl sm:text-2xl font-bold text-[#2D5A27] mt-0.5">{stats.summary.pendingAppointments}</p>
            </div>

            <div className="bg-white border border-[#E0E8E0] p-4 rounded-xl shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Approved Visits</span>
              <p className="text-xl sm:text-2xl font-bold text-[#2D5A27] mt-0.5">{stats.summary.approvedAppointments}</p>
            </div>

            <div className="bg-white border border-[#E0E8E0] p-4 rounded-xl shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Completed</span>
              <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-0.5">{stats.summary.completedAppointments}</p>
            </div>

            <div className="bg-white border border-[#E0E8E0] p-4 rounded-xl shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Registered Patients</span>
              <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-0.5">{stats.summary.totalPatients}</p>
            </div>

            <div className="bg-[#2D5A27] text-white p-4 rounded-xl shadow-md text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-100">Rostered Staff</span>
              <p className="text-xl sm:text-2xl font-bold mt-0.5">{stats.summary.totalDoctors}</p>
            </div>

          </div>
        )}

        {/* 4. CHOSEN SUBSECTION RENDER SCREEN */}
        {loading ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-[#E0E8E0]" id="admin-screen-loading">
            <RefreshCw className="h-8 w-8 animate-spin text-[#2D5A27] mx-auto mb-3" />
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Compiling Administrative Records...</p>
          </div>
        ) : (
          <div>
            
            {/* SUBTAB 4A: SCHEDULE CONSULT VISITS */}
            {activeSubTab === 'appointments' && (
              <div className="space-y-6" id="admin-tab-appointments">
                
                {/* Search and Status Filters headers */}
                <div className="bg-white rounded-2xl border border-[#E0E8E0] p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                  
                  <div className="relative w-full md:w-80">
                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search patient, symptoms, clinicians..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full text-xs rounded-xl border border-[#E0E8E0] py-2 pl-9 pr-4 text-slate-800 placeholder-slate-400 outline-none focus:border-[#2D5A27] transition"
                    />
                  </div>

                  <div className="flex gap-1 bg-[#F0F5F0] p-0.5 rounded-lg text-[10px] uppercase font-bold tracking-wider overflow-x-auto w-full md:w-auto">
                    {['all', 'pending', 'approved', 'completed', 'cancelled'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setAptStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-md transition-all whitespace-nowrap ${
                          aptStatusFilter === st ? 'bg-white text-[#2D5A27] shadow-sm' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                </div>

                {/* Table display */}
                <div className="bg-white rounded-2xl border border-[#E0E8E0] overflow-hidden shadow-sm">
                  
                  {filteredAppointments.length > 0 ? (
                    <>
                      {/* Desktop Table View */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#F9FAF9] text-[#2D5A27] font-bold border-b border-[#E0E8E0]">
                              <th className="p-4 uppercase tracking-wider">Patient Details</th>
                              <th className="p-4 uppercase tracking-wider">Assigned Clinician</th>
                              <th className="p-4 uppercase tracking-wider">Reserved Timestamp</th>
                              <th className="p-4 uppercase tracking-wider">Indicated Reason</th>
                              <th className="p-4 uppercase tracking-wider">Operational Status</th>
                              <th className="p-4 text-right uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F0F5F0]">
                            {filteredAppointments.map((apt) => (
                              <tr key={apt.id} className="hover:bg-slate-50/50 transition">
                                
                                <td className="p-4 space-y-0.5 font-sans">
                                  <p className="font-bold text-slate-800">{apt.patientName}</p>
                                  <p className="text-[10px] text-slate-400 font-medium">Ref: {apt.patientEmail}</p>
                                  {apt.patientPhone && <p className="text-[10px] text-slate-500">{apt.patientPhone}</p>}
                                </td>

                                <td className="p-4 space-y-0.5 text-slate-800 font-bold">
                                  {apt.doctorName}
                                  <span className="block text-[10px] font-bold text-[#2D5A27]">
                                    {apt.departmentName}
                                  </span>
                                </td>

                                <td className="p-4 space-y-0.5 text-slate-700">
                                  <p className="font-bold">{apt.date}</p>
                                  <p className="text-[10px] text-slate-400 font-medium">{apt.time}</p>
                                </td>

                                <td className="p-4 text-slate-500 max-w-xs truncate" title={apt.reason}>
                                  {apt.reason}
                                </td>

                                <td className="p-4">
                                  {apt.status === 'pending' && (
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100 uppercase">
                                      Pending Approval
                                    </span>
                                  )}
                                  {apt.status === 'approved' && (
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-[#CFDFCF] uppercase">
                                      Approved
                                    </span>
                                  )}
                                  {apt.status === 'completed' && (
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                                      Completed Visit
                                    </span>
                                  )}
                                  {apt.status === 'cancelled' && (
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-500 line-through">
                                      Cancelled
                                    </span>
                                  )}
                                </td>

                                <td className="p-4 text-right">
                                  <div className="inline-flex gap-1.5">
                                    {apt.status === 'pending' && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(apt.id, 'approved')}
                                        className="px-2 py-1 bg-[#2D5A27] hover:bg-[#1E3E1A] text-white font-bold rounded text-[10px] tracking-wider uppercase transition shadow-sm"
                                      >
                                        Approve
                                      </button>
                                    )}
                                    
                                    {apt.status === 'approved' && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(apt.id, 'completed')}
                                        className="px-2 py-1 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded text-[10px] tracking-wider uppercase transition"
                                      >
                                        Complete
                                      </button>
                                    )}

                                    {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(apt.id, 'cancelled')}
                                        className="px-2 py-1 border border-rose-200 text-rose-600 bg-rose-50/50 hover:bg-rose-50 font-bold rounded text-[10px] tracking-wider uppercase transition"
                                      >
                                        Cancel
                                      </button>
                                    )}
                                  </div>
                                </td>

                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards View */}
                      <div className="block md:hidden divide-y divide-[#F0F5F0]">
                        {filteredAppointments.map((apt) => (
                          <div key={apt.id} className="p-4 space-y-3 bg-white">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <h4 className="text-xs font-bold text-slate-800">{apt.patientName}</h4>
                                <p className="text-[10px] text-slate-400 font-medium">{apt.patientEmail}</p>
                                {apt.patientPhone && <p className="text-[10px] text-slate-500 mt-0.5">{apt.patientPhone}</p>}
                              </div>
                              <div className="shrink-0">
                                {apt.status === 'pending' && (
                                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100 uppercase">
                                    Pending
                                  </span>
                                )}
                                {apt.status === 'approved' && (
                                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-[#CFDFCF] uppercase">
                                    Approved
                                  </span>
                                )}
                                {apt.status === 'completed' && (
                                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                                    Completed
                                  </span>
                                )}
                                {apt.status === 'cancelled' && (
                                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-500 line-through">
                                    Cancelled
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-[11px] bg-slate-50/70 p-2.5 rounded-lg space-y-1">
                              <div className="flex justify-between">
                                <span className="text-slate-400 font-semibold">Clinician:</span>
                                <span className="font-bold text-slate-800">{apt.doctorName} ({apt.departmentName})</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400 font-semibold">Reserved:</span>
                                <span className="font-semibold text-slate-800">{apt.date} at {apt.time}</span>
                              </div>
                              {apt.reason && (
                                <p className="text-slate-500 italic mt-1 pt-1 border-t border-slate-200/50">
                                  "{apt.reason}"
                                </p>
                              )}
                            </div>

                            <div className="flex gap-2 pt-1 justify-end">
                              {apt.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(apt.id, 'approved')}
                                  className="px-3 py-1.5 bg-[#2D5A27] hover:bg-[#1E3E1A] text-white font-bold rounded-lg text-[10px] uppercase transition shadow-sm"
                                >
                                  Approve
                                </button>
                              )}
                              
                              {apt.status === 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(apt.id, 'completed')}
                                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg text-[10px] uppercase transition"
                                >
                                  Complete
                                </button>
                              )}

                              {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(apt.id, 'cancelled')}
                                  className="px-2.5 py-1.5 border border-rose-200 text-rose-600 bg-rose-50/50 hover:bg-rose-50 font-bold rounded-lg text-[10px] uppercase transition"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <p>No active hospital consultation appointments on logs match parameters.</p>
                    </div>
                  )}

                </div>

              </div>
            )}

            {/* SUBTAB 4B: MANAGE CLINICAL ROSTER */}
            {activeSubTab === 'doctors' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="admin-tab-doctors">
                
                {/* DOCOTR PROFILE CREATOR FORM */}
                <div className="lg:col-span-5 bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-1">
                    <UserPlus className="h-5 w-5 text-[#2D5A27]" />
                    <span>Register New Specialist Clinician</span>
                  </h3>

                  <form onSubmit={handleCreateDoctorSubmit} className="space-y-4">
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Officer Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Julian Thorne"
                        value={newDocName}
                        onChange={(e) => setNewDocName(e.target.value)}
                        className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none focus:border-[#2D5A27] transition"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Practice specialty</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Pediatric Neurosurgeon"
                          value={newDocSpecialty}
                          onChange={(e) => setNewDocSpecialty(e.target.value)}
                          className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none focus:border-[#2D5A27] transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Department Node</label>
                        <select
                          value={newDocDeptId}
                          onChange={(e) => setNewDocDeptId(e.target.value)}
                          className="w-full text-xs rounded-xl border border-[#E0E8E0] bg-white p-2.5 text-slate-800 outline-none focus:border-[#2D5A27] transition"
                        >
                          {DEPARTMENTS.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Contact Email</label>
                        <input
                          type="email"
                          required
                          placeholder="julian.t@greencare.org"
                          value={newDocEmail}
                          onChange={(e) => setNewDocEmail(e.target.value)}
                          className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Advisor Phone</label>
                        <input
                          type="text"
                          placeholder="+1 (555) 441-2092"
                          value={newDocPhone}
                          onChange={(e) => setNewDocPhone(e.target.value)}
                          className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Shift Hours</label>
                      <input
                        type="text"
                        placeholder="e.g. 09:00 AM - 04:30 PM"
                        value={newDocHours}
                        onChange={(e) => setNewDocHours(e.target.value)}
                        className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none"
                      />
                    </div>

                    {/* SELECTING ACTIVE AVAILABLE DAYS */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Weekly Shift Availability</label>
                      <div className="flex flex-wrap gap-1">
                        {daysPreset.map(day => {
                          const isActive = newDocAvail.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => handleDaySelectToggle(day)}
                              className={`text-[9px] font-bold px-2 py-1 rounded transition-all ${
                                isActive 
                                  ? 'bg-[#2D5A27] text-white' 
                                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                              }`}
                            >
                              {day.substr(0, 3)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Specialist Professional Biography</label>
                      <textarea
                        rows={2}
                        placeholder="Clinical education, residency background details, specialized focus..."
                        value={newDocBio}
                        onChange={(e) => setNewDocBio(e.target.value)}
                        className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full py-2 bg-[#2D5A27] hover:bg-[#1E3E1A] text-white text-xs font-bold rounded-xl transition shadow-sm"
                    >
                      Enroll Medical Officer To Directory
                    </button>

                  </form>
                </div>

                {/* CURRENT ACTIVE DOCTORS ROSTER WITH EDIT ACTIONS */}
                <div className="lg:col-span-7 bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-base font-bold text-slate-800">Active Medical Officer Directory Roster ({doctors.length})</h3>

                  <div className="divide-y divide-[#F0F5F0] space-y-4 overflow-y-auto max-h-[500px]">
                    {doctors.map(doc => {
                      const isEditingThis = editingDocId === doc.id;
                      return (
                        <div key={doc.id} className="pt-4 first:pt-0 flex items-start gap-4 text-xs">
                          
                          <img
                            src={doc.image}
                            alt={doc.name}
                            className="h-12 w-12 rounded-full object-cover border border-[#CFDFCF] shrink-0"
                          />

                          <div className="flex-1 space-y-1.5 min-w-0">
                            
                            <div>
                              <p className="font-bold text-slate-800">{doc.name}</p>
                              <p className="text-[10px] font-bold text-[#2D5A27]">{doc.specialty}</p>
                            </div>

                            {isEditingThis ? (
                              <div className="space-y-2 mt-2 bg-[#F4F7F4] p-3 rounded-lg border border-[#E0E8E0]">
                                <div>
                                  <label className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Hours Shift</label>
                                  <input
                                    type="text"
                                    value={editingHours}
                                    onChange={(e) => setEditingHours(e.target.value)}
                                    className="w-full text-xs rounded border border-slate-300 p-1 bg-white"
                                  />
                                </div>
                                <div>
                                  <label className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Clinician Bio</label>
                                  <textarea
                                    rows={3}
                                    value={editingBio}
                                    onChange={(e) => setEditingBio(e.target.value)}
                                    className="w-full text-xs rounded border border-slate-300 p-1 bg-white"
                                  />
                                </div>
                                <div className="flex space-x-1 justify-end pt-1">
                                  <button
                                    onClick={() => setEditingDocId(null)}
                                    className="px-2 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded"
                                  >
                                    Exit
                                  </button>
                                  <button
                                    onClick={() => handleSaveDocEdits(doc.id)}
                                    className="px-2 py-1 bg-[#2D5A27] text-white text-[10px] font-bold rounded hover:bg-[#1E3E1A]"
                                  >
                                    Apply Updates
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-slate-500 space-y-0.5">
                                <p className="line-clamp-2 italic">"{doc.bio}"</p>
                                <p className="text-[10px] text-slate-400 font-semibold">
                                  Shift: {doc.hours} • Active Scheduling Days: {doc.availability.join(', ')}
                                </p>
                              </div>
                            )}

                          </div>

                          {/* Quick Admin Actions Row */}
                          <div className="flex flex-col gap-1.5 justify-center">
                            
                            {!isEditingThis && (
                              <button
                                onClick={() => {
                                  setEditingDocId(doc.id);
                                  setEditingBio(doc.bio);
                                  setEditingHours(doc.hours);
                                }}
                                className="p-1.5 bg-slate-50 hover:bg-[#F0F5F0] hover:text-[#2D5A27] text-slate-500 rounded border border-slate-200 transition"
                                title="Edit Doctor Shift or bio"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            
                            <button
                              onClick={() => handleRemDoc(doc.id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded border border-rose-200 transition"
                              title="Delete Officer Profile"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>

                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>

              </div>
            )}

            {/* SUBTAB 4D: USER LISTING & DIRECT ROLE MANAGEMENT */}
            {activeSubTab === 'users' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="admin-tab-users">
                
                {/* DIRECT CREATOR FORM */}
                <div className="lg:col-span-5 bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-1">
                    <UserPlus className="h-5 w-5 text-[#2D5A27]" />
                    <span>Create New Administrator</span>
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Directly registers a brand new administrative staff profile with absolute directory and scheduling authorization keys.
                  </p>

                  <form onSubmit={handleCreateAdminSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Admin Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Director Sarah Thorne"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none focus:border-[#2D5A27] transition"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#2D5A27]">Credential Email</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. sarah.thorne@greencare.org"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none focus:border-[#2D5A27] transition"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#2D5A27]">Access Password</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 outline-none focus:border-[#2D5A27] transition"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full py-2.5 bg-[#2D5A27] hover:bg-[#1E3E1A] text-white text-xs font-bold rounded-xl transition shadow-sm disabled:opacity-75"
                    >
                      Enroll Administrator Profile
                    </button>
                  </form>
                </div>

                {/* USER RECORD DIRECTORY & INTERACTIVE ROLE PROMOTIONS */}
                <div className="lg:col-span-7 bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Operational Accounts Directory Roster ({stats?.patients?.length || 0})</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Listing of all registered database patient records and administrative credentials. Promote key personnel to administrative authorization levels securely.
                    </p>
                  </div>

                  <div className="divide-y divide-[#F0F5F0] space-y-4 overflow-y-auto max-h-[500px] pr-2">
                    {stats?.patients?.map((user: any) => (
                      <div key={user.id} className="pt-4 first:pt-0 flex items-center justify-between gap-4 text-xs font-sans">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-800 text-sm">{user.name}</p>
                            {user.role === 'admin' ? (
                              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-[#CFDFCF] uppercase tracking-wider">
                                Administrator
                              </span>
                            ) : (
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 uppercase tracking-wider">
                                Patient (Online Signup)
                              </span>
                            )}
                          </div>
                          
                          <div className="text-slate-500 space-y-0.5">
                            <p className="font-medium">UID: <span className="font-mono text-[10px] text-slate-400">{user.id}</span> • Email: <span className="text-[#2D5A27]">{user.email}</span></p>
                            {user.phone && <p>Phone: {user.phone} {user.dob ? `• DOB: ${user.dob}` : ''} {user.bloodGroup ? `• Blood Group: ${user.bloodGroup}` : ''}</p>}
                          </div>
                        </div>

                        {user.role !== 'admin' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handlePromoteUser(user.id, user.name)}
                            className="shrink-0 flex items-center space-x-1 px-3 py-1.5 bg-[#E8F1E8] hover:bg-[#CFDFCF] text-[#2D5A27] border border-[#CFDFCF] rounded-lg font-bold hover:text-emerald-800 transition text-[11px]"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Promote</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* SUBTAB 4C: PATIENT VAULT DIAGNOSTIC FILES */}
            {activeSubTab === 'reports' && (
              <div className="space-y-6" id="admin-tab-reports">
                
                <div className="bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-base font-bold text-slate-800">
                      Global Records Database Registry ({reports.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      All clinical documents uploaded securely by patients can be reviewed. Advisors should append advice, diagnostics or wellness summaries down below.
                    </p>
                  </div>

                  {reports.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {reports.map(rep => {
                        const isFormOpen = editingReportId === rep.id;
                        return (
                          <div key={rep.id} className="p-4 bg-[#F9FAF9] border border-[#EDF2ED] rounded-xl text-xs space-y-3 shadow-sm flex flex-col justify-between">
                            
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] uppercase tracking-wider font-bold bg-[#E8F1E8] text-[#2D5A27] border border-[#CFDFCF] px-2 py-0.5 rounded">
                                  Patient Ref: {rep.patientId}
                                </span>
                                <span className="text-[9px] text-slate-400">{rep.uploadDate}</span>
                              </div>

                              <div className="flex gap-2">
                                <FileText className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                                <div>
                                  <h4 className="font-bold text-slate-800 leading-tight">{rep.reportName}</h4>
                                  <p className="text-[10px] text-slate-600 font-medium">{rep.fileName} ({rep.fileSize})</p>
                                </div>
                              </div>

                              <p className="text-slate-500 pt-1 border-t border-[#F0F5F0]">
                                <span className="font-semibold block text-[10px] text-slate-400">Patient Note:</span>
                                {rep.description}
                              </p>

                              <div className="p-2 bg-white rounded border border-[#EDF2ED] text-[10px] text-slate-600 mt-2">
                                <span className="font-bold text-[#1B301B] uppercase tracking-wider block mb-0.5">Clinical Advisor Remarks:</span>
                                {rep.doctorNotes ? (
                                  <p className="italic text-[#2D5A27]">{rep.doctorNotes}</p>
                                ) : (
                                  <p className="text-amber-600">Pending medical specialist diagnosis summary logs.</p>
                                )}
                              </div>
                            </div>

                            <div className="pt-3 border-t border-[#F0F5F0]">
                              {isFormOpen ? (
                                <div className="space-y-2">
                                  <textarea
                                    rows={2}
                                    placeholder="Append review, diagnostics outcomes, therapeutic advice..."
                                    value={reportDocNotes}
                                    onChange={(e) => setReportDocNotes(e.target.value)}
                                    className="w-full text-xs rounded border border-slate-300 p-2 bg-white"
                                  />
                                  <div className="flex justify-end space-x-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingReportId(null)}
                                      className="px-2.5 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleWriteNotesSubmit(rep.id)}
                                      className="px-2.5 py-1 bg-[#2D5A27] hover:bg-[#1E3E1A] text-white text-[10px] font-bold rounded"
                                    >
                                      Attach Note
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingReportId(rep.id);
                                    setReportDocNotes(rep.doctorNotes || '');
                                  }}
                                  className="w-full py-1.5 border border-[#CFDFCF] bg-[#E8F1E8] text-[#2D5A27] text-[10px] font-bold uppercase tracking-wider rounded shadow-sm hover:bg-[#DFEDDF]"
                                >
                                  {rep.doctorNotes ? 'Update Diagnosis advice' : 'Append Advisor Notes'}
                                </button>
                              )}
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <p>No diagnostic record documents have been filed to date.</p>
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
