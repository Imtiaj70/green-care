import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Admin from './components/Admin';
import { api, clearSession, getSessionUser } from './lib/api';
import { Doctor, User } from './types';
import { DEPARTMENTS } from './data/staticData';
import { Heart, ShieldAlert, Sparkles, BookOpen, Stethoscope, Briefcase, HelpCircle, GraduationCap } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Load doctors dynamic list from backend databases
  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const docList = await api.getDoctors();
      setDoctors(docList);
    } catch (err) {
      console.error('Failed to query clinical roster database:', err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  // Re-verify existing valid sessions on screen load
  const verifySession = async () => {
    const localUser = getSessionUser();
    if (localUser) {
      setCurrentUser(localUser);
      try {
        // Ping backend to confirm token is not expired
        const verifiedUser = await api.me();
        setCurrentUser(verifiedUser);
      } catch (err) {
        console.warn('Session expired or unauthorized. Re-routing.', err);
        setCurrentUser(null);
        clearSession();
      }
    }
  };

  useEffect(() => {
    verifySession();
    fetchDoctors();
  }, []);

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setCurrentTab('admin');
    } else {
      setCurrentTab('dashboard');
    }
  };

  const handleLogout = () => {
    clearSession();
    setCurrentUser(null);
    setCurrentTab('home');
  };

  // When patient triggers booking on Home or Doctors list
  const handleBookFromHome = (doctor: Doctor) => {
    if (!currentUser) {
      // Smoothly redirect to auth tab and save alert
      alert(`Please authorize your profile node to register consultations scheduling with ${doctor.name}.`);
      setCurrentTab('auth');
    } else {
      // Re-route to standard scheduler portal dashboard
      setCurrentTab('dashboard');
      // Look for selection triggers or pre-fills
    }
  };

  return (
    <div className="bg-[#F4F7F4] text-[#2D3A2D] font-sans min-h-screen flex flex-col justify-between" id="applet-viewport">
      
      {/* 1. NAVBAR HEADER */}
      <Navbar
        currentUser={currentUser}
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onLogout={handleLogout}
      />

      {/* 2. BODY VIEWS ROUTER */}
      <main className="flex-1 w-full" id="root-viewport-routing">
        
        {currentTab === 'home' && (
          <Home
            doctors={doctors}
            currentUser={currentUser}
            onBookAppointment={handleBookFromHome}
            onNavigateToTab={setCurrentTab}
          />
        )}

        {currentTab === 'departments' && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12" id="expanded-departments-view">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="inline-flex items-center space-x-1.5 rounded-full bg-[#E8F1E8] px-3 py-1.5 text-xs font-semibold text-[#2D5A27] border border-[#CFDFCF]">
                <Heart className="h-4 w-4 text-[#2D5A27] fill-[#2D5A27]" />
                <span>GreenCare Specializations</span>
              </span>
              <h2 className="text-4xl font-extrabold tracking-tight text-[#1B301B]">
                Medical Specialists Compartments
              </h2>
              <p className="text-slate-600 font-medium text-sm">
                Each clinical department operates with dedicated laboratories, certified senior consultants, and dynamic post-operative diagnostics programs.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {DEPARTMENTS.map((dept) => {
                // Count available doctors in this dept
                const deptDocCount = doctors.filter(d => d.departmentId === dept.id).length;
                return (
                  <div
                    key={dept.id}
                    className="bg-white rounded-2xl border border-[#E0E8E0] overflow-hidden shadow-sm hover:shadow-md transition duration-300"
                  >
                    <div className="h-48 relative">
                      <img
                        src={dept.image}
                        alt={dept.name}
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                      <div className="absolute bottom-4 left-4 text-white">
                        <span className="text-[10px] uppercase font-bold tracking-widest bg-[#2D5A27] text-white px-2 py-0.5 rounded">
                          {dept.id} Node
                        </span>
                        <h4 className="text-lg font-bold mt-1">{dept.name}</h4>
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {dept.description}
                      </p>

                      <div className="pt-4 border-t border-[#F0F5F0] flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          {deptDocCount} Rostered Officers
                        </span>
                        <button
                          onClick={() => {
                            setCurrentTab('home');
                            // Delay slightly to allow catalog selection scroll
                            setTimeout(() => {
                              const el = document.getElementById('doctor-catalog-section');
                              if (el) el.scrollIntoView({ behavior: 'smooth' });
                            }, 100);
                          }}
                          className="text-xs font-bold text-[#2D5A27] hover:text-[#1E3E1A] inline-flex items-center gap-1 hover:underline"
                        >
                          <span>View Clinicians</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {currentTab === 'doctors' && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12" id="expanded-doctors-view">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="inline-flex items-center space-x-1.5 rounded-full bg-[#E8F1E8] px-3 py-1.5 text-xs font-semibold text-[#2D5A27]">
                <Stethoscope className="h-4 w-4 text-[#2D5A27]" />
                <span>Specialists Board Roster</span>
              </span>
              <h2 className="text-4xl font-extrabold tracking-tight text-[#1B301B]">
                Pioneering Practitioners
              </h2>
              <p className="text-slate-600 font-medium text-sm">
                Review extensive clinical history, active shift availability, and book digital appointments directly.
              </p>
            </div>

            {loadingDoctors ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-[#E0E8E0]">
                <div className="h-8 w-8 animate-spin border-4 border-[#2D5A27] border-t-transparent rounded-full mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Retrieving Officer Directories...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {doctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-2xl border border-[#E0E8E0] p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={doc.image}
                          alt={doc.name}
                          className="h-16 w-16 rounded-full object-cover border border-[#CFDFCF]"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <span className="text-[10px] font-bold text-[#2D5A27] uppercase tracking-wider block">
                            {DEPARTMENTS.find(d => d.id === doc.departmentId)?.name || 'General Clinic'}
                          </span>
                          <h4 className="font-bold text-slate-800 text-base leading-tight mt-0.5">{doc.name}</h4>
                          <p className="text-xs font-semibold text-slate-500">{doc.specialty}</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed italic">
                        "{doc.bio}"
                      </p>

                      <div className="pt-3 border-t border-[#F0F5F0] space-y-1 text-slate-500 text-[11px]">
                        <div className="flex justify-between">
                          <span className="font-semibold text-slate-400">Regular Shift:</span>
                          <span className="text-slate-700">{doc.hours}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold text-slate-400">Available Days:</span>
                          <span className="text-slate-700 truncate max-w-[150px]">{doc.availability.join(', ')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold text-slate-400">Email Address:</span>
                          <span className="text-slate-700 truncate">{doc.email}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBookFromHome(doc)}
                      className="w-full mt-6 py-2 bg-[#2D5A27] text-white font-bold rounded-xl text-xs uppercase tracking-wider hover:bg-[#1E3E1A] transition"
                    >
                      Process Reservation Request
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentTab === 'dashboard' && (
          currentUser ? (
            <Dashboard
              currentUser={currentUser}
              doctors={doctors}
              onNavigateToTab={setCurrentTab}
            />
          ) : (
            <Auth onAuthSuccess={handleAuthSuccess} />
          )
        )}

        {currentTab === 'admin' && (
          currentUser?.role === 'admin' ? (
            <Admin
              doctors={doctors}
              onDoctorsListChange={fetchDoctors}
            />
          ) : (
            <div className="max-w-md mx-auto text-center py-20 space-y-4 px-4" id="admin-forbidden-view">
              <div className="h-12 w-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Administrator Access Restrictions</h3>
              <p className="text-xs text-slate-500">
                You must sign in with verified administration credentials or select the sandbox Admin Preset login down below.
              </p>
              <button
                onClick={() => setCurrentTab('auth')}
                className="px-4 py-2 bg-slate-800 text-white font-bold text-xs rounded-xl"
              >
                Go to Authentication Center
              </button>
            </div>
          )
        )}

        {currentTab === 'auth' && (
          <Auth onAuthSuccess={handleAuthSuccess} />
        )}

      </main>

      {/* 3. FOOTER ACCENT */}
      <footer className="border-t border-[#E0E8E0] bg-white py-6" id="applet-footer">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
            <span>GreenCare Portals • Sandbox Database Active</span>
          </div>
          <p className="text-[10px] text-slate-400">
            © 2026 GreenCare Hospital Campus Seattle WA. Secured encryption vaults enabled. Powered by Antigravity engine.
          </p>
        </div>
      </footer>

    </div>
  );
}
