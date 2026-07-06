'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Star, Shield, HelpCircle, Eye, Search, SlidersHorizontal, Loader2 } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import AiAssistant from '../../components/AiAssistant';
import { db, Vehicle } from '../../utils/mockDb';

function FleetShowcaseContent() {
  const searchParams = useSearchParams();
  
  // URL Search Parameters
  const initialCategory = searchParams.get('category') || 'All';
  const urlSearchTerm = searchParams.get('pickupLoc') || '';

  // Page States
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [activeImageIdxs, setActiveImageIdxs] = useState<Record<string, number>>({});

  useEffect(() => {
    db.init();
    const allVehicles = db.getVehicles();
    setVehicles(allVehicles);
    
    // Initialise active image indexes for carousal
    const idxs: Record<string, number> = {};
    allVehicles.forEach(v => {
      idxs[v.id] = 0;
    });
    setActiveImageIdxs(idxs);
  }, []);

  // Filter & Sort Logic
  useEffect(() => {
    let result = [...vehicles];

    // Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(v => v.category === selectedCategory);
    }

    // Search Query (filters by name, brand, or features)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        v => v.name.toLowerCase().includes(q) || 
             v.brand.toLowerCase().includes(q) ||
             v.category.toLowerCase().includes(q)
      );
    }

    // Sort Logic
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.pricePerDay - b.pricePerDay);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.pricePerDay - a.pricePerDay);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.specs.rating - a.specs.rating);
    } else {
      // popular / default
      result.sort((a, b) => b.specs.tripsCount - a.specs.tripsCount);
    }

    setFilteredVehicles(result);
  }, [vehicles, selectedCategory, searchQuery, sortBy]);

  const categories = ['All', 'Economy', 'Hatchback', 'Sedan', 'SUV', 'Luxury', 'Electric', 'Vans'];

  const nextImage = (carId: string, maxImages: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIdxs(prev => ({
      ...prev,
      [carId]: (prev[carId] + 1) % maxImages
    }));
  };

  const prevImage = (carId: string, maxImages: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIdxs(prev => ({
      ...prev,
      [carId]: (prev[carId] - 1 + maxImages) % maxImages
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
      {/* Page Title */}
      <div className="mb-10 text-center sm:text-left">
        <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Go Drive Showroom</span>
        <h1 className="text-4xl font-extrabold text-white mt-1">Explore Our Premium Fleet</h1>
        <p className="text-slate-400 text-sm mt-2">Filter and select from our high-end vehicle rentals available for self-drive in Kolkata.</p>
      </div>

      {/* Search and Filters Bar */}
      <div className="glass-panel border border-white/10 p-5 rounded-2xl mb-10 flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by brand or model..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/5 text-white placeholder-slate-500 focus:outline-none focus:border-primary text-xs"
          />
        </div>

        {/* Category Scrollbar */}
        <div className="w-full md:w-auto overflow-x-auto flex gap-2 no-scrollbar py-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-primary border-primary text-slate-950 shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20'
              }`}
            >
              {cat === 'Electric' ? 'Electric Vehicles' : cat}
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full md:w-40 px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-white focus:outline-none focus:border-primary text-xs cursor-pointer"
          >
            <option value="popular">Popularity</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Rating</option>
          </select>
        </div>
      </div>

      {/* Fleet Grid */}
      {filteredVehicles.length === 0 ? (
        <div className="text-center py-20 bg-slate-950/20 border border-white/5 rounded-3xl">
          <HelpCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white">No Vehicles Match Your Filters</h3>
          <p className="text-slate-500 text-sm mt-2">Try adjusting your search criteria or switching categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVehicles.map((car) => {
            const currentImgIdx = activeImageIdxs[car.id] || 0;
            return (
              <div 
                key={car.id} 
                className="glass-panel rounded-3xl overflow-hidden border border-white/10 flex flex-col h-full group hover:border-primary/30 hover:shadow-[0_0_30px_rgba(0,240,255,0.05)] transition-all duration-300 relative"
              >
                {/* Image Slider */}
                <div className="relative h-60 overflow-hidden bg-slate-950">
                  <img
                    src={car.images[currentImgIdx]}
                    alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  
                  {/* Left / Right Carousel arrows on hover */}
                  {car.images.length > 1 && (
                    <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={(e) => prevImage(car.id, car.images.length, e)}
                        className="w-8 h-8 rounded-lg bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-primary hover:text-slate-950 hover:border-primary transition-colors cursor-pointer"
                      >
                        ‹
                      </button>
                      <button
                        onClick={(e) => nextImage(car.id, car.images.length, e)}
                        className="w-8 h-8 rounded-lg bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-primary hover:text-slate-950 hover:border-primary transition-colors cursor-pointer"
                      >
                        ›
                      </button>
                    </div>
                  )}

                  {/* Top Badge Overlay */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold border uppercase ${
                      car.availability === 'Available'
                        ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-400'
                        : car.availability === 'Rented'
                        ? 'bg-amber-950/80 border-amber-500/30 text-amber-400'
                        : 'bg-red-950/80 border-red-500/30 text-red-400'
                    }`}>
                      {car.availability}
                    </span>
                  </div>

                  <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded-lg bg-slate-950/80 border border-white/10 text-[10px] font-mono text-slate-300">
                    {car.category}
                  </div>

                  {/* Dot Indicators */}
                  {car.images.length > 1 && (
                    <div className="absolute bottom-4 inset-x-0 flex justify-center gap-1.5">
                      {car.images.map((_, dotIdx) => (
                        <span 
                          key={dotIdx}
                          className={`w-1.5 h-1.5 rounded-full transition-all ${
                            currentImgIdx === dotIdx ? 'bg-primary w-3' : 'bg-white/30'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Body Details */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div>
                    {/* Brand & Name & Rating */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-slate-500 text-xs font-mono uppercase">{car.brand}</h4>
                        <h3 className="text-lg font-bold text-white mt-1 group-hover:text-primary transition-colors">{car.name}</h3>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-500 bg-yellow-950/20 border border-yellow-500/20 px-2 py-0.5 rounded-lg text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-yellow-500" />
                        <span>{car.specs.rating}</span>
                      </div>
                    </div>

                    {/* Spec badges grid */}
                    <div className="grid grid-cols-2 gap-2.5 mt-5 text-[11px] text-slate-400 font-mono">
                      <div className="bg-slate-900/50 p-2.5 rounded-xl border border-white/5 flex justify-between items-center">
                        <span>Capacity:</span>
                        <span className="text-white font-bold">{car.specs.seats} Seats</span>
                      </div>
                      <div className="bg-slate-900/50 p-2.5 rounded-xl border border-white/5 flex justify-between items-center">
                        <span>Transmission:</span>
                        <span className="text-white font-bold truncate max-w-[60px]" title={car.specs.transmission}>{car.specs.transmission}</span>
                      </div>
                      <div className="bg-slate-900/50 p-2.5 rounded-xl border border-white/5 flex justify-between items-center">
                        <span>Fuel Type:</span>
                        <span className="text-white font-bold">{car.specs.fuel}</span>
                      </div>
                      <div className="bg-slate-900/50 p-2.5 rounded-xl border border-white/5 flex justify-between items-center">
                        <span>Air Conditioning:</span>
                        <span className="text-white font-bold">{car.specs.ac ? 'AC' : 'Non-AC'}</span>
                      </div>
                    </div>

                    {/* Additional Specifications Revealed on Hover */}
                    <div className="max-h-0 opacity-0 group-hover:max-h-16 group-hover:opacity-100 group-hover:mt-4 transition-all duration-300 overflow-hidden border-t border-white/5 pt-3">
                      <h5 className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Features Included:</h5>
                      <p className="text-[11px] text-slate-400 truncate mt-1">
                        {car.features.join(' • ')}
                      </p>
                    </div>
                  </div>

                  {/* Actions / Booking Footer */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono block">Day Rate</span>
                      <span className="text-xl font-extrabold text-primary font-mono">₹{car.pricePerDay.toLocaleString()}</span>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/cars/${car.id}`}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/cars/${car.id}`}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs uppercase tracking-wide shadow-[0_0_10px_rgba(0,240,255,0.1)] hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:scale-105 transition-all"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function FleetShowcase() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#020206] pt-24 pb-20 relative overflow-hidden">
        {/* Glow Orbs */}
        <div className="glow-orb w-96 h-96 bg-primary top-[15%] left-[-200px]" />
        <div className="glow-orb w-96 h-96 bg-accent bottom-[25%] right-[-200px]" />

        <Suspense fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-slate-400 font-mono mt-4">Loading Go Drive Showroom...</p>
          </div>
        }>
          <FleetShowcaseContent />
        </Suspense>
      </main>
      <Footer />
      <AiAssistant />
    </>
  );
}
