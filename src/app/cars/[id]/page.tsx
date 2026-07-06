'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Star, ShieldCheck, CheckCircle2, AlertTriangle, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import PricingCalculator from '../../../components/PricingCalculator';
import AiAssistant from '../../../components/AiAssistant';
import { db, Vehicle } from '../../../utils/mockDb';

export default function VehicleDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const carId = params.id as string;

  const [car, setCar] = useState<Vehicle | null>(null);
  const [similarCars, setSimilarCars] = useState<Vehicle[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    db.init();
    const fetchedCar = db.getVehicleById(carId);
    if (fetchedCar) {
      setCar(fetchedCar);
      
      // Get similar cars (same category, excluding current car)
      const allVehicles = db.getVehicles();
      const similar = allVehicles
        .filter(v => v.category === fetchedCar.category && v.id !== fetchedCar.id)
        .slice(0, 3);
      
      // If none, suggest any 3 cars
      if (similar.length === 0) {
        setSimilarCars(allVehicles.filter(v => v.id !== fetchedCar.id).slice(0, 3));
      } else {
        setSimilarCars(similar);
      }
    } else {
      // Car not found, redirect to fleet
      router.push('/cars');
    }
  }, [carId]);

  if (!car) {
    return (
      <div className="min-h-screen bg-[#020206] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Deposit rules: Only Luxury/Sports requires ₹20,000, others require ₹0
  const isLuxuryOrSports = car.category === 'Luxury' || car.category === 'Sports';
  const depositVal = isLuxuryOrSports ? 20000 : 0;

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#020206] pt-28 pb-20 relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="glow-orb w-96 h-96 bg-primary top-[10%] left-[-200px]" />
        <div className="glow-orb w-96 h-96 bg-accent top-[40%] right-[-200px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Back button */}
          <Link
            href="/cars"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-xs font-semibold font-mono tracking-wider mb-8 uppercase cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Fleet</span>
          </Link>

          {/* Grid Layout: Left Details, Right Widget */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column (Chassis, Viewer, Details) */}
            <div className="lg:col-span-7 space-y-8">
              {/* Title & Brand */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
                    {car.brand}
                  </span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs font-mono text-slate-400">
                    {car.category}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                  {car.brand} {car.name}
                </h1>
                <p className="text-slate-400 text-xs mt-3 leading-relaxed">
                  {car.description}
                </p>
              </div>

              {/* Premium Vehicle Image Gallery */}
              <div className="space-y-4">
                <div className="relative w-full h-[320px] sm:h-[450px] rounded-2xl border border-white/10 overflow-hidden shadow-lg bg-slate-950 group">
                  <img
                    src={car.images[activeImageIdx]}
                    alt={car.name}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                  
                  {/* Left / Right Carousel Navigation Arrows */}
                  {car.images.length > 1 && (
                    <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={() => setActiveImageIdx(prev => (prev - 1 + car.images.length) % car.images.length)}
                        className="w-10 h-10 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-primary hover:text-slate-950 hover:border-primary transition-all cursor-pointer font-bold text-lg"
                      >
                        ‹
                      </button>
                      <button
                        onClick={() => setActiveImageIdx(prev => (prev + 1) % car.images.length)}
                        className="w-10 h-10 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-primary hover:text-slate-950 hover:border-primary transition-all cursor-pointer font-bold text-lg"
                      >
                        ›
                      </button>
                    </div>
                  )}

                  {/* Availability Badge Overlay */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold border uppercase ${
                      car.availability === 'Available'
                        ? 'bg-emerald-950/85 border-emerald-500/30 text-emerald-400'
                        : car.availability === 'Rented'
                        ? 'bg-amber-950/85 border-amber-500/30 text-amber-400'
                        : 'bg-red-950/85 border-red-500/30 text-red-400'
                    }`}>
                      {car.availability}
                    </span>
                  </div>
                </div>

                {/* Thumbnails Row */}
                {car.images.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto py-1 no-scrollbar">
                    {car.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`w-20 h-14 rounded-xl border overflow-hidden shrink-0 transition-all cursor-pointer ${
                          activeImageIdx === idx
                            ? 'border-primary shadow-[0_0_10px_rgba(0,240,255,0.25)] scale-105'
                            : 'border-white/10 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Specifications */}
              <div className="glass-panel border border-white/5 p-6 rounded-2xl">
                <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 border-b border-white/5 pb-3 mb-4">
                  Vehicle Specifications
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 text-xs text-slate-400">
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-mono">Capacity</span>
                    <strong className="text-white text-sm block mt-0.5">{car.specs.seats} Seater</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-mono">Transmission</span>
                    <strong className="text-white text-sm block mt-0.5">{car.specs.transmission}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-mono">Fuel Style</span>
                    <strong className="text-white text-sm block mt-0.5">{car.specs.fuel}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-mono">Air Conditioning</span>
                    <strong className="text-white text-sm block mt-0.5">{car.specs.ac ? 'Climatronic AC' : 'Not Available'}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-mono">Luggage Capacity</span>
                    <strong className="text-white text-sm block mt-0.5">{car.specs.luggage} Bags (Large)</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-mono">Rating</span>
                    <strong className="text-white text-sm block mt-0.5 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                      {car.specs.rating} ({car.specs.tripsCount} trips)
                    </strong>
                  </div>
                </div>
              </div>

              {/* Features List */}
              <div className="glass-panel border border-white/5 p-6 rounded-2xl">
                <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 border-b border-white/5 pb-3 mb-4">
                  Premium Equipped Features
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                  {car.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rental Policies */}
              <div className="glass-panel border border-white/5 p-6 rounded-2xl space-y-4">
                <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 border-b border-white/5 pb-3 mb-2">
                  Rental Guidelines & Policy
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs leading-relaxed text-slate-400">
                  <div>
                    <h4 className="font-bold text-white mb-1">⛽ Fuel Policy</h4>
                    <p>
                      Like-to-like fuel terms. We hand over the vehicle with a specific fuel level (often full). Please return the car at the same level to avoid refueling charges.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">🛣️ Mileage Limit</h4>
                    <p>
                      150 kilometers per day are included. Excess kilometers are charged extra (e.g. ₹15 - ₹50 per kilometer based on category) at vehicle return.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">💳 Security Deposit</h4>
                    <p>
                      {depositVal > 0 ? (
                        <>
                          A refundable security deposit of <strong>₹{depositVal.toLocaleString()}</strong> is authorized on your card at checkout. This is refunded fully within 24 hours of vehicle check-in.
                        </>
                      ) : (
                        <>
                          <strong>No security deposit</strong> is required to rent this vehicle! You only pay the rental fee at checkout.
                        </>
                      )}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">❌ Cancellation Guidelines</h4>
                    <p>
                      Cancel for free up to 24 hours prior to booking start time. Cancellations inside 24 hours incur a penalty fee equivalent to 1 day's rental rate.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (Calculator widget) */}
            <div className="lg:col-span-5 sticky top-28 space-y-6">
              <PricingCalculator initialVehicleId={car.id} />
            </div>
          </div>

          {/* Similar Vehicles Section */}
          {similarCars.length > 0 && (
            <div className="mt-20 pt-10 border-t border-white/10">
              <h3 className="text-xl font-bold text-white mb-8">
                Similar Vehicles You May Like
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {similarCars.map(sCar => (
                  <Link
                    key={sCar.id}
                    href={`/cars/${sCar.id}`}
                    className="glass-panel border border-white/5 rounded-2xl overflow-hidden hover:border-primary/30 transition-all flex flex-col group"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={sCar.images[0]}
                        alt={sCar.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 right-2 text-[9px] font-mono bg-slate-950/80 px-2 py-0.5 rounded text-primary">
                        {sCar.category}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-mono">{sCar.brand}</span>
                        <h4 className="text-white font-bold text-sm truncate mt-0.5">{sCar.name}</h4>
                      </div>
                      <div className="flex justify-between items-baseline mt-4 border-t border-white/5 pt-3">
                        <span className="text-xs text-slate-500 font-mono">₹{sCar.pricePerDay.toLocaleString()}/Day</span>
                        <span className="text-xs font-bold text-primary hover:underline">Book Now →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <AiAssistant />
    </>
  );
}
