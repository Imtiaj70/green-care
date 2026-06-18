import { useState } from 'react';
import { LogIn, LogOut, ShieldAlert, User, CalendarDays, KeyRound, Building, Heart, Menu, X } from 'lucide-react';
import { User as UserType } from '../types';

interface NavbarProps {
  currentUser: UserType | null;
  currentTab: string;
  onTabChange: (newTab: string) => void;
  onLogout: () => void;
}

export default function Navbar({ currentUser, currentTab, onTabChange, onLogout }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Auto-closing mobile menu on navigation
  const handleNavigation = (tab: string) => {
    onTabChange(tab);
    setIsOpen(false);
  };

  const handleLogoutAction = () => {
    onLogout();
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-100 bg-white/95 backdrop-blur-md shadow-sm" id="header-nav">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and Brand */}
        <div 
          onClick={() => handleNavigation('home')} 
          className="flex cursor-pointer items-center space-x-2 transition hover:opacity-95"
          id="brand-logo"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-200">
            <Heart className="h-5 w-5 fill-white" />
          </div>
          <div>
            <span className="font-sans text-base sm:text-lg font-bold tracking-tight text-slate-800">GreenCare</span>
            <span className="ml-1 text-[10px] sm:text-xs font-semibold tracking-widest text-emerald-600 uppercase">Hospital</span>
          </div>
        </div>

        {/* Desktop View Navigation Actions (hidden on lg and below) */}
        <nav className="hidden lg:flex items-center space-x-1" id="main-nav-links-desktop">
          <button
            onClick={() => handleNavigation('home')}
            id="nav-home"
            className={`px-3 py-2 text-xs xl:text-sm font-medium rounded-lg transition-transform hover:scale-[1.02] ${
              currentTab === 'home' 
                ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => handleNavigation('departments')}
            id="nav-departments"
            className={`px-3 py-2 text-xs xl:text-sm font-medium rounded-lg transition-transform hover:scale-[1.02] ${
              currentTab === 'departments' 
                ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'
            }`}
          >
            Departments
          </button>
          <button
            onClick={() => handleNavigation('doctors')}
            id="nav-doctors"
            className={`px-3 py-2 text-xs xl:text-sm font-medium rounded-lg transition-transform hover:scale-[1.02] ${
              currentTab === 'doctors' 
                ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'
            }`}
          >
            Doctors Team
          </button>

          {currentUser?.role === 'patient' && (
            <button
              onClick={() => handleNavigation('dashboard')}
              id="nav-dashboard"
              className={`flex items-center space-x-1 px-3 py-2 text-xs xl:text-sm font-medium rounded-lg transition-transform hover:scale-[1.02] ${
                currentTab === 'dashboard'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              <span>Patient Portal</span>
            </button>
          )}

          {currentUser?.role === 'admin' && (
            <button
              onClick={() => handleNavigation('admin')}
              id="nav-admin"
              className={`flex items-center space-x-1 px-3 py-2 text-xs xl:text-sm font-medium rounded-lg transition-transform hover:scale-[1.02] ${
                currentTab === 'admin'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'
              }`}
            >
              <KeyRound className="h-4 w-4 text-emerald-600" />
              <span>Admin Board</span>
            </button>
          )}
        </nav>

        {/* Identity & Portal Actions & Hamburger toggle button */}
        <div className="flex items-center space-x-2 sm:space-x-4" id="profile-controls">
          
          {/* Preset Profile Widget (Desktop/Tablet) */}
          {currentUser && (
            <div className="hidden md:flex items-center space-x-2">
              <div className="flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-800 leading-tight block max-w-[120px] truncate">{currentUser.name}</span>
                <span className="text-[10px] text-slate-400 capitalize leading-none">{currentUser.role} Account</span>
              </div>
              
              <div 
                onClick={() => handleNavigation(currentUser.role === 'admin' ? 'admin' : 'dashboard')}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors hover:bg-emerald-200"
                title="Go to Portal Dashboard"
              >
                {currentUser.role === 'admin' ? (
                  <ShieldAlert className="h-4 w-4" />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </div>
            </div>
          )}

          {/* Login/Logout Button for Large & Medium Screens */}
          <div className="hidden sm:block">
            {currentUser ? (
              <button
                onClick={handleLogoutAction}
                id="btn-logout"
                className="flex items-center space-x-1 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-600 text-xs font-semibold hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            ) : (
              <button
                onClick={() => handleNavigation('auth')}
                id="btn-nav-login"
                className="flex items-center space-x-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-700 hover:shadow-lg active:scale-95 whitespace-nowrap"
              >
                <LogIn className="h-4.5 w-4.5" />
                <span>Portal Access</span>
              </button>
            )}
          </div>

          {/* HAMBURGER TOGGLE BUTTON FOR MOBILE / TABLET (< lg) */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-emerald-600 transition active:scale-90 lg:hidden"
            aria-label="Toggle navigation menu"
            id="nav-hamburger-toggle"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

      </div>

      {/* MOBILE & TABLET DRAWER OVERLAY (animated height dropdown block for custom smoothness) */}
      <div 
        className={`lg:hidden w-full border-t border-emerald-50 bg-white overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-[450px] opacity-100 py-4 shadow-lg' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
        id="mobile-navigation-dropdown"
      >
        <div className="px-4 space-y-2">
          <button
            onClick={() => handleNavigation('home')}
            className={`w-full text-left px-4 py-2.5 text-xs font-bold rounded-lg transition-colors flex items-center ${
              currentTab === 'home' 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-emerald-600'
            }`}
          >
            Home View
          </button>
          
          <button
            onClick={() => handleNavigation('departments')}
            className={`w-full text-left px-4 py-2.5 text-xs font-bold rounded-lg transition-colors flex items-center ${
              currentTab === 'departments' 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-emerald-600'
            }`}
          >
            Clinical Departments
          </button>

          <button
            onClick={() => handleNavigation('doctors')}
            className={`w-full text-left px-4 py-2.5 text-xs font-bold rounded-lg transition-colors flex items-center ${
              currentTab === 'doctors' 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-emerald-600'
            }`}
          >
            Doctors Directory
          </button>

          {currentUser?.role === 'patient' && (
            <button
              onClick={() => handleNavigation('dashboard')}
              className={`w-full text-left px-4 py-2.5 text-xs font-bold rounded-lg transition-colors flex items-center ${
                currentTab === 'dashboard' 
                  ? 'bg-emerald-50 text-emerald-700' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CalendarDays className="h-4 w-4 mr-2 text-emerald-600" />
              <span>Patient Portal</span>
            </button>
          )}

          {currentUser?.role === 'admin' && (
            <button
              onClick={() => handleNavigation('admin')}
              className={`w-full text-left px-4 py-2.5 text-xs font-bold rounded-lg transition-colors flex items-center ${
                currentTab === 'admin' 
                  ? 'bg-emerald-50 text-emerald-700' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <KeyRound className="h-4 w-4 mr-2 text-emerald-600" />
              <span>Admin Board</span>
            </button>
          )}

          {/* User Profile spec for Small screen sizes */}
          {currentUser && (
            <div className="pt-3 mt-3 border-t border-[#F0F5F0] px-4 pb-2">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Signed In As</p>
              <p className="text-xs font-bold text-slate-800 mt-1 truncate">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 capitalize">{currentUser.role} Control Node</p>
            </div>
          )}

          {/* Action LogIn / LogOut section */}
          <div className="pt-3 border-t border-[#F0F5F0] flex flex-col gap-2">
            {currentUser ? (
              <button
                onClick={handleLogoutAction}
                className="w-full flex items-center justify-center space-x-2 rounded-xl border border-rose-100 bg-rose-50/50 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 active:scale-95 transition"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout Portal</span>
              </button>
            ) : (
              <button
                onClick={() => handleNavigation('auth')}
                className="w-full flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 hover:shadow shadow-emerald-100 active:scale-95 transition"
              >
                <LogIn className="h-4" />
                <span>Access Health Portal</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
