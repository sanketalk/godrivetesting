'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { User, LogOut, Shield, Menu, X, Key, Star } from 'lucide-react';
import { db, UserProfile } from '../utils/mockDb';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // Initialize DB
    db.init();
    setCurrentUser(db.getCurrentUser());

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Listen for login/logout events across components
  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(db.getCurrentUser());
    };
    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) return;

    const user = db.login(loginEmail.trim().toLowerCase());
    setCurrentUser(user);
    setIsLoginModalOpen(false);
    setLoginEmail('');
    
    // Trigger auth change event
    window.dispatchEvent(new Event('auth-change'));
    
    if (user?.role === 'Admin') {
      router.push('/admin');
    } else {
      router.push('/dashboard');
    }
  };

  const handleLogout = () => {
    db.logout();
    setCurrentUser(null);
    window.dispatchEvent(new Event('auth-change'));
    router.push('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'View Fleet', path: '/cars' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass-panel py-3 shadow-lg border-b border-white/10'
            : 'bg-transparent py-5 border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white flex items-center justify-center border border-white/10 group-hover:border-primary/50 transition-colors shadow-[0_0_15px_rgba(0,240,255,0.15)] group-hover:shadow-[0_0_25px_rgba(0,240,255,0.4)]">
                <img 
                  src="/logo.jpg" 
                  alt="Go Drive Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-sans font-black text-xl tracking-wider text-white group-hover:text-primary transition-colors">
                  GO DRIVE
                </span>
                <span className="text-[10px] tracking-widest text-slate-400 font-mono -mt-1">
                  KOLKATA
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`text-sm font-medium tracking-wide transition-colors hover:text-primary ${
                    pathname === link.path ? 'text-primary font-semibold' : 'text-slate-300'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* User CTAs */}
            <div className="hidden md:flex items-center gap-4">
              {currentUser ? (
                <div className="flex items-center gap-4">
                  <Link
                    href={currentUser.role === 'Admin' ? '/admin' : '/dashboard'}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 hover:border-primary/50 transition-all"
                  >
                    {currentUser.role === 'Admin' ? (
                      <Shield className="w-4 h-4 text-accent" />
                    ) : (
                      <User className="w-4 h-4 text-primary" />
                    )}
                    <span>{currentUser.name}</span>
                    {currentUser.role === 'Customer' && (
                      <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-semibold border border-primary/20 flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-primary" /> {currentUser.tier}
                      </span>
                    )}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="px-5 py-2.5 text-sm font-medium rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.25)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] hover:scale-105 transition-all cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-panel border-b border-white/10 mt-3 py-4 px-6 animate-fadeIn">
            <nav className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-medium py-1 transition-colors ${
                    pathname === link.path ? 'text-primary' : 'text-slate-300'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <hr className="border-white/10 my-2" />

              {currentUser ? (
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-slate-400 flex items-center gap-2">
                    {currentUser.role === 'Admin' ? <Shield className="w-4 h-4 text-accent" /> : <User className="w-4 h-4 text-primary" />}
                    <span>Logged in as <strong>{currentUser.name}</strong> ({currentUser.role})</span>
                  </div>
                  <Link
                    href={currentUser.role === 'Admin' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex justify-center items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    Go to Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="flex justify-center items-center gap-2 px-4 py-2.5 rounded-lg bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsLoginModalOpen(true);
                  }}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-medium shadow-[0_0_15px_rgba(0,240,255,0.25)] cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md p-8 rounded-2xl glass-panel border border-white/10 shadow-[0_0_50px_rgba(0,240,255,0.1)] animate-scaleUp">
            {/* Close Button */}
            <button
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Logo */}
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-white flex items-center justify-center border border-white/10 shadow-[0_0_20px_rgba(0,240,255,0.2)] mx-auto mb-3">
                <img 
                  src="/logo.jpg" 
                  alt="Go Drive Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-bold text-white">Welcome back to Go Drive</h3>
              <p className="text-xs text-slate-400 mt-1">Sign in to book luxury rides and manage rentals</p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-mono tracking-wider text-slate-400 mb-2 uppercase">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. biki@godrive.in"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                />
              </div>

              <div className="bg-slate-950/60 rounded-xl p-3.5 border border-white/5 text-[11px] leading-relaxed text-slate-400 flex items-start gap-2.5">
                <Key className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-300">Quick Test Credentials:</p>
                  <p className="mt-1">• Admin Access: <strong className="text-accent cursor-pointer" onClick={() => setLoginEmail('admin@godrive.in')}>admin@godrive.in</strong></p>
                  <p>• Customer Access: <strong className="text-primary cursor-pointer" onClick={() => setLoginEmail('biki@godrive.in')}>biki@godrive.in</strong></p>
                  <p className="mt-0.5">*(No password needed. Simply enter the email to sign in!)*</p>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-semibold shadow-[0_0_15px_rgba(0,240,255,0.25)] hover:shadow-[0_0_25px_rgba(0,240,255,0.45)] hover:scale-[1.02] transition-all cursor-pointer"
              >
                Continue with Passwordless Sign In
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
