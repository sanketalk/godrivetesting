'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Calendar, Clock, Car, Compass, UserCheck } from 'lucide-react';

export default function BookingWidget() {
  const router = useRouter();
  
  // Widget States
  const [pickupLoc, setPickupLoc] = useState('67/A, Vivekananda Rd, Azad Hind Bag, Kolkata');
  const [dropoffLoc, setDropoffLoc] = useState('67/A, Vivekananda Rd, Azad Hind Bag, Kolkata');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('10:00');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('18:00');
  const [category, setCategory] = useState('All');
  const [driverRequired, setDriverRequired] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Construct query parameters
    const params = new URLSearchParams({
      pickupLoc,
      dropoffLoc,
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      category,
      driverRequired: driverRequired ? 'yes' : 'no'
    });

    // Navigate to Fleet Showcase with search criteria
    router.push(`/cars?${params.toString()}`);
  };

  const categories = [
    { value: 'All', label: 'All Categories' },
    { value: 'Economy', label: 'Economy' },
    { value: 'Hatchback', label: 'Hatchback' },
    { value: 'Sedan', label: 'Sedan' },
    { value: 'SUV', label: 'SUV' },
    { value: 'Luxury', label: 'Luxury' },
    { value: 'Electric', label: 'Electric Vehicles' },
    { value: 'Vans', label: 'Vans' }
  ];

  return (
    <form
      onSubmit={handleSearch}
      className="w-full glass-panel border border-white/10 p-6 rounded-3xl shadow-[0_15px_40px_rgba(0,0,0,0.5)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative z-20"
    >
      {/* Pickup Location */}
      <div className="relative">
        <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          <span>Pick-up Location</span>
        </label>
        <input
          type="text"
          value={pickupLoc}
          onChange={(e) => setPickupLoc(e.target.value)}
          placeholder="Enter pickup address"
          className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-white/5 text-white placeholder-slate-500 focus:outline-none focus:border-primary text-xs"
          required
        />
      </div>

      {/* Drop-off Location */}
      <div className="relative">
        <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          <span>Drop-off Location</span>
        </label>
        <input
          type="text"
          value={dropoffLoc}
          onChange={(e) => setDropoffLoc(e.target.value)}
          placeholder="Enter dropoff address"
          className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-white/5 text-white placeholder-slate-500 focus:outline-none focus:border-primary text-xs"
          required
        />
      </div>

      {/* Pickup Date & Time */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span>Pickup Date</span>
          </label>
          <input
            type="date"
            value={pickupDate}
            onChange={(e) => setPickupDate(e.target.value)}
            className="w-full px-3 py-3 rounded-xl bg-slate-900/60 border border-white/5 text-white focus:outline-none focus:border-primary text-xs"
            required
          />
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>Time</span>
          </label>
          <input
            type="time"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            className="w-full px-3 py-3 rounded-xl bg-slate-900/60 border border-white/5 text-white focus:outline-none focus:border-primary text-xs"
            required
          />
        </div>
      </div>

      {/* Return Date & Time */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span>Return Date</span>
          </label>
          <input
            type="date"
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            className="w-full px-3 py-3 rounded-xl bg-slate-900/60 border border-white/5 text-white focus:outline-none focus:border-primary text-xs"
            required
          />
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>Time</span>
          </label>
          <input
            type="time"
            value={returnTime}
            onChange={(e) => setReturnTime(e.target.value)}
            className="w-full px-3 py-3 rounded-xl bg-slate-900/60 border border-white/5 text-white focus:outline-none focus:border-primary text-xs"
            required
          />
        </div>
      </div>

      {/* Vehicle Category Selector */}
      <div className="relative">
        <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
          <Car className="w-3.5 h-3.5 text-primary" />
          <span>Vehicle Category</span>
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-white/5 text-white focus:outline-none focus:border-primary text-xs cursor-pointer"
        >
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Driver Toggle Option */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-white/5 select-none lg:col-span-2">
        <div className="flex items-center gap-3">
          <UserCheck className="w-5 h-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Chauffeur Service</span>
            <span className="text-[10px] text-slate-400">Professional driver (+₹350/day)</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDriverRequired(!driverRequired)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            driverRequired ? 'bg-primary' : 'bg-slate-700'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
              driverRequired ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Search Button */}
      <div className="flex items-end">
        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.25)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Compass className="w-4 h-4 animate-spin-slow" />
          <span>Search Available Cars</span>
        </button>
      </div>
    </form>
  );
}
