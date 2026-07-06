'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, ShieldAlert, BarChart3, Car, Calendar, 
  Users, DollarSign, Plus, Check, X, FileSpreadsheet, FileDown, 
  Ticket, Wrench, ArrowRight, Loader2, Edit3, Trash2, Eye
} from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { db, UserProfile, Booking, Vehicle, Coupon, MaintenanceLog } from '../../utils/mockDb';

export default function AdminDashboard() {
  const router = useRouter();

  // Auth & Admin verification
  const [admin, setAdmin] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'analytics' | 'fleet' | 'bookings' | 'customers' | 'coupons' | 'maintenance'>('analytics');

  // DB States
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceLog[]>([]);
  const [selectedKycUser, setSelectedKycUser] = useState<UserProfile | null>(null);

  // Add / Edit Car Form State
  const [showCarForm, setShowCarForm] = useState(false);
  const [editCarId, setEditCarId] = useState<string | null>(null);
  const [carName, setCarName] = useState('');
  const [carBrand, setCarBrand] = useState('');
  const [carCategory, setCarCategory] = useState<any>('Economy');
  const [carPrice, setCarPrice] = useState(2000);
  const [carSeats, setCarSeats] = useState(5);
  const [carTransmission, setCarTransmission] = useState<'Automatic' | 'Manual'>('Automatic');
  const [carFuel, setCarFuel] = useState<'Petrol' | 'Diesel' | 'Electric' | 'Hybrid'>('Petrol');
  const [carFeatures, setCarFeatures] = useState('');
  const [carDesc, setCarDesc] = useState('');
  const [carImgUrl, setCarImgUrl] = useState('');

  // Add Coupon Form State
  const [couponCode, setCouponCode] = useState('');
  const [couponPercent, setCouponPercent] = useState(10);
  const [couponDesc, setCouponDesc] = useState('');

  // Add Maintenance Form State
  const [mCarId, setMCarId] = useState('');
  const [mDetails, setMDetails] = useState('');
  const [mCost, setMCost] = useState(1000);
  const [mDate, setMDate] = useState('');

  const loadAdminData = () => {
    const currentUser = db.getCurrentUser();
    if (currentUser && currentUser.role === 'Admin') {
      setAdmin(currentUser);
      setVehicles(db.getVehicles());
      setBookings(db.getBookings().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setCustomers(db.getUsers().filter(u => u.role === 'Customer'));
      setCoupons(db.getCoupons());
      setMaintenance(db.getMaintenanceLogs().sort((a, b) => new Date(b.serviceDate).getTime() - new Date(a.serviceDate).getTime()));
    } else {
      setAdmin(null);
    }
  };

  useEffect(() => {
    db.init();
    loadAdminData();

    // Listen for auth change
    const handleAuthChange = () => {
      loadAdminData();
    };
    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  const handleAdminMockSignIn = () => {
    db.login('admin@godrive.in');
    window.dispatchEvent(new Event('auth-change'));
  };

  // Fleet management Actions
  const handleSaveCar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!carName || !carBrand) return;

    const newCar: Vehicle = {
      id: editCarId || 'v-' + Math.floor(100000 + Math.random() * 90000),
      name: carName,
      brand: carBrand,
      category: carCategory,
      pricePerDay: carPrice,
      images: [
        carImgUrl.trim() || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80'
      ],
      specs: {
        seats: carSeats,
        transmission: carTransmission,
        fuel: carFuel,
        ac: true,
        luggage: carSeats > 5 ? 4 : 2,
        rating: 5.0,
        tripsCount: 0
      },
      features: carFeatures.split(',').map(f => f.trim()).filter(Boolean),
      availability: 'Available',
      description: carDesc
    };

    db.saveVehicle(newCar);
    setVehicles(db.getVehicles());
    setShowCarForm(false);
    resetCarForm();
    alert(editCarId ? 'Vehicle updated successfully!' : 'New vehicle added successfully!');
  };

  const handleEditCar = (car: Vehicle) => {
    setEditCarId(car.id);
    setCarName(car.name);
    setCarBrand(car.brand);
    setCarCategory(car.category);
    setCarPrice(car.pricePerDay);
    setCarSeats(car.specs.seats);
    setCarTransmission(car.specs.transmission);
    setCarFuel(car.specs.fuel);
    setCarFeatures(car.features.join(', '));
    setCarDesc(car.description);
    setCarImgUrl(car.images[0]);
    setShowCarForm(true);
  };

  const handleDeleteCar = (id: string) => {
    if (confirm('Are you sure you want to delete this vehicle from the showroom?')) {
      db.deleteVehicle(id);
      setVehicles(db.getVehicles());
    }
  };

  const toggleCarAvailability = (id: string, currentStatus: any) => {
    const car = db.getVehicleById(id);
    if (!car) return;
    
    const statuses: any[] = ['Available', 'Rented', 'Maintenance'];
    const nextStatus = statuses[(statuses.indexOf(currentStatus) + 1) % statuses.length];

    db.saveVehicle({ ...car, availability: nextStatus });
    setVehicles(db.getVehicles());
  };

  const resetCarForm = () => {
    setEditCarId(null);
    setCarName('');
    setCarBrand('');
    setCarCategory('Economy');
    setCarPrice(2000);
    setCarSeats(5);
    setCarTransmission('Automatic');
    setCarFuel('Petrol');
    setCarFeatures('');
    setCarDesc('');
    setCarImgUrl('');
  };

  // Booking Actions
  const handleModerateBookingStatus = (id: string, nextStatus: any) => {
    const booking = db.getBookingById(id);
    if (!booking) return;

    const updated = { ...booking, status: nextStatus };
    if (nextStatus === 'Cancelled') {
      updated.paymentStatus = 'Refunded';
      // Release car
      const car = db.getVehicleById(booking.vehicleId);
      if (car) db.saveVehicle({ ...car, availability: 'Available' });
    }

    db.saveBooking(updated);
    setBookings(db.getBookings().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  };

  // KYC Actions
  const handleKycStatus = (email: string, status: 'Verified' | 'Rejected') => {
    const user = db.getUserByEmail(email);
    if (!user) return;

    const updated = {
      ...user,
      kyc: { ...user.kyc, status }
    };
    db.saveUser(updated);
    setCustomers(db.getUsers().filter(u => u.role === 'Customer'));
    alert(`Customer KYC verification set to: ${status}`);
  };

  // Coupons
  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode) return;

    const newCoupon: Coupon = {
      code: couponCode.trim().toUpperCase(),
      discountPercent: couponPercent,
      description: couponDesc,
      isActive: true
    };

    db.saveCoupon(newCoupon);
    setCoupons(db.getCoupons());
    setCouponCode('');
    setCouponDesc('');
    alert('Coupon code created successfully!');
  };

  const handleDeleteCoupon = (code: string) => {
    db.deleteCoupon(code);
    setCoupons(db.getCoupons());
  };

  // Maintenance
  const handleAddMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mCarId || !mDetails) return;

    const log: MaintenanceLog = {
      id: 'M-' + Math.floor(100000 + Math.random() * 90000),
      vehicleId: mCarId,
      serviceDate: mDate || new Date().toISOString().split('T')[0],
      details: mDetails,
      cost: mCost,
      status: 'Scheduled'
    };

    db.saveMaintenanceLog(log);
    
    // Auto toggle car to Maintenance status
    const car = db.getVehicleById(mCarId);
    if (car) {
      db.saveVehicle({ ...car, availability: 'Maintenance' });
      setVehicles(db.getVehicles());
    }

    setMaintenance(db.getMaintenanceLogs().sort((a, b) => new Date(b.serviceDate).getTime() - new Date(a.serviceDate).getTime()));
    setMCarId('');
    setMDetails('');
    alert('Maintenance scheduled!');
  };

  // Exports simulation
  const handleExport = (type: 'Excel' | 'PDF') => {
    alert(`Mock Trigger: Exporting active bookings list to ${type}. File download starting shortly...`);
    const link = document.createElement('a');
    link.href = '#';
    link.download = `bookings_export_${new Date().toISOString().split('T')[0]}.${type === 'Excel' ? 'xlsx' : 'pdf'}`;
    link.click();
  };

  // Math Analytics
  const totalRevenue = bookings
    .filter(b => b.status !== 'Cancelled')
    .reduce((acc, b) => acc + b.pricing.total, 0);

  const utilizationRate = vehicles.length 
    ? Math.round((vehicles.filter(v => v.availability === 'Rented').length / vehicles.length) * 100)
    : 0;

  if (!admin) {
    return (
      <>
        <Header />
        <main className="flex-1 bg-[#020206] pt-32 pb-20 flex flex-col items-center justify-center min-h-[80vh] px-4">
          <div className="max-w-md w-full glass-panel border border-white/10 p-8 rounded-3xl text-center space-y-6 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Admin Operations Locked</h2>
              <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                Unauthorized access to database controls and fleet analytics is strictly prohibited. Sign in with administrator credentials.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <button
                onClick={handleAdminMockSignIn}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-accent to-purple-800 text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(112,0,255,0.2)] hover:shadow-[0_0_25px_rgba(112,0,255,0.4)] hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Log in as Go Drive Admin</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[10px] text-slate-500 font-mono">*Bypasses credential lock with administrator profile "admin@godrive.in"*</p>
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
        <div className="glow-orb w-96 h-96 bg-primary top-[10%] left-[-200px]" />
        <div className="glow-orb w-96 h-96 bg-accent bottom-[10%] right-[-200px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Dashboard Stats Panel */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {/* Stat 1 */}
            <div className="glass-panel border border-white/5 p-5 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Total Revenue</span>
                <strong className="text-xl font-extrabold text-white font-mono">₹{totalRevenue.toLocaleString()}</strong>
              </div>
            </div>
            {/* Stat 2 */}
            <div className="glass-panel border border-white/5 p-5 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Total Bookings</span>
                <strong className="text-xl font-extrabold text-white font-mono">{bookings.length}</strong>
              </div>
            </div>
            {/* Stat 3 */}
            <div className="glass-panel border border-white/5 p-5 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Active Customers</span>
                <strong className="text-xl font-extrabold text-white font-mono">{customers.length}</strong>
              </div>
            </div>
            {/* Stat 4 */}
            <div className="glass-panel border border-white/5 p-5 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-950/40 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Fleet Utilization</span>
                <strong className="text-xl font-extrabold text-white font-mono">{utilizationRate}%</strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Navigation Drawer */}
            <div className="lg:col-span-3 glass-panel border border-white/10 p-3 rounded-2xl flex flex-col gap-1 shadow-lg">
              {[
                { id: 'analytics', label: 'Analytics Dashboard', icon: BarChart3 },
                { id: 'fleet', label: 'Fleet Showroom', icon: Car },
                { id: 'bookings', label: 'Bookings Operations', icon: Calendar },
                { id: 'customers', label: 'KYC & Customers', icon: Users },
                { id: 'coupons', label: 'Discount Coupons', icon: Ticket },
                { id: 'maintenance', label: 'Maintenance Log', icon: Wrench }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-accent/15 text-accent border-l-2 border-accent'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Main Admin View Panel */}
            <div className="lg:col-span-9 glass-panel border border-white/10 p-6 sm:p-8 rounded-3xl min-h-[550px] shadow-lg">
              
              {/* Analytics tab */}
              {activeTab === 'analytics' && (
                <div className="space-y-8 animate-fadeIn">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    Business Revenue & Metrics
                  </h3>

                  {/* SVG Bar Chart */}
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-6">Monthly Bookings Revenue Trend</h4>
                    <div className="h-48 w-full flex items-end gap-3 px-2">
                      {[
                        { month: 'Jan', val: 42000 },
                        { month: 'Feb', val: 56000 },
                        { month: 'Mar', val: 78000 },
                        { month: 'Apr', val: 98000 },
                        { month: 'May', val: 124000 },
                        { month: 'Jun', val: totalRevenue || 155000 }
                      ].map((bar, idx) => {
                        const maxVal = 200000;
                        const heightPct = Math.round((bar.val / maxVal) * 100);
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                            <div className="text-[10px] text-slate-500 font-mono opacity-0 group-hover:opacity-100 transition-opacity">₹{Math.round(bar.val/1000)}k</div>
                            <div 
                              className="w-full bg-gradient-to-t from-accent to-primary rounded-t-lg transition-all duration-700 hover:brightness-125"
                              style={{ height: `${heightPct}%` }}
                            />
                            <span className="text-[10px] text-slate-400 font-mono mt-1">{bar.month}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Fleet Categories status */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">Fleet Status Summary</h4>
                      <div className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Total Cars</span>
                          <span className="text-white">{vehicles.length}</span>
                        </div>
                        <div className="flex justify-between text-emerald-400">
                          <span>Available for Rent</span>
                          <span>{vehicles.filter(v => v.availability === 'Available').length}</span>
                        </div>
                        <div className="flex justify-between text-primary">
                          <span>Rented Out (On Trip)</span>
                          <span>{vehicles.filter(v => v.availability === 'Rented').length}</span>
                        </div>
                        <div className="flex justify-between text-red-400">
                          <span>Under Maintenance</span>
                          <span>{vehicles.filter(v => v.availability === 'Maintenance').length}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick activity logs */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">Recent Customer Activity</h4>
                      <div className="space-y-2.5 text-[11px] text-slate-400 leading-normal">
                        {bookings.slice(0, 3).map((b, idx) => (
                          <p key={idx} className="border-b border-white/5 pb-2">
                            👤 <strong className="text-white">{b.userEmail}</strong> booked car ID <strong className="text-primary font-mono">{b.vehicleId}</strong> for ₹{b.pricing.total.toLocaleString()} ({b.status})
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Fleet Showroom Management tab */}
              {activeTab === 'fleet' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-white/5 pb-3">
                    <h3 className="text-base font-bold text-white">Fleet Showroom Management</h3>
                    <button
                      onClick={() => {
                        resetCarForm();
                        setShowCarForm(!showCarForm);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Vehicle</span>
                    </button>
                  </div>

                  {/* Add / Edit Car Form overlay */}
                  {showCarForm && (
                    <form onSubmit={handleSaveCar} className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4 text-xs">
                      <h4 className="font-bold text-white text-sm">{editCarId ? 'Edit Vehicle Info' : 'Register New Vehicle'}</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Brand</label>
                          <input type="text" required placeholder="e.g. Toyota" value={carBrand} onChange={e => setCarBrand(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Model Name</label>
                          <input type="text" required placeholder="e.g. Fortuner" value={carName} onChange={e => setCarName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Category</label>
                          <select value={carCategory} onChange={e => setCarCategory(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white cursor-pointer">
                            <option>Economy</option>
                            <option>Hatchback</option>
                            <option>Sedan</option>
                            <option>SUV</option>
                            <option>Luxury</option>
                            <option>Electric</option>
                            <option>Vans</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Daily Rental Fee (INR)</label>
                          <input type="number" required value={carPrice} onChange={e => setCarPrice(parseInt(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Seats</label>
                          <input type="number" required value={carSeats} onChange={e => setCarSeats(parseInt(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Transmission</label>
                          <select value={carTransmission} onChange={e => setCarTransmission(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white cursor-pointer">
                            <option>Automatic</option>
                            <option>Manual</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Fuel</label>
                          <select value={carFuel} onChange={e => setCarFuel(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white cursor-pointer">
                            <option>Petrol</option>
                            <option>Diesel</option>
                            <option>Electric</option>
                            <option>Hybrid</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-slate-500 font-mono mb-1.5">High-quality Image URL</label>
                          <input type="text" placeholder="https://images.unsplash.com/photo-..." value={carImgUrl} onChange={e => setCarImgUrl(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Key Features (comma separated)</label>
                        <input type="text" placeholder="ABS, Reverse Camera, Leather Seats" value={carFeatures} onChange={e => setCarFeatures(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Description</label>
                        <textarea rows={2} value={carDesc} onChange={e => setCarDesc(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                      </div>

                      <div className="flex gap-2">
                        <button type="submit" className="px-4 py-2 bg-primary text-slate-950 rounded-xl font-bold hover:bg-primary-dark cursor-pointer">Save Vehicle</button>
                        <button type="button" onClick={() => setShowCarForm(false)} className="px-4 py-2 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 cursor-pointer">Cancel</button>
                      </div>
                    </form>
                  )}

                  {/* Fleet Table */}
                  <div className="overflow-x-auto w-full no-scrollbar">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-500 font-mono">
                          <th className="py-3 px-2">Vehicle</th>
                          <th className="py-3 px-2">Category</th>
                          <th className="py-3 px-2">Daily Fee</th>
                          <th className="py-3 px-2 text-center">Status</th>
                          <th className="py-3 px-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vehicles.map((v) => (
                          <tr key={v.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-3 px-2 flex items-center gap-3">
                              <img src={v.images[0]} alt={v.name} className="w-12 h-8 object-cover rounded-md border border-white/5" />
                              <div>
                                <span className="font-bold text-white block">{v.brand} {v.name}</span>
                                <span className="text-[10px] text-slate-500 font-mono">{v.specs.transmission} | {v.specs.fuel}</span>
                              </div>
                            </td>
                            <td className="py-3 px-2 text-slate-300">{v.category}</td>
                            <td className="py-3 px-2 font-mono text-white font-bold">₹{v.pricePerDay.toLocaleString()}</td>
                            <td className="py-3 px-2 text-center">
                              <button
                                onClick={() => toggleCarAvailability(v.id, v.availability)}
                                className={`px-2 py-0.5 rounded border uppercase text-[9px] font-mono cursor-pointer ${
                                  v.availability === 'Available'
                                    ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                                    : v.availability === 'Rented'
                                    ? 'bg-primary/10 border-primary/20 text-primary'
                                    : 'bg-red-950/40 border-red-500/20 text-red-400'
                                }`}
                              >
                                {v.availability}
                              </button>
                            </td>
                            <td className="py-3 px-2 text-right space-x-1 whitespace-nowrap">
                              <button onClick={() => handleEditCar(v)} className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-primary/50 cursor-pointer" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                              <button onClick={() => handleDeleteCar(v.id)} className="p-2 rounded-lg bg-red-950/20 border border-red-500/10 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Bookings Operations tab */}
              {activeTab === 'bookings' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-white/5 pb-3">
                    <h3 className="text-base font-bold text-white">Active Rental Bookings</h3>
                    <div className="flex gap-2">
                      <button onClick={() => handleExport('Excel')} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><FileSpreadsheet className="w-4 h-4" /> <span>Excel</span></button>
                      <button onClick={() => handleExport('PDF')} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><FileDown className="w-4 h-4" /> <span>PDF</span></button>
                    </div>
                  </div>

                  {/* Bookings Table */}
                  <div className="overflow-x-auto w-full no-scrollbar">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-500 font-mono">
                          <th className="py-3 px-2">Booking ID</th>
                          <th className="py-3 px-2">User / Email</th>
                          <th className="py-3 px-2">Vehicle ID</th>
                          <th className="py-3 px-2">Rental Dates</th>
                          <th className="py-3 px-2">Fare Total</th>
                          <th className="py-3 px-2 text-center">Status</th>
                          <th className="py-3 px-2 text-right">Moderation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-10 text-center text-slate-500 font-mono">No active reservations logged in system</td>
                          </tr>
                        ) : (
                          bookings.map((b) => (
                            <tr key={b.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="py-3 px-2 font-mono text-primary font-bold">{b.id}</td>
                              <td className="py-3 px-2 text-slate-300 truncate max-w-[120px]" title={b.userEmail}>{b.userEmail}</td>
                              <td className="py-3 px-2 font-mono text-slate-400">{b.vehicleId}</td>
                              <td className="py-3 px-2 text-[10px] text-slate-400 font-mono">{b.pickupDate} to {b.returnDate}</td>
                              <td className="py-3 px-2 font-mono text-white font-bold">₹{b.pricing.total.toLocaleString()}</td>
                              <td className="py-3 px-2 text-center">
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
                              </td>
                              <td className="py-3 px-2 text-right space-x-1 whitespace-nowrap">
                                {b.status === 'Confirmed' && (
                                  <>
                                    <button onClick={() => handleModerateBookingStatus(b.id, 'Active')} className="px-2 py-1 rounded bg-primary/10 border border-primary/20 text-primary hover:bg-primary hover:text-slate-950 hover:border-primary font-bold text-[10px] cursor-pointer">Start Trip</button>
                                    <button onClick={() => handleModerateBookingStatus(b.id, 'Cancelled')} className="px-2 py-1 rounded bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white font-bold text-[10px] cursor-pointer">Cancel</button>
                                  </>
                                )}
                                {b.status === 'Active' && (
                                  <button onClick={() => handleModerateBookingStatus(b.id, 'Completed')} className="px-2 py-1 rounded bg-emerald-950/30 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white font-bold text-[10px] cursor-pointer">Complete</button>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* KYC & Customers tab */}
              {activeTab === 'customers' && (
                <div className="space-y-6 animate-fadeIn">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    KYC Verification & Customers List
                  </h3>

                  <div className="overflow-x-auto w-full no-scrollbar">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-500 font-mono">
                          <th className="py-3 px-2">Customer Info</th>
                          <th className="py-3 px-2">Phone</th>
                          <th className="py-3 px-2">Points / Tier</th>
                          <th className="py-3 px-2 text-center">KYC Docs</th>
                          <th className="py-3 px-2 text-right">Moderation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customers.map((c) => (
                          <tr key={c.email} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-3 px-2">
                              <span className="font-bold text-white block">{c.name}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{c.email}</span>
                            </td>
                            <td className="py-3 px-2 text-slate-400 font-mono">{c.phone}</td>
                            <td className="py-3 px-2 text-slate-300 font-mono">
                              <strong>{c.rewardPoints} pts</strong> ({c.tier})
                            </td>
                            <td className="py-3 px-2 text-center">
                              <span className={`px-2 py-0.5 rounded border uppercase text-[9px] font-mono ${
                                c.kyc.status === 'Verified'
                                  ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                                  : c.kyc.status === 'Pending Verification'
                                  ? 'bg-amber-950/40 border-amber-500/20 text-amber-400'
                                  : 'bg-red-950/40 border-red-500/20 text-red-400'
                              }`}>
                                {c.kyc.status}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-right space-x-1 whitespace-nowrap">
                              <button 
                                onClick={() => setSelectedKycUser(c)} 
                                className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-primary/50 cursor-pointer inline-flex items-center"
                                title="View Docs"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {c.kyc.status === 'Pending Verification' && (
                                <>
                                  <button onClick={() => handleKycStatus(c.email, 'Verified')} className="p-1.5 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white cursor-pointer inline-flex items-center" title="Verify Docs"><Check className="w-3.5 h-3.5" /></button>
                                  <button onClick={() => handleKycStatus(c.email, 'Rejected')} className="p-1.5 rounded-lg bg-red-950/20 border border-red-500/10 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer inline-flex items-center" title="Reject Docs"><X className="w-3.5 h-3.5" /></button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Dynamic Coupons controls tab */}
              {activeTab === 'coupons' && (
                <div className="space-y-6 animate-fadeIn">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    Discount Coupon Management
                  </h3>

                  {/* Add coupon form */}
                  <form onSubmit={handleSaveCoupon} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-wrap gap-4 items-end text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Coupon Code</label>
                      <input type="text" required placeholder="e.g. MONSOON40" value={couponCode} onChange={e => setCouponCode(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white w-40 uppercase" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Discount %</label>
                      <input type="number" required min="5" max="90" value={couponPercent} onChange={e => setCouponPercent(parseInt(e.target.value))} className="px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white w-20" />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Description</label>
                      <input type="text" required placeholder="e.g. Monsoon deal of 40% discount" value={couponDesc} onChange={e => setCouponDesc(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-primary text-slate-950 rounded-xl font-bold hover:bg-primary-dark flex items-center gap-1 cursor-pointer">
                      <Plus className="w-4 h-4" />
                      <span>Create Coupon</span>
                    </button>
                  </form>

                  {/* Coupons list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {coupons.map((cop) => (
                      <div key={cop.code} className="p-4 rounded-xl bg-white/5 border border-white/5 flex justify-between items-center">
                        <div>
                          <span className="px-2 py-0.5 rounded bg-primary/10 border border-primary/20 text-primary font-bold font-mono text-xs uppercase">{cop.code}</span>
                          <span className="block text-white font-bold mt-1 text-sm">{cop.discountPercent}% Off Discount</span>
                          <p className="text-slate-400 text-[10px] mt-1">{cop.description}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteCoupon(cop.code)}
                          className="p-2 rounded-lg bg-red-950/20 border border-red-500/10 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer"
                          title="Delete Coupon"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Maintenance scheduler tab */}
              {activeTab === 'maintenance' && (
                <div className="space-y-6 animate-fadeIn">
                  <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                    Vehicle Maintenance Scheduling
                  </h3>

                  {/* Add log form */}
                  <form onSubmit={handleAddMaintenance} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-wrap gap-4 items-end text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Select Vehicle</label>
                      <select value={mCarId} onChange={e => setMCarId(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white w-48 cursor-pointer" required>
                        <option value="">-- Choose Car --</option>
                        {vehicles.map(v => (
                          <option key={v.id} value={v.id}>{v.brand} {v.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Cost Estimate (INR)</label>
                      <input type="number" required value={mCost} onChange={e => setMCost(parseInt(e.target.value))} className="px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white w-24" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Service Date</label>
                      <input type="date" value={mDate} onChange={e => setMDate(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white font-mono" />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Issue details</label>
                      <input type="text" required placeholder="Engine oil service and filters" value={mDetails} onChange={e => setMDetails(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white" />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-primary text-slate-950 rounded-xl font-bold hover:bg-primary-dark flex items-center gap-1 cursor-pointer">
                      <Plus className="w-4 h-4" />
                      <span>Schedule</span>
                    </button>
                  </form>

                  {/* Logs list */}
                  <div className="overflow-x-auto w-full no-scrollbar">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-500 font-mono">
                          <th className="py-3 px-2">Vehicle ID</th>
                          <th className="py-3 px-2">Date Scheduled</th>
                          <th className="py-3 px-2">Details</th>
                          <th className="py-3 px-2">Cost (INR)</th>
                          <th className="py-3 px-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {maintenance.map((m) => (
                          <tr key={m.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-3 px-2 font-mono text-white font-bold">{m.vehicleId}</td>
                            <td className="py-3 px-2 text-slate-400 font-mono">{m.serviceDate}</td>
                            <td className="py-3 px-2 text-slate-300">{m.details}</td>
                            <td className="py-3 px-2 text-white font-mono">₹{m.cost.toLocaleString()}</td>
                            <td className="py-3 px-2 text-right">
                              <span className={`px-2 py-0.5 rounded border uppercase text-[9px] font-mono ${
                                m.status === 'Completed'
                                  ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                                  : m.status === 'In Progress'
                                  ? 'bg-primary/10 border-primary/20 text-primary'
                                  : 'bg-slate-800/40 border-slate-700/20 text-slate-400'
                              }`}>
                                {m.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>

      {/* KYC Documents Viewer Modal */}
      {selectedKycUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-4xl p-6 sm:p-8 rounded-3xl glass-panel border border-white/10 shadow-[0_0_50px_rgba(0,240,255,0.15)] flex flex-col max-h-[90vh] overflow-y-auto no-scrollbar animate-scaleUp">
            {/* Close Button */}
            <button
              onClick={() => setSelectedKycUser(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <div className="border-b border-white/10 pb-4 mb-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <span>KYC Document Verification Vault</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Reviewing documentation for <strong className="text-white">{selectedKycUser.name}</strong> ({selectedKycUser.email})
              </p>
            </div>

            {/* Document Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Driving License */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">1. Driving License Scan</h4>
                {selectedKycUser.kyc.licenseUploaded ? (
                  selectedKycUser.kyc.licenseUrl && selectedKycUser.kyc.licenseUrl.startsWith('data:') ? (
                    <div className="relative w-full h-[220px] rounded-2xl bg-slate-950 border border-white/10 overflow-hidden flex items-center justify-center p-2 group/zoom">
                      <img 
                        src={selectedKycUser.kyc.licenseUrl} 
                        alt="Driving License Scan" 
                        className="max-w-full max-h-full object-contain rounded-lg transition-transform duration-300 hover:scale-110 cursor-zoom-in" 
                      />
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 border border-white/10 text-[9px] font-mono text-slate-400 opacity-0 group-hover/zoom:opacity-100 transition-opacity">Uploaded License File</span>
                    </div>
                  ) : (
                    <div className="relative w-full h-[220px] rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-white/10 p-5 flex flex-col justify-between overflow-hidden shadow-inner text-white font-sans">
                      {/* Hologram/chip decoration */}
                      <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-gradient-to-tr from-yellow-600 to-yellow-400 opacity-60 flex items-center justify-center font-mono text-[9px] font-black text-slate-950 shadow-md">CHIP</div>
                      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/5 rounded-full filter blur-xl" />
                      <div>
                        <span className="text-[10px] font-bold text-primary font-mono tracking-widest uppercase">DRIVING LICENCE</span>
                        <span className="block text-[8px] text-slate-400 font-mono tracking-wider font-semibold">UNION OF INDIA</span>
                      </div>

                      <div className="space-y-1.5 mt-4">
                        <div>
                          <span className="text-[8px] text-slate-500 font-mono uppercase">Licence Number</span>
                          <p className="text-xs font-mono font-bold tracking-wider text-white">DL-19875376183-KOL</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[8px] text-slate-500 font-mono uppercase">Holder Name</span>
                            <p className="text-[11px] font-bold text-slate-200">{selectedKycUser.name}</p>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 font-mono uppercase">Vehicle Class</span>
                            <p className="text-[11px] font-bold text-slate-200">LMV (Self-drive)</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center border-t border-white/5 pt-3 mt-2 text-[8px] font-mono text-slate-500">
                        <span>ISSUE STATE: WB (WEST BENGAL)</span>
                        <span className="text-emerald-400 font-semibold bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-500/10">ACTIVE</span>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="h-[220px] rounded-2xl bg-slate-900/40 border border-dashed border-white/10 flex flex-col items-center justify-center text-center p-4">
                    <ShieldAlert className="w-8 h-8 text-slate-600 mb-2" />
                    <p className="text-xs text-slate-400">No Driving License Scan Uploaded</p>
                    <p className="text-[10px] text-slate-600 mt-1">Customer has not uploaded this document yet.</p>
                  </div>
                )}
              </div>

              {/* National Identity Card */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">2. National Identity ID</h4>
                {selectedKycUser.kyc.idUploaded ? (
                  selectedKycUser.kyc.idUrl && selectedKycUser.kyc.idUrl.startsWith('data:') ? (
                    <div className="relative w-full h-[220px] rounded-2xl bg-slate-950 border border-white/10 overflow-hidden flex items-center justify-center p-2 group/zoom">
                      <img 
                        src={selectedKycUser.kyc.idUrl} 
                        alt="Government ID Scan" 
                        className="max-w-full max-h-full object-contain rounded-lg transition-transform duration-300 hover:scale-110 cursor-zoom-in" 
                      />
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 border border-white/10 text-[9px] font-mono text-slate-400 opacity-0 group-hover/zoom:opacity-100 transition-opacity">Uploaded Government ID</span>
                    </div>
                  ) : (
                    <div className="relative w-full h-[220px] rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-white/10 p-5 flex flex-col justify-between overflow-hidden shadow-inner text-white font-sans">
                      {/* Emblem decoration */}
                      <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-red-950/20 border border-red-500/20 flex items-center justify-center text-[10px] font-black text-red-400">🇮🇳</div>
                      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-accent/5 rounded-full filter blur-xl" />
                      <div>
                        <span className="text-[10px] font-bold text-accent font-mono tracking-widest uppercase">IDENTITY CARD</span>
                        <span className="block text-[8px] text-slate-400 font-mono tracking-wider font-semibold">GOVERNMENT OF INDIA</span>
                      </div>

                      <div className="space-y-1.5 mt-4">
                        <div>
                          <span className="text-[8px] text-slate-500 font-mono uppercase">ID Number (Aadhaar/Pass)</span>
                          <p className="text-xs font-mono font-bold tracking-widest text-white">XXXX - XXXX - 6183</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[8px] text-slate-500 font-mono uppercase">Full Name</span>
                            <p className="text-[11px] font-bold text-slate-200">{selectedKycUser.name}</p>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 font-mono uppercase">DOB / Gender</span>
                            <p className="text-[11px] font-bold text-slate-200">15-08-1996 / Male</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center border-t border-white/5 pt-3 mt-2 text-[8px] font-mono text-slate-500">
                        <span>ADDR: 67/A, VIVEKANANDA RD, KOLKATA</span>
                        <span className="text-emerald-400 font-semibold bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-500/10">BIOMETRIC</span>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="h-[220px] rounded-2xl bg-slate-900/40 border border-dashed border-white/10 flex flex-col items-center justify-center text-center p-4">
                    <ShieldAlert className="w-8 h-8 text-slate-600 mb-2" />
                    <p className="text-xs text-slate-400">No Government ID Scan Uploaded</p>
                    <p className="text-[10px] text-slate-600 mt-1">Customer has not uploaded this document yet.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions Panel */}
            <div className="border-t border-white/10 pt-5 flex justify-end gap-3">
              <button
                onClick={() => {
                  setSelectedKycUser(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors text-xs font-bold cursor-pointer"
              >
                Close Vault
              </button>
              {selectedKycUser.kyc.status === 'Pending Verification' && (
                <>
                  <button
                    onClick={() => {
                      handleKycStatus(selectedKycUser.email, 'Rejected');
                      setSelectedKycUser(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors text-xs font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject Documents</span>
                  </button>
                  <button
                    onClick={() => {
                      handleKycStatus(selectedKycUser.email, 'Verified');
                      setSelectedKycUser(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-102 transition-all text-xs font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve & Verify KYC</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
