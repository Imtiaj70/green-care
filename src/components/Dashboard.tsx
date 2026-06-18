import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Appointment, MedicalReport, Doctor, User } from '../types';
import { 
  Calendar, Clock, FileText, Upload, CheckCircle, 
  XSquare, RefreshCw, AlertCircle, Sparkles, BookOpen, 
  Trash2, UserCheck, Heart, ArrowRight, ShieldCheck, Mail, Phone, CalendarDays 
} from 'lucide-react';

interface DashboardProps {
  currentUser: User;
  doctors: Doctor[];
  onNavigateToTab: (tab: string) => void;
  // Trigger booking preset from the dashboard
  onTriggerBookingWithSelectedDoctor?: (doctor: Doctor) => void;
}

export default function Dashboard({ currentUser, doctors, onNavigateToTab, onTriggerBookingWithSelectedDoctor }: DashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reports, setReports] = useState<MedicalReport[]>([]);
  
  // States for Booking form
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingReason, setBookingReason] = useState('');

  // States for Report upload
  const [reportName, setReportName] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; data?: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // States for async fetching
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load data
  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [apts, reps] = await Promise.all([
        api.getAppointments(),
        api.getReports()
      ]);
      setAppointments(apts);
      setReports(reps);
    } catch (err: any) {
      setError(err.message || 'Failed to sync with local sandbox records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Handle appointment scheduling
  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorId || !bookingDate || !bookingTime) {
      setError('Please select a specialist practitioner, date, and timestamp slot.');
      return;
    }

    setActionLoading(true);
    setError(null);
    setSuccessMsg(null);

    const docObj = doctors.find(d => d.id === selectedDoctorId);
    if (!docObj) {
      setError('Selected clinical staff metadata mismatch.');
      setActionLoading(false);
      return;
    }

    try {
      await api.bookAppointment({
        doctorId: docObj.id,
        doctorName: docObj.name,
        departmentName: docObj.specialty.split('•')[0].trim(),
        date: bookingDate,
        time: bookingTime,
        reason: bookingReason
      });
      setSuccessMsg('Your consultation reservation scheduled successfully! Acknowledged as Pending.');
      setBookingReason('');
      setBookingTime('');
      setBookingDate('');
      setSelectedDoctorId('');
      // Reload lists
      await loadDashboardData();
    } catch (err: any) {
      setError(err.message || 'Failed to submit scheduling consultation payload.');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle appointment cancellations: Patients can only cancel their own status
  const handleCancelAppointment = async (aptId: string) => {
    if (!window.confirm('Are you sure you want to cancel this scheduled medical session?')) return;

    setActionLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await api.updateAppointmentStatus(aptId, 'cancelled');
      setSuccessMsg('Appointment cancelled.');
      await loadDashboardData();
    } catch (err: any) {
      setError(err.message || 'Modification failed.');
    } finally {
      setActionLoading(false);
    }
  };

  // Mock Handle File Drops and uploads
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processMockFile(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processMockFile(e.target.files[0]);
    }
  };

  const processMockFile = (file: File) => {
    const sizeStr = file.size > 1024 * 1024 
      ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
      : (file.size / 1024).toFixed(0) + ' KB';

    setUploadedFile({
      name: file.name,
      size: sizeStr,
      data: 'data:application/pdf;base64,MOCK_PDF_STREAM_...'
    });
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportName || !uploadedFile) {
      setError('Please provide a report title and attach a document.');
      return;
    }

    setActionLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      await api.uploadReport({
        reportName,
        description: reportDesc,
        fileName: uploadedFile.name,
        fileSize: uploadedFile.size,
        fileData: uploadedFile.data
      });
      setSuccessMsg(`Successfully uploaded report: ${reportName}`);
      setReportName('');
      setReportDesc('');
      setUploadedFile(null);
      await loadDashboardData();
    } catch (err: any) {
      setError(err.message || 'Report database storage insertion failed.');
    } finally {
      setActionLoading(false);
    }
  };

  // Calculate upcoming visit info
  const upcomingAppointment = appointments.find(
    a => a.status === 'approved' && new Date(a.date) >= new Date(new Date().setHours(0,0,0,0))
  );

  return (
    <div className="bg-[#F4F7F4] min-h-screen p-3 sm:p-6 lg:p-8" id="dashboard-view-container">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* TOP ROW: Patient Greeting & Brief Diagnostics Stats (Bento arrangement) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch" id="dashboard-stats-bento">
          
          {/* Diagnostic welcome banner */}
          <div className="md:col-span-8 rounded-2xl border border-[#E0E8E0] bg-white p-4 sm:p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="absolute right-4 top-4 opacity-5 text-[#2D5A27]">
              <Sparkles className="h-28 w-28" />
            </div>
            
            <div className="space-y-2">
              <span className="inline-flex items-center space-x-1 rounded-full bg-[#E8F1E8] px-2.5 py-1 text-xs font-bold text-[#1E3E1A]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2D5A27]" />
                <span>Synchronized Health Portal</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1B301B]">
                Good day, {currentUser.name}!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
                GreenCare offers world-class diagnostic facilities. Welcome to your secure private storage node. You can review scheduling logs and health uploads down below.
              </p>
            </div>

            {/* Profile specifications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-4 border-t border-[#F0F5F0]">
              <div className="min-w-0">
                <dt className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Primary Email</dt>
                <dd className="text-xs font-semibold text-slate-800 truncate" title={currentUser.email}>{currentUser.email}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Phone</dt>
                <dd className="text-xs font-semibold text-slate-800 truncate">{currentUser.phone || 'Not Configured'}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Date of Birth</dt>
                <dd className="text-xs font-semibold text-slate-800 truncate">{currentUser.dob || 'Not Configured'}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Blood Group</dt>
                <dd className="text-xs font-semibold text-[#2D5A27]">{currentUser.bloodGroup || 'O+'}</dd>
              </div>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="md:col-span-4 flex flex-col gap-4">
            
            {/* Health Tip Box */}
            <div className="bg-[#2D5A27] text-white p-5 rounded-2xl shadow-md relative overflow-hidden flex-1 flex flex-col justify-between">
              <div className="absolute right-[-10px] bottom-[-10px] w-20 h-20 bg-white opacity-10 rounded-full" />
              <div>
                <span className="text-[10px] tracking-widest font-bold uppercase text-emerald-100">Daily Wellness Guidance</span>
                <p className="text-sm font-light italic mt-2">
                  "Drinking plenty of warm fluids throughout high humidity periods improves clinical respiratory safety."
                </p>
              </div>
              <p className="text-[10px] text-emerald-200 mt-2 font-semibold">Verified Clinical Board Advice</p>
            </div>

            {/* Appointment / Reports counters */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-[#E0E8E0] p-4 rounded-xl shadow-sm text-center">
                <p className="text-2xl font-bold text-[#2D5A27]">{appointments.length}</p>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Scheduled Sessions</p>
              </div>
              <div className="bg-white border border-[#E0E8E0] p-4 rounded-xl shadow-sm text-center">
                <p className="text-2xl font-bold text-[#2D5A27]">{reports.length}</p>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Uploaded Reports</p>
              </div>
            </div>

          </div>

        </div>

        {/* FEEDBACK ROW */}
        {(error || successMsg || actionLoading) && (
          <div className="space-y-2" id="dashboard-notice-block">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-[#CFDFCF] rounded-xl text-xs text-[#2D5A27] flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
            {actionLoading && (
              <div className="p-3 bg-[#F0F5F0] border border-emerald-100 rounded-xl text-xs text-slate-600 flex items-center space-x-2 animate-pulse">
                <RefreshCw className="h-4 w-4 animate-spin text-[#2D5A27]" />
                <span>Transaction progress synchronization in action...</span>
              </div>
            )}
          </div>
        )}

        {/* SPLIT COLUMN: APPOINTMENTS AND BOOKING vs REPORTS VAULT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="dashboard-split-columns">
          
          {/* LEFT AREA: APPOINTMENT SCHEDULER & LOGS */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* BOOKING RESERVATION PANEL */}
            <div className="bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-[#2D5A27]" />
                <span>Reserve Specialist Consulting Session</span>
              </h3>
              
              <form onSubmit={handleBookSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Select Doctor */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Choosing Practitioner</label>
                    <select
                      required
                      value={selectedDoctorId}
                      onChange={(e) => setSelectedDoctorId(e.target.value)}
                      className="w-full text-xs font-semibold rounded-xl border border-[#E0E8E0] bg-white p-2.5 text-slate-700 outline-none focus:border-[#2D5A27] transition"
                    >
                      <option value="">Select Senior Specialist</option>
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.specialty})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Doctor Info Subtext */}
                  {selectedDoctorId && (
                    <div className="bg-[#F0F5F0] p-2.5 rounded-xl border border-[#EDF2ED] flex flex-col justify-center text-[10px] text-slate-600 space-y-0.5">
                      <p className="font-bold text-[#2D5A27]">
                        Hours: {doctors.find(d => d.id === selectedDoctorId)?.hours}
                      </p>
                      <p className="font-medium">
                        Days: {doctors.find(d => d.id === selectedDoctorId)?.availability.join(', ')}
                      </p>
                    </div>
                  )}

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Date selection  */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Scheduled Date</label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]} // safety constraints
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full text-xs font-semibold rounded-xl border border-[#E0E8E0] p-2.5 text-slate-800 outline-none focus:border-[#2D5A27] transition"
                    />
                  </div>

                  {/* Hour slots selection */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Choose Hour Slot</label>
                    <select
                      required
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full text-xs font-semibold rounded-xl border border-[#E0E8E0] bg-white p-2.5 text-slate-800 outline-none focus:border-[#2D5A27] transition"
                    >
                      <option value="">Choose Timestamp</option>
                      <option value="09:00 AM">09:00 AM (Morning Consult)</option>
                      <option value="10:30 AM">10:30 AM (Morning Consult)</option>
                      <option value="11:45 AM">11:45 AM (Midday Consult)</option>
                      <option value="01:30 PM">01:30 PM (Afternoon Consult)</option>
                      <option value="02:15 PM">02:15 PM (Afternoon Consult)</option>
                      <option value="03:45 PM">03:45 PM (Late Consult)</option>
                    </select>
                  </div>
                </div>

                {/* Symptom list / Reason description */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Primary Clinical Request Reason / Symptoms</label>
                  <textarea
                    rows={2}
                    placeholder="Describe symptoms, medical files background, or special needs..."
                    value={bookingReason}
                    onChange={(e) => setBookingReason(e.target.value)}
                    className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 text-slate-800 placeholder-slate-400 focus:border-[#2D5A27] outline-none transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full py-2 bg-[#2D5A27] hover:bg-[#1E3E1A] text-white text-xs font-bold rounded-xl transition shadow-sm"
                >
                  Submit Consultation Reservation Proposal
                </button>
              </form>

            </div>

            {/* UPCOMING VISITS TABLE & ARCHIVES */}
            <div className="bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800">Your Appointment History</h3>
                <button 
                  onClick={loadDashboardData}
                  className="p-1 text-slate-400 hover:text-[#2D5A27] transition"
                  title="Reload History"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>

              {appointments.length > 0 ? (
                <div className="divide-y divide-[#F0F5F0] space-y-4">
                  {appointments.map((apt) => (
                    <div key={apt.id} className="pt-4 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-bold text-slate-800">{apt.doctorName}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F1E8] text-[#2D5A27]">
                            {apt.departmentName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center space-x-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{apt.date} • {apt.time}</span>
                        </p>
                        <p className="text-xs text-slate-400 italic">
                          Reason: {apt.reason}
                        </p>
                      </div>

                      <div className="flex items-center space-x-3">
                        {/* Status styling */}
                        {apt.status === 'approved' && (
                          <span className="text-[10px] font-bold px-2 py-1 rounded bg-emerald-50 text-emerald-700 uppercase tracking-widest border border-emerald-100">
                            Approved
                          </span>
                        )}
                        {apt.status === 'pending' && (
                          <span className="text-[10px] font-bold px-2 py-1 rounded bg-amber-50 text-amber-700 uppercase tracking-widest border border-amber-100">
                            Pending
                          </span>
                        )}
                        {apt.status === 'completed' && (
                          <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-50 text-slate-500 uppercase tracking-widest border border-slate-100">
                            Completed
                          </span>
                        )}
                        {apt.status === 'cancelled' && (
                          <span className="text-[10px] font-bold px-2 py-1 rounded bg-rose-50 text-rose-600 uppercase tracking-widest line-through">
                            Cancelled
                          </span>
                        )}

                        {/* Cancellation trigger button */}
                        {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleCancelAppointment(apt.id)}
                            className="p-1.5 hover:text-rose-600 rounded bg-slate-50 hover:bg-rose-50 transition border border-slate-100 hover:border-rose-200"
                            title="Cancel Appointment Session"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-slate-400 text-xs">
                  <p>You do not have any registered scheduled medical sessions on plan as of yet.</p>
                  <p className="mt-2 text-[#2D5A27] font-semibold cursor-pointer" onClick={() => onNavigateToTab('home')}>
                    Click to browse doctors listing and make a reservation
                  </p>
                </div>
              )}

            </div>

          </div>

          {/* RIGHT AREA: MEDICAL REPORTS VAULT & FILE DROPS */}
          <div className="lg:col-span-5 space-y-6" id="dashboard-reports-column">
            
            {/* FILE UPLOAD DRAG BOX */}
            <div className="bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center justify-between">
                <span>Upload Clinical Documents</span>
                <span className="text-[10px] text-slate-400 capitalize font-bold">Secure Vault Node</span>
              </h3>

              <form onSubmit={handleUploadSubmit} className="space-y-4">
                
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Document / Report Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lipids Panel, Blood Screening, ECG Scan"
                    value={reportName}
                    onChange={(e) => setReportName(e.target.value)}
                    className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 text-slate-800 placeholder-slate-400 outline-none focus:border-[#2D5A27] transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Brief Overview / Description</label>
                  <input
                    type="text"
                    placeholder="Optional details, e.g. Lab corp Seattle outpatient clinic"
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                    className="w-full text-xs rounded-xl border border-[#E0E8E0] p-2.5 text-slate-800 placeholder-slate-400 outline-none focus:border-[#2D5A27] transition"
                  />
                </div>

                {/* Aesthetic DRAG DROP Zone */}
                <div 
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition cursor-pointer flex flex-col items-center justify-center space-y-2 ${
                    dragActive 
                      ? 'border-[#2D5A27] bg-[#F0F5F0]' 
                      : 'border-[#CFDFCF] bg-[#F4F7F4]/40 hover:bg-[#F4F7F4]/80'
                  }`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('report-file-picker')?.click()}
                >
                  <input
                    id="report-file-picker"
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={handleFileInput}
                  />

                  <Upload className="h-8 w-8 text-[#2D5A27] mb-1" />

                  {uploadedFile ? (
                    <div className="text-xs bg-white p-2 rounded-lg shadow-sm max-w-full">
                      <p className="font-bold text-slate-800 truncate">{uploadedFile.name}</p>
                      <p className="text-[10px] text-slate-400">{uploadedFile.size} • Ready for registry</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-bold text-slate-700">Drag or click to choose clinical file</p>
                      <p className="text-[9px] text-slate-400 uppercase tracking-wide mt-1">Accepts PDF, JPG, PNG up to 10MB</p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={actionLoading || !uploadedFile}
                  className="w-full py-2.5 bg-[#2D5A27] hover:bg-[#1E3E1A] text-white text-xs font-bold rounded-xl transition disabled:opacity-50 shadow-sm"
                >
                  Encrypt and File Upload To Server
                </button>

              </form>
            </div>

            {/* RECENT UPLOADED REPORTS CATALOG */}
            <div className="bg-white border border-[#E0E8E0] rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-3">Enrolled Clinical Records Vault ({reports.length})</h3>
              
              {reports.length > 0 ? (
                <div className="space-y-4">
                  {reports.map((rep) => (
                    <div key={rep.id} className="p-3 bg-[#F9FAF9] border border-[#EDF2ED] rounded-xl flex items-start space-x-3 text-xs">
                      <div className="p-2.5 rounded bg-white border border-slate-200">
                        <FileText className="h-5 w-5 text-emerald-700 shrink-0" />
                      </div>
                      
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-slate-800 truncate">{rep.reportName}</p>
                          <span className="text-[9px] text-[#2D5A27] bg-[#E8F1E8] font-bold px-1.5 py-0.5 rounded">
                            {rep.fileSize}
                          </span>
                        </div>
                        <p className="text-slate-500 leading-relaxed max-h-12 overflow-hidden truncate">
                          {rep.description}
                        </p>
                        <p className="text-[9px] text-slate-400">
                          Filed on: {rep.uploadDate} • Ref: {rep.fileName}
                        </p>

                        {/* Admin Notes/Remarks area */}
                        {rep.doctorNotes ? (
                          <div className="mt-3 p-2 border-l-2 border-[#2D5A27] bg-[#F0F5F0] text-[10px] text-slate-600 rounded">
                            <span className="font-bold text-[#1B301B] uppercase tracking-wider block mb-0.5">Clinical Advisor Notes:</span>
                            <p>{rep.doctorNotes}</p>
                          </div>
                        ) : (
                          <div className="mt-3 p-1.5 bg-slate-50 text-[10px] text-slate-400 rounded">
                            <span>Pending doctor assessment & clinical summary notes.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-slate-400 text-xs text-left">
                  <p>No medical file attachments are logged in your private clinical vaults.</p>
                  <p className="mt-1 text-[10px]">Use the upload form above to index diagnosis logs.</p>
                </div>
              )}

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
