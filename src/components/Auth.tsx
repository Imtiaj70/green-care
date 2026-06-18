import React, { useState } from 'react';
import { api } from '../lib/api';
import { User } from '../types';
import { CircleAlert, HelpCircle, Loader2, Sparkles, UserCheck } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
  initialRole?: 'patient' | 'admin';
}

export default function Auth({ onAuthSuccess, initialRole = 'patient' }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'patient' | 'admin'>(initialRole);
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (isLogin) {
        const user = await api.login({ email, password });
        setSuccessMsg(`Welcome back, ${user.name}!`);
        setTimeout(() => {
          onAuthSuccess(user);
        }, 800);
      } else {
        const user = await api.register({
          name,
          email,
          password,
          phone,
          dob,
          bloodGroup,
          role: 'patient'
        });
        setSuccessMsg(`Account created successfully! Welcome, ${user.name}.`);
        setTimeout(() => {
          onAuthSuccess(user);
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error. Please check your medical credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Preset demo login for immediate evaluation by clinical reviewers
  const handleDemoPreset = async () => {
    setError(null);
    setLoading(true);
    try {
      const demoEmail = 'patient@greencare.org';
      const demoPass = 'password';
      const user = await api.login({ email: demoEmail, password: demoPass });
      setSuccessMsg(`Signed in with Demo Patient diagnostics account!`);
      setTimeout(() => {
        onAuthSuccess(user);
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Preset authorization server offline.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8 bg-[#F4F7F4]" id="auth-panel">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E0E8E0] bg-white shadow-xl transition-all" id="auth-form-card">
        
        {/* Banner with modern Natural tone */}
        <div className="bg-gradient-to-r from-[#2D5A27] to-[#3E7D3E] p-6 text-white text-center relative" id="auth-banner">
          <div className="absolute right-4 top-4 opacity-15">
            <Sparkles className="h-10 w-10 text-white fill-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">GreenCare Health Portal</h2>
          <p className="text-xs text-emerald-100/90 mt-1.5 font-medium">
            {isLogin ? 'Access your synchronized medical profile and scheduled consulting visits' : 'Create a secure record database account'}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F0F5F0] p-1 text-slate-600 relative" id="auth-switcher">
            <button
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`rounded-lg py-2 text-xs font-bold transition-all ${
                isLogin ? 'bg-white text-[#2D5A27] shadow-sm' : 'hover:text-[#2D5A27]'
              }`}
            >
              Sign In To Portal
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`rounded-lg py-2 text-xs font-bold transition-all ${
                !isLogin ? 'bg-white text-[#2D5A27] shadow-sm' : 'hover:text-[#2D5A27]'
              }`}
            >
              Register Patient Account
            </button>
          </div>

          {/* Feedback alerts */}
          {error && (
            <div className="flex items-start space-x-2 rounded-xl bg-rose-50 p-4 font-sans text-xs text-rose-800 border border-rose-100" id="auth-error-block">
              <CircleAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Portal Access Denied</p>
                <p className="mt-0.5 opacity-90">{error}</p>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start space-x-2 rounded-xl bg-emerald-50 p-4 text-xs text-[#2D5A27] border border-[#CFDFCF]" id="auth-success-block">
              <UserCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Credential Authorized</p>
                <p className="mt-0.5 opacity-90">{successMsg}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" id="auth-action-form">
            
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-bold tracking-wide uppercase text-slate-500">Full Patient Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E8E0] px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#2D5A27] focus:ring-1 focus:ring-[#2D5A27] outline-none transition"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold tracking-wide uppercase text-slate-500">Email Address</label>
              <input
                type="email"
                required
                placeholder="e.g. patient@greencare.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E0E8E0] px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#2D5A27] focus:ring-1 focus:ring-[#2D5A27] outline-none transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold tracking-wide uppercase text-slate-500">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E0E8E0] px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#2D5A27] focus:ring-1 focus:ring-[#2D5A27] outline-none transition"
              />
            </div>

            {!isLogin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold tracking-wide uppercase text-slate-500">Mobile Phone</label>
                  <input
                    type="tel"
                    placeholder="e.g. +1 (555) 124-5821"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#E0E8E0] px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#2D5A27] transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold tracking-wide uppercase text-slate-500">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-xl border border-[#E0E8E0] px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#2D5A27] transition"
                  />
                </div>
              </div>
            )}

            {!isLogin && (
              <div className="space-y-1" id="auth-blood-group-container">
                <label className="text-xs font-bold tracking-wide uppercase text-slate-500">Blood Index</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E8E0] px-3 py-2 text-sm bg-white text-slate-800 outline-none focus:border-[#2D5A27] transition"
                >
                  <option value="A+">A Positive (A+)</option>
                  <option value="A-">A Negative (A-)</option>
                  <option value="B+">B Positive (B+)</option>
                  <option value="B-">B Negative (B-)</option>
                  <option value="AB+">AB Positive (AB+)</option>
                  <option value="AB-">AB Negative (AB-)</option>
                  <option value="O+">O Positive (O+)</option>
                  <option value="O-">O Negative (O-)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              id="btn-auth-submit"
              className="w-full flex items-center justify-center space-x-2 rounded-xl bg-[#2D5A27] py-3 text-sm font-bold text-white shadow-md shadow-emerald-100 hover:bg-[#1E3E1A] transition disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing clinical checks...</span>
                </>
              ) : (
                <span>{isLogin ? 'Sign In To Account' : 'Complete Patient registration'}</span>
              )}
            </button>
          </form>

          {/* Quick Sandbox Demoplates Switcher */}
          <div className="pt-6 border-t border-[#E0E8E0]" id="demo-quickswitch">
            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 text-center mb-3 flex items-center justify-center gap-1">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Sandbox Demoplate (Zero Password setup)</span>
            </p>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleDemoPreset}
                className="w-full rounded-xl border border-[#CFDFCF] bg-[#F0F5F0] py-2.5 text-xs font-bold text-[#20401C] hover:bg-[#E2ECE2] transition-transform active:scale-[0.98]"
              >
                Sign In as Demo Patient
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
