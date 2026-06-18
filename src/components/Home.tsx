import React, { useState, useMemo } from 'react';
import { Search, Heart, MapPin, Phone, Star, ShieldCheck, Award, Smile, Clock, Sparkles } from 'lucide-react';
import { DEPARTMENTS } from '../data/staticData';
import { Doctor } from '../types';

interface HomeProps {
  doctors: Doctor[];
  currentUser: any;
  onBookAppointment: (doctor: Doctor) => void;
  onNavigateToTab: (tab: string) => void;
}

export default function Home({ doctors, currentUser, onBookAppointment, onNavigateToTab }: HomeProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<string>('all');

  // Stats for the clinic
  const stats = [
    { label: 'Specialists', value: '45+', desc: 'Board certified', icon: ShieldCheck, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Patient Reviews', value: '18k+', desc: '98.9% Happy rating', icon: Smile, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Expert Years', value: '25+', desc: 'Clinical legacy', icon: Award, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Clinical Beds', value: '250+', desc: 'State-of-the-art', icon: Heart, color: 'text-emerald-600 bg-emerald-50' }
  ];

  // Filtering doctors list based on search term and department
  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            doc.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            doc.bio.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = selectedDeptId === 'all' || doc.departmentId === selectedDeptId;
      return matchesSearch && matchesDept;
    });
  }, [doctors, searchTerm, selectedDeptId]);

  // Retrieve department names for aesthetic badge displays
  const getDeptName = (id: string) => {
    return DEPARTMENTS.find(d => d.id === id)?.name || 'General';
  };

  return (
    <div className="bg-slate-50 min-h-screen" id="home-view-container">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-white py-10 sm:py-16 lg:py-20" id="home-hero">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-emerald-50/40 lg:block rounded-l-[120px] -z-10" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
            
            <div className="space-y-4 sm:space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 border border-emerald-100 mx-auto lg:mx-0">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600 fill-emerald-600" />
                <span>Next-Generation Healthcare Services</span>
              </div>
              
              <h1 className="text-[clamp(1.75rem,5vw,3.25rem)] font-extrabold tracking-tight text-slate-900 font-sans leading-tight">
                Where clinical <span className="text-emerald-600">precision</span> <br className="hidden sm:inline" /> meets compassionate care.
              </h1>
              
              <p className="text-sm sm:text-base md:text-lg text-slate-600 max-w-lg mx-auto lg:mx-0">
                GreenCare offers world-class medical facilities and pioneering consulting specialists, helping you schedule seamless healthcare programs anytime, anywhere.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <a
                  href="#doctor-catalog-section"
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700 hover:shadow-xl active:scale-[0.98]"
                >
                  Schedule Appointment
                </a>
                <button
                  onClick={() => onNavigateToTab('departments')}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-slate-700 transition hover:bg-slate-50 hover:text-emerald-600"
                >
                  Explore Departments
                </button>
              </div>

              {/* Service bullet points */}
              <div className="pt-2 sm:pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-medium text-slate-600 text-left max-w-md mx-auto lg:mx-0">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>24/7 ICU & Trauma Care</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>Interactive Patient Portal</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>Same-Day Scheduled Scanning</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>Secured Medical Records Vault</span>
                </div>
              </div>
            </div>

            {/* Right side Image collage / graphic */}
            <div className="relative flex justify-center w-full">
              <div className="relative w-full max-w-md h-[260px] sm:h-[350px] md:h-[400px]">
                {/* Visual Frame */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-400 opacity-10 blur-xl" />
                <img
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80"
                  alt="Modern Hospital Facility"
                  className="absolute inset-0 h-full w-full object-cover rounded-3xl border border-slate-100 shadow-2xl"
                  referrerPolicy="no-referrer"
                />
                
                {/* Embedded Floating Clinic Badge */}
                <div className="absolute -bottom-4 -left-4 rounded-xl bg-white p-3 shadow-lg border border-slate-50 max-w-[220px] hidden sm:block">
                  <div className="flex items-center space-x-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shrink-0">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">Virtual Consulting</h4>
                      <p className="text-[10px] text-slate-500 leading-none mt-0.5">Everyday 8AM - 10PM</p>
                    </div>
                  </div>
                </div>

                <div className="absolute -top-4 -right-4 rounded-xl bg-white p-2.5 shadow-lg border border-slate-50 hidden sm:block">
                  <div className="flex items-center space-x-1 text-[10px] font-bold text-slate-800">
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                    <span>4.9 Star Rating</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. STATS SECTION (BENTO ROW - COLLAPSES ON MOBILE) */}
      <section className="bg-slate-50 py-8 sm:py-12" id="home-stats">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((st, i) => (
              <div key={i} className="rounded-2xl border border-emerald-50 bg-white p-5 shadow-sm flex items-center space-x-4">
                <div className={`p-3 rounded-xl shrink-0 ${st.color}`}>
                  <st.icon className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">{st.value}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mt-1">{st.label}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{st.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CLINICAL DEPARTMENTS COMPARTMENTS */}
      <section className="py-12 sm:py-16 bg-white" id="home-departments-catalog">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-2 mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
              Our Advanced Medical Specialist Departments
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              GreenCare houses modern, highly secure laboratories and clinical compartments designed to provide meticulous therapeutic plans.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {DEPARTMENTS.map((dept) => (
              <div
                key={dept.id}
                onClick={() => {
                  setSelectedDeptId(dept.id);
                  const el = document.getElementById('doctor-catalog-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`group cursor-pointer rounded-2xl border p-5 transition-all hover:shadow-md hover:border-emerald-200 ${
                  selectedDeptId === dept.id 
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-sm' 
                    : 'border-slate-100 bg-white'
                }`}
              >
                <div className="relative h-28 w-full rounded-lg overflow-hidden mb-4">
                  <img
                    src={dept.image}
                    alt={dept.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-slate-900/10" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-800 mb-1 group-hover:text-emerald-700 leading-tight">
                  {dept.name}
                </h3>
                <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed">
                  {dept.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CLINICIANS / DOCTOR CATALOG SECTION */}
      <section className="py-16" id="doctor-catalog-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Header & Catalog Filter Panel */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-10 gap-6">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
                Our Board-Certified Medical Officers
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Browse our team of top-tier practitioners, view availability schedules, and reserve private consultations instantly.
              </p>
            </div>

            {/* In-Catalog Live Search */}
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative flex-grow">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search doctors, clinical bios, specialty..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 w-full sm:w-64 transition"
                />
              </div>

              {/* Quick Dept Filter Selector */}
              <select
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              >
                <option value="all">All Departments</option>
                {DEPARTMENTS.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Catalog grid */}
          {filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  id={`doctor-card-${doc.id}`}
                  className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition duration-300 justify-between"
                >
                  <div>
                    <div className="flex items-start space-x-3.5">
                      <img
                        src={doc.image}
                        alt={doc.name}
                        className="h-16 w-16 min-w-16 rounded-full object-cover border-2 border-emerald-50 shadow-sm shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-1 min-w-0">
                        <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-800 border border-emerald-100 uppercase tracking-wider truncate">
                          {getDeptName(doc.departmentId)}
                        </span>
                        <h4 className="text-base font-bold text-slate-800 leading-tight truncate">{doc.name}</h4>
                        <p className="text-xs font-semibold text-emerald-700 truncate">{doc.specialty}</p>
                        
                        <div className="flex items-center space-x-1 flex-wrap">
                          <Star className="h-3 w-3 text-amber-400 fill-amber-400 shrink-0" />
                          <span className="text-xs font-bold text-slate-700">{doc.rating}</span>
                          <span className="text-[9px] text-slate-400 font-medium whitespace-nowrap">(Verified)</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-3 leading-relaxed line-clamp-3">
                      {doc.bio}
                    </p>

                    <div className="border-t border-slate-50 mt-3 pt-3 flex flex-col space-y-1.5 text-slate-500 text-xs text-left">
                      <div className="flex items-center space-x-2 min-w-0">
                        <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-600 truncate">{doc.hours}</span>
                      </div>
                      <div className="flex items-center space-x-2 min-w-0">
                        <CalendarDaysIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-600 truncate">{doc.availability.join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Booking Trigger */}
                  <div className="mt-4 pt-2">
                    <button
                      onClick={() => onBookAppointment(doc)}
                      id={`btn-book-${doc.id}`}
                      className="w-full flex items-center justify-center space-x-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-50 hover:bg-emerald-700 hover:shadow-lg active:scale-95 transition"
                    >
                      <span>Book Appointment</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
              <p className="text-slate-500 font-medium">No specialized clinical officers found matching filters.</p>
              <button
                onClick={() => { setSearchTerm(''); setSelectedDeptId('all'); }}
                className="mt-3 inline-flex items-center space-x-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
              >
                Clear catalogs filters
              </button>
            </div>
          )}

        </div>
      </section>

      {/* 5. LOCATION INFO FOOTER ACCENT */}
      <section className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800" id="home-locations">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">GreenCare Healthcare Campus</h4>
            <p className="text-xs leading-relaxed text-slate-400">
              A high-precision modular multi-specialty clinical infrastructure provider, offering dynamic digital scheduling workflows and direct access to personal medical vaults.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Campus Address</h4>
            <div className="space-y-2 text-xs">
              <p className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                <span>400 Emerald Plaza Medical Campus, Seattle, WA 98101</span>
              </p>
              <p className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                <span>+1 (555) 750-CARE (2273)</span>
              </p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Urgent Care Outpost</h4>
            <p className="text-xs text-slate-400">
              Primary emergency departments remain fully operational 24 hours a day, 7 days a week, with standby clinical experts and modular operating theaters.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}

// Inline Mini Indicator Icon for Calendar
function CalendarDaysIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}
