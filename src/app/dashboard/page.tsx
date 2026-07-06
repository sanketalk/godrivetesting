'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  User, Calendar, FileText, Heart, ShieldAlert, Award, X,
  Trash2, Upload, CheckCircle, RefreshCcw, LogOut, ArrowRight, Loader2, CreditCard
} from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import AiAssistant from '../../components/AiAssistant';
import { db, UserProfile, Booking, Vehicle } from '../../utils/mockDb';

export default function CustomerDashboard() {
  const router = useRouter();
  
  // Auth & DB states
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favoriteCars, setFavoriteCars] = useState<Vehicle[]>([]);
  const [activeTab, setActiveTab] = useState<'bookings' | 'kyc' | 'favorites' | 'profile'>('bookings');
  
  // Form states
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  
  // KYC Upload States
  const [licenseFile, setLicenseFile] = useState<string | null>(null);
  const [idFile, setIdFile] = useState<string | null>(null);
  const [kycSuccess, setKycSuccess] = useState(false);

  // Active Invoice View Modal
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);

  const loadDashboardData = () => {
    const currentUser = db.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setProfileName(currentUser.name);
      setProfilePhone(currentUser.phone);

      // Load bookings
      const userBookings = db.getBookingsByUser(currentUser.email);
      setBookings(userBookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // Load saved cars
      const allVehicles = db.getVehicles();
      const saved = allVehicles.filter(v => currentUser.savedCars.includes(v.id));
      setFavoriteCars(saved);
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    db.init();
    loadDashboardData();

    // Listen for auth change
    const handleAuthChange = () => {
      loadDashboardData();
    };
    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  const handleFileChange = (type: 'license' | 'id', file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'license') {
        setLicenseFile(reader.result as string);
      } else {
        setIdFile(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleKycUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const updatedUser: UserProfile = {
      ...user,
      kyc: {
        licenseUploaded: !!licenseFile || user.kyc.licenseUploaded,
        licenseUrl: licenseFile || user.kyc.licenseUrl,
        idUploaded: !!idFile || user.kyc.idUploaded,
        idUrl: idFile || user.kyc.idUrl,
        status: 'Pending Verification'
      }
    };

    db.saveUser(updatedUser);
    db.login(user.email); // re-cache in auth
    setUser(updatedUser);
    setKycSuccess(true);
    window.dispatchEvent(new Event('auth-change'));
    setTimeout(() => setKycSuccess(false), 3000);
  };

  const handleCancelBooking = (bookingId: string) => {
    const booking = db.getBookingById(bookingId);
    if (!booking) return;

    if (confirm('Are you sure you want to cancel this booking? Refund guidelines will apply.')) {
      const updatedBooking: Booking = {
        ...booking,
        status: 'Cancelled',
        paymentStatus: 'Refunded'
      };
      
      // Mark vehicle as Available again
      const vehicle = db.getVehicleById(booking.vehicleId);
      if (vehicle) {
        db.saveVehicle({ ...vehicle, availability: 'Available' });
      }

      db.saveBooking(updatedBooking);
      loadDashboardData();
    }
  };

  const handleRemoveFavorite = (carId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;

    const updatedUser: UserProfile = {
      ...user,
      savedCars: user.savedCars.filter(id => id !== carId)
    };

    db.saveUser(updatedUser);
    db.login(user.email);
    setUser(updatedUser);
    loadDashboardData();
    window.dispatchEvent(new Event('auth-change'));
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const updatedUser: UserProfile = {
      ...user,
      name: profileName,
      phone: profilePhone
    };

    db.saveUser(updatedUser);
    db.login(user.email);
    setUser(updatedUser);
    alert('Profile updated successfully!');
    window.dispatchEvent(new Event('auth-change'));
  };

  const handleMockSignIn = () => {
    db.login('biki@godrive.in');
    window.dispatchEvent(new Event('auth-change'));
  };

  const getPointsProgress = () => {
    if (!user) return 0;
    if (user.tier === 'Platinum') return 100;
    if (user.tier === 'Gold') return ((user.rewardPoints - 1500) / 1500) * 100;
    if (user.tier === 'Silver') return ((user.rewardPoints - 500) / 1000) * 100;
    return (user.rewardPoints / 500) * 100;
  };

  const getNextTier = () => {
    if (!user) return '';
    if (user.tier === 'Bronze') return 'Silver (500 pts)';
    if (user.tier === 'Silver') return 'Gold (1500 pts)';
    if (user.tier === 'Gold') return 'Platinum (3000 pts)';
    return 'Maxed Out';
  };

  if (!user) {
    return (
      <>
        <Header />
        <main className="flex-1 bg-[#020206] pt-32 pb-20 flex flex-col items-center justify-center min-h-[80vh] px-4">
          <div className="max-w-md w-full glass-panel border border-white/10 p-8 rounded-3xl text-center space-y-6 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Dashboard Access Locked</h2>
              <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                Please log in to view active rental agreements, track privilege tiers, download bills, and complete KYC verification.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <button
                onClick={handleMockSignIn}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Quick Sign In as Customer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[10px] text-slate-500 font-mono">*Logs you in using preseeded test profile "Biki Gupta"*</p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#020206] pt-28 pb-20 relative overflow-hidden">
        {/* Glows */}
        <div className="glow-orb w-96 h-96 bg-primary top-[15%] left-[-200px]" />
        <div className="glow-orb w-96 h-96 bg-accent bottom-[25%] right-[-200px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Profile Card & Tabs */}
            <div className="lg:col-span-4 space-y-6">
              {/* Profile Card */}
              <div className="glass-panel border border-white/10 p-6 rounded-3xl space-y-6 relative overflow-hidden shadow-lg">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full filter blur-xl" />
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white leading-snug">{user.name}</h3>
                    <p className="text-[10px] font-mono text-slate-500 mt-0.5">{user.email}</p>
                  </div>
                </div>

                {/* Loyalty Tier */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Award className="w-4 h-4 text-primary" />
                      Privilege Club
                    </span>
                    <strong className="text-primary font-mono">{user.tier} Tier</strong>
                  </div>
                  
                  {/* Points display */}
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Reward Points: <strong>{user.rewardPoints}</strong></span>
                    <span>Next: {getNextTier()}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-500" 
                      style={{ width: `${getPointsProgress()}%` }}
                    />
                  </div>
                </div>

                {/* Account Status */}
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-500">KYC Status:</span>
                  <span className={`px-2 py-0.5 rounded border uppercase text-[9px] ${
                    user.kyc.status === 'Verified'
                      ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                      : user.kyc.status === 'Pending Verification'
                      ? 'bg-amber-950/40 border-amber-500/20 text-amber-400'
                      : 'bg-red-950/40 border-red-500/20 text-red-400'
                  }`}>
                    {user.kyc.status}
                  </span>
                </div>
              </div>

              {/* Tab Navigation Menu */}
              <div className="glass-panel border border-white/10 p-3 rounded-2xl flex flex-col gap-1 shadow-lg">
                {[
                  { id: 'bookings', label: 'My Bookings', icon: Calendar },
                  { id: 'kyc', label: 'KYC Verification', icon: CheckCircle },
                  { id: 'favorites', label: 'Saved Vehicles', icon: Heart },
                  { id: 'profile', label: 'Account Profile', icon: User }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-primary/10 text-primary border-l-2 border-primary'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Tab View Panels */}
            <div className="lg:col-span-8 glass-panel border border-white/10 p-6 sm:p-8 rounded-3xl min-h-[500px] shadow-lg">
              {activeTab === 'bookings' && (
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    Active & Past Reservations
                  </h3>
                  
                  {bookings.length === 0 ? (
                    <div className="text-center py-16 bg-slate-950/20 border border-white/5 rounded-2xl">
                      <Calendar className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                      <p className="text-slate-400 text-xs font-semibold">No Bookings Recorded Yet</p>
                      <p className="text-slate-500 text-[11px] mt-1">Book your first vehicle and it will appear here!</p>
                      <Link
                        href="/cars"
                        className="inline-block mt-4 px-4 py-2 bg-primary text-slate-950 text-xs font-bold rounded-xl hover:bg-primary-dark transition-all"
                      >
                        Search Fleet
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bookings.map((b) => {
                        const car = db.getVehicleById(b.vehicleId);
                        return (
                          <div 
                            key={b.id} 
                            className="p-5 rounded-2xl bg-white/5 border border-white/5 flex flex-col sm:flex-row gap-5 justify-between"
                          >
                            <div className="flex gap-4">
                              {car && (
                                <img
                                  src={car.images[0]}
                                  alt={car.name}
                                  className="w-24 h-16 object-cover rounded-xl border border-white/5"
                                />
                              )}
                              <div>
                                <span className="text-[10px] font-mono text-slate-500">ID: {b.id}</span>
                                <h4 className="text-sm font-bold text-white mt-0.5">{car ? `${car.brand} ${car.name}` : 'Unknown Vehicle'}</h4>
                                <div className="text-[11px] text-slate-400 mt-2 font-mono space-y-0.5">
                                  <p>📅 {b.pickupDate} ({b.pickupTime}) to {b.returnDate} ({b.returnTime})</p>
                                  <p>📍 {b.pickupLocation}</p>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col sm:items-end justify-between gap-3 border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded border uppercase text-[9px] font-mono ${
                                  b.status === 'Confirmed'
                                    ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                                    : b.status === 'Active'
                                    ? 'bg-primary/10 border-primary/20 text-primary'
                                    : b.status === 'Cancelled'
                                    ? 'bg-red-950/40 border-red-500/20 text-red-400'
                                    : 'bg-slate-800/40 border-slate-700/20 text-slate-400'
                                }`}>
                                  {b.status}
                                </span>
                              </div>
                              <span className="text-sm font-black text-white font-mono">₹{b.pricing.total.toLocaleString()}</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setInvoiceBooking(b)}
                                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 hover:border-white/20 text-[10px] font-bold text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Invoice</span>
                                </button>
                                {b.status === 'Confirmed' && (
                                  <button
                                    onClick={() => handleCancelBooking(b.id)}
                                    className="px-3 py-1.5 rounded-lg bg-red-950/10 border border-red-500/20 text-[10px] font-bold text-red-400 hover:bg-red-500 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Cancel</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'kyc' && (
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    KYC Documents Verification
                  </h3>

                  <div className="bg-slate-950/40 border border-white/5 p-4 rounded-xl text-xs leading-relaxed text-slate-400 flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-300">Why does Go Drive require KYC?</p>
                      <p className="mt-1">
                        To activate self-drive permissions, we verify your driving license eligibility and identity. The verification takes less than an hour!
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleKycUpload} className="space-y-6">
                    {/* License Upload */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-white">1. Driving License Upload</h4>
                        <span className="text-[10px] text-slate-500 font-mono">Front Scan (JPEG/PDF)</span>
                      </div>
                      
                      <div className="flex gap-4 items-center">
                        <label className="flex flex-col items-center justify-center p-4 border border-dashed border-white/10 hover:border-primary/50 rounded-xl bg-slate-900 cursor-pointer w-24 shrink-0 transition-colors">
                          <Upload className="w-5 h-5 text-slate-500" />
                          <span className="text-[9px] text-slate-400 mt-2">Browse</span>
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*" 
                            onChange={(e) => handleFileChange('license', e.target.files?.[0])}
                          />
                        </label>
                        <div>
                          {licenseFile ? (
                            <p className="text-xs font-semibold text-emerald-400">Selected File: {licenseFile.startsWith('data:') ? 'Scanned_License.jpg' : licenseFile}</p>
                          ) : user.kyc.licenseUploaded ? (
                            <p className="text-xs font-semibold text-primary">License Uploaded ✓</p>
                          ) : (
                            <p className="text-xs text-slate-500">No file uploaded yet</p>
                          )}
                          <p className="text-[10px] text-slate-500 mt-1">Make sure license number and photo are clearly legible.</p>
                        </div>
                      </div>
                    </div>

                    {/* Government ID Upload */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-white">2. Government ID Card Scan</h4>
                        <span className="text-[10px] text-slate-500 font-mono">Aadhaar / Passport</span>
                      </div>
                      
                      <div className="flex gap-4 items-center">
                        <label className="flex flex-col items-center justify-center p-4 border border-dashed border-white/10 hover:border-primary/50 rounded-xl bg-slate-900 cursor-pointer w-24 shrink-0 transition-colors">
                          <Upload className="w-5 h-5 text-slate-500" />
                          <span className="text-[9px] text-slate-400 mt-2">Browse</span>
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={(e) => handleFileChange('id', e.target.files?.[0])}
                          />
                        </label>
                        <div>
                          {idFile ? (
                            <p className="text-xs font-semibold text-emerald-400">Selected File: {idFile.startsWith('data:') ? 'Scanned_Identity_Card.jpg' : idFile}</p>
                          ) : user.kyc.idUploaded ? (
                            <p className="text-xs font-semibold text-primary">Identity Card Uploaded ✓</p>
                          ) : (
                            <p className="text-xs text-slate-500">No file uploaded yet</p>
                          )}
                          <p className="text-[10px] text-slate-500 mt-1">Scan of Aadhaar Card, Passport, or Voter ID.</p>
                        </div>
                      </div>
                    </div>

                    {kycSuccess && (
                      <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-xs font-semibold text-center flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>Documents Uploaded! Status is now: Pending Verification.</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={!licenseFile && !idFile}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs uppercase tracking-wider hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] disabled:opacity-50 disabled:scale-100 disabled:shadow-none transition-all cursor-pointer"
                    >
                      Submit for KYC Review
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'favorites' && (
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    Saved Favorite Vehicles
                  </h3>

                  {favoriteCars.length === 0 ? (
                    <div className="text-center py-16 bg-slate-950/20 border border-white/5 rounded-2xl">
                      <Heart className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                      <p className="text-slate-400 text-xs font-semibold">No Saved Cars</p>
                      <p className="text-slate-500 text-[11px] mt-1">Browse fleet and click favorite icons to save models!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {favoriteCars.map((car) => (
                        <div 
                          key={car.id} 
                          className="p-4 rounded-2xl bg-white/5 border border-white/5 flex gap-4 hover:border-primary/20 transition-all relative"
                        >
                          <img
                            src={car.images[0]}
                            alt={car.name}
                            className="w-24 h-16 object-cover rounded-lg border border-white/5 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-mono text-slate-500 uppercase">{car.brand}</span>
                            <h4 className="text-xs font-bold text-white truncate">{car.name}</h4>
                            <p className="text-[10px] text-primary font-mono font-bold mt-1">₹{car.pricePerDay.toLocaleString()}/Day</p>
                            <Link
                              href={`/cars/${car.id}`}
                              className="text-[10px] text-slate-400 hover:underline mt-2 inline-block font-bold hover:text-white"
                            >
                              Reserve Now →
                            </Link>
                          </div>
                          <button
                            onClick={(e) => handleRemoveFavorite(car.id, e)}
                            className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-950/20 border border-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                            title="Remove Favorite"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    Account Profile Details
                  </h3>

                  <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/5 text-white focus:outline-none focus:border-primary text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        required
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/5 text-white focus:outline-none focus:border-primary text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
                        Email Address (Read-only)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user.email}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/5 text-slate-500 text-xs cursor-not-allowed"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs uppercase tracking-wider hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-105 transition-all mt-4 cursor-pointer"
                    >
                      Save Settings
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Invoice Modal Overlay */}
      {invoiceBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg p-8 rounded-2xl glass-panel border border-white/10 shadow-[0_0_50px_rgba(0,240,255,0.1)] flex flex-col max-h-[90vh]">
            {/* Close Button */}
            <button
              onClick={() => setInvoiceBooking(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Logo */}
            <div className="flex justify-between items-center border-b border-white/10 pb-5 mb-5 font-mono">
              <div>
                <span className="text-white font-extrabold text-lg">GO DRIVE</span>
                <span className="block text-[10px] text-slate-500">67/A, Vivekananda Rd, Kolkata</span>
              </div>
              <div className="text-right">
                <span className="text-primary font-bold block text-sm">INVOICE</span>
                <span className="text-[10px] text-slate-500 mt-0.5">REF: {invoiceBooking.id}</span>
              </div>
            </div>

            {/* Bill Details */}
            <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar pr-1 text-xs">
              <div className="grid grid-cols-2 gap-4 border-b border-white/5 pb-4">
                <div>
                  <span className="text-slate-500 font-mono text-[9px] uppercase tracking-wider">Billed To:</span>
                  <p className="text-white font-semibold mt-0.5">{user.name}</p>
                  <p className="text-[10px] text-slate-400">{user.email}</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 font-mono text-[9px] uppercase tracking-wider">Date Issued:</span>
                  <p className="text-white mt-0.5">{new Date(invoiceBooking.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-3">
                <h4 className="font-mono text-slate-400 text-[9px] uppercase tracking-wider">Billing Description</h4>
                
                <div className="space-y-2 border-b border-white/5 pb-4">
                  <div className="flex justify-between">
                    <span>Base Vehicle Rental ({db.getVehicleById(invoiceBooking.vehicleId)?.name || 'Car'})</span>
                    <span className="font-mono">₹{invoiceBooking.pricing.basePrice.toLocaleString()}</span>
                  </div>
                  {invoiceBooking.pricing.addonsCost > 0 && (
                    <div className="flex justify-between text-slate-400">
                      <span>Add-ons & Insurance ({invoiceBooking.insuranceType} tier)</span>
                      <span className="font-mono">₹{invoiceBooking.pricing.addonsCost.toLocaleString()}</span>
                    </div>
                  )}
                  {invoiceBooking.pricing.discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({invoiceBooking.couponCode ? `Code ${invoiceBooking.couponCode}` : 'Loyalty Promo'})</span>
                      <span className="font-mono">-₹{invoiceBooking.pricing.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>GST Tax (18% GST)</span>
                    <span className="font-mono">₹{invoiceBooking.pricing.taxes.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex justify-between text-slate-400 text-[11px] border-b border-white/5 pb-4">
                  <span>Refundable Security Deposit (To be released back)</span>
                  <span className="font-mono">₹{invoiceBooking.pricing.securityDeposit.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-sm font-bold text-white">Grand Total Paid</span>
                  <span className="text-xl font-extrabold text-primary font-mono">
                    ₹{invoiceBooking.pricing.total.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-white/5 text-[10px] text-slate-500 font-mono text-center mt-6">
                💳 PAID VIA MOCK STRIPE GATEWAY. NO ACTUAL BALANCES DEDUCTED.
              </div>
            </div>

            {/* Print Button */}
            <div className="mt-6 pt-5 border-t border-white/10 flex justify-end">
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs uppercase tracking-wider hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all cursor-pointer"
              >
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      <AiAssistant />
    </>
  );
}
