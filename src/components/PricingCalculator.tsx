'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calculator, CheckCircle2, Ticket, Sparkles, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { db, Vehicle, Booking, Coupon } from '../utils/mockDb';

interface PricingCalculatorProps {
  initialVehicleId?: string;
  onBookingSuccess?: () => void;
}

export default function PricingCalculator({
  initialVehicleId = 'v1',
  onBookingSuccess
}: PricingCalculatorProps) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedCarId, setSelectedCarId] = useState(initialVehicleId);
  const [duration, setDuration] = useState(3); // days
  
  // Options
  const [insurance, setInsurance] = useState<'Basic' | 'Standard' | 'Premium'>('Basic');
  const [gps, setGps] = useState(false);
  const [childSeat, setChildSeat] = useState(false);
  const [doorstepDelivery, setDoorstepDelivery] = useState(false);
  const [extraDriver, setExtraDriver] = useState(false);

  // Coupon
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Booking Flow State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<string | null>(null);

  useEffect(() => {
    db.init();
    setVehicles(db.getVehicles());
  }, []);

  const selectedCar = vehicles.find(v => v.id === selectedCarId) || vehicles[0];

  if (!selectedCar) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-900/20 border border-white/5 rounded-2xl">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  // Cost rules
  const rates = {
    gps: 150, // per day
    childSeat: 200, // per day
    extraDriver: 350, // per day
    doorstepDelivery: 500, // flat fee
    insurance: {
      Basic: 0,
      Standard: 300, // per day
      Premium: 800 // per day
    }
  };

  // Calculations
  const basePrice = selectedCar.pricePerDay * duration;
  
  let addonsCost = 0;
  if (gps) addonsCost += rates.gps * duration;
  if (childSeat) addonsCost += rates.childSeat * duration;
  if (extraDriver) addonsCost += rates.extraDriver * duration;
  if (doorstepDelivery) addonsCost += rates.doorstepDelivery;
  addonsCost += rates.insurance[insurance] * duration;

  const subtotal = basePrice + addonsCost;
  
  // Discount
  const discountPercent = activeCoupon ? activeCoupon.discountPercent : 0;
  const discount = Math.round(subtotal * (discountPercent / 100));

  const taxes = Math.round((subtotal - discount) * 0.18); // 18% GST

  // Deposit rules: Only Luxury/Sports requires ₹20,000, others require ₹0
  const isLuxuryOrSports = selectedCar.category === 'Luxury' || selectedCar.category === 'Sports';
  const securityDeposit = isLuxuryOrSports ? 20000 : 0;
  
  const finalTotal = subtotal - discount + taxes;

  const handleApplyCoupon = () => {
    setCouponError('');
    setCouponSuccess('');
    
    if (!couponCode) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    const coupons = db.getCoupons();
    const matched = coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.isActive);

    if (matched) {
      setActiveCoupon(matched);
      setCouponSuccess(`Coupon Applied: ${matched.discountPercent}% Off!`);
    } else {
      setActiveCoupon(null);
      setCouponError('Invalid or expired coupon code.');
    }
  };

  const handleBookNow = () => {
    setIsSubmitting(true);

    setTimeout(() => {
      let currentUser = db.getCurrentUser();
      
      // If guest, auto login as test customer
      if (!currentUser) {
        currentUser = db.login('biki@godrive.in');
        window.dispatchEvent(new Event('auth-change'));
      }

      // Generate mock dates
      const today = new Date();
      const pickupDateStr = today.toISOString().split('T')[0];
      const returnDate = new Date(today);
      returnDate.setDate(today.getDate() + duration);
      const returnDateStr = returnDate.toISOString().split('T')[0];

      const newBooking: Booking = {
        id: 'B-' + Math.floor(100000 + Math.random() * 90000),
        vehicleId: selectedCar.id,
        userEmail: currentUser!.email,
        pickupLocation: '67/A, Vivekananda Rd, Azad Hind Bag, Kolkata',
        dropoffLocation: doorstepDelivery ? 'Customer Doorstep' : '67/A, Vivekananda Rd, Azad Hind Bag, Kolkata',
        pickupDate: pickupDateStr,
        pickupTime: '10:00',
        returnDate: returnDateStr,
        returnTime: '18:00',
        driverRequired: extraDriver,
        insuranceType: insurance,
        addOns: { gps, childSeat, doorstepDelivery },
        pricing: {
          basePrice,
          taxes,
          addonsCost,
          discount,
          securityDeposit,
          total: finalTotal
        },
        couponCode: activeCoupon?.code,
        status: 'Confirmed',
        paymentStatus: 'Paid',
        createdAt: new Date().toISOString()
      };

      // Change car status to Rented
      const updatedCar = { ...selectedCar, availability: 'Rented' as const };
      db.saveVehicle(updatedCar);
      db.saveBooking(newBooking);

      setIsSubmitting(false);
      setBookingConfirmed(newBooking.id);

      // Trigger Confetti!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });

      if (onBookingSuccess) {
        onBookingSuccess();
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-6 glass-panel border border-white/10 p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.4)]">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full filter blur-3xl pointer-events-none" />

      {bookingConfirmed ? (
        <div className="text-center py-12 flex flex-col items-center justify-center space-y-6 animate-scaleUp">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">Booking Confirmed!</h3>
            <p className="text-slate-400 mt-2">Your booking reference is <strong className="text-primary font-mono">{bookingConfirmed}</strong></p>
            <p className="text-slate-500 text-sm mt-1">Check your dashboard to view documents and track rewards.</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold hover:scale-105 transition-all cursor-pointer"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => {
                setBookingConfirmed(null);
                setSelectedCarId(initialVehicleId);
              }}
              className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              New Booking
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Inputs Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 h-max bg-primary/10 rounded-lg border border-primary/20 text-primary">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Rental Calculator</h3>
            </div>

            {/* Car Selector */}
            <div>
              <label className="block text-[10px] font-mono tracking-wider text-slate-400 mb-2 uppercase">
                Select Vehicle
              </label>
              <select
                value={selectedCarId}
                onChange={(e) => setSelectedCarId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-primary text-xs cursor-pointer"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.name} ({v.category}) - ₹{v.pricePerDay.toLocaleString()}/Day
                  </option>
                ))}
              </select>
            </div>

            {/* Duration Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase">
                  Rental Duration
                </label>
                <span className="text-xs font-semibold text-primary">{duration} Days</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>1 Day</span>
                <span>15 Days</span>
                <span>30 Days</span>
              </div>
            </div>

            {/* Insurance Tier */}
            <div>
              <label className="block text-[10px] font-mono tracking-wider text-slate-400 mb-2 uppercase">
                Insurance Coverage
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'Basic', label: 'Basic', desc: 'Included', cost: '₹0' },
                  { value: 'Standard', label: 'Standard', desc: 'Deductible', cost: '+₹300/d' },
                  { value: 'Premium', label: 'Premium', desc: 'Zero Liab.', cost: '+₹800/d' }
                ].map((tier) => (
                  <button
                    key={tier.value}
                    type="button"
                    onClick={() => setInsurance(tier.value as any)}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      insurance === tier.value
                        ? 'border-primary bg-primary/5 shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                        : 'border-white/10 bg-slate-900/40 hover:border-white/20'
                    }`}
                  >
                    <span className="text-xs font-bold text-white">{tier.label}</span>
                    <span className="text-[9px] text-slate-500 mt-0.5 line-clamp-1">{tier.desc}</span>
                    <span className="text-[10px] text-primary font-mono font-semibold mt-1.5">{tier.cost}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Add-ons */}
            <div>
              <label className="block text-[10px] font-mono tracking-wider text-slate-400 mb-3 uppercase">
                Premium Extras & Customizations
              </label>
              <div className="flex flex-col gap-2">
                {[
                  { state: gps, setState: setGps, label: 'GPS Navigator', cost: '₹150/day' },
                  { state: childSeat, setState: setChildSeat, label: 'Infant Child Seat', cost: '₹200/day' },
                  { state: extraDriver, setState: setExtraDriver, label: 'Additional Co-driver', cost: '₹350/day' },
                  { state: doorstepDelivery, setState: setDoorstepDelivery, label: 'Doorstep Delivery/Pickup', cost: '₹500 flat' }
                ].map((opt, idx) => (
                  <label
                    key={idx}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer select-none transition-all ${
                      opt.state
                        ? 'border-primary bg-primary/5'
                        : 'border-white/10 bg-slate-900/40 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={opt.state}
                        onChange={(e) => opt.setState(e.target.checked)}
                        className="rounded border-white/10 bg-slate-900 text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs font-medium text-slate-200">{opt.label}</span>
                    </div>
                    <span className="text-[10px] font-mono text-primary font-bold">{opt.cost}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Pricing Summary Section */}
          <div className="flex flex-col justify-between p-5 bg-slate-950/60 border border-white/5 rounded-2xl relative">
            <div className="space-y-4">
              <h4 className="text-xs font-mono tracking-widest text-slate-400 uppercase border-b border-white/10 pb-3">
                Fare Breakdown
              </h4>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Base Rental ({duration}d)</span>
                  <span className="text-white font-mono font-semibold">₹{basePrice.toLocaleString()}</span>
                </div>

                {(gps || childSeat || extraDriver || doorstepDelivery || insurance !== 'Basic') && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Add-ons & Insurance</span>
                    <span className="text-white font-mono font-semibold">+₹{addonsCost.toLocaleString()}</span>
                  </div>
                )}

                {activeCoupon && (
                  <div className="flex justify-between items-center text-emerald-400 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      Discount ({activeCoupon.discountPercent}%)
                    </span>
                    <span className="font-mono font-semibold">-₹{discount.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-slate-500">
                  <span>GST Tax (18%)</span>
                  <span className="font-mono">₹{taxes.toLocaleString()}</span>
                </div>

                <hr className="border-white/10 my-1" />

                <div className="flex justify-between items-center text-slate-400">
                  <span>Refundable Deposit</span>
                  <span className="font-mono font-semibold">₹{securityDeposit.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                  <span className="text-sm font-bold text-white">Estimated Total</span>
                  <span className="text-xl font-extrabold text-primary font-mono shadow-sm">
                    ₹{finalTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Coupon Code Input */}
            <div className="mt-6 pt-5 border-t border-white/10 space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Coupon (e.g. GODRIVE20)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs uppercase placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs hover:bg-white/10 hover:border-primary transition-all cursor-pointer font-bold shrink-0"
                >
                  Apply
                </button>
              </div>

              {couponError && <p className="text-[11px] text-red-400 font-medium">{couponError}</p>}
              {couponSuccess && <p className="text-[11px] text-emerald-400 font-medium">{couponSuccess}</p>}
            </div>

            {/* Book Now Button */}
            <button
              onClick={handleBookNow}
              disabled={isSubmitting}
              className="mt-5 w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs tracking-wider uppercase hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] hover:scale-[1.01] disabled:opacity-50 disabled:scale-100 disabled:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Confirm & Reserve Ride</span>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
