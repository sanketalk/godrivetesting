'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, ShieldAlert, Sparkles, Award, AppWindow, Building, 
  HelpCircle, Calendar, Star, CheckCircle, ChevronDown, ChevronUp, Clock 
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BookingWidget from '../components/BookingWidget';
import AiAssistant from '../components/AiAssistant';
import { db, Review, Vehicle } from '../utils/mockDb';

export default function Home() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [featuredVehicles, setFeaturedVehicles] = useState<Vehicle[]>([]);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });

  // Stats Counters state
  const [stats, setStats] = useState({ cars: 0, customers: 0, support: 0, locations: 0 });

  useEffect(() => {
    db.init();
    setReviews(db.getReviews());
    // Get top 3 rated cars
    const cars = db.getVehicles().slice(2, 5);
    setFeaturedVehicles(cars);

    // Countdown Timer logic
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 }; // reset
      });
    }, 1000);

    // Count Up Stats logic
    const duration = 1500; // ms
    const steps = 30;
    const stepTime = duration / steps;
    let step = 0;

    const statsTimer = setInterval(() => {
      step++;
      setStats({
        cars: Math.min(Math.floor((500 / steps) * step), 500),
        customers: Math.min(Math.floor((10000 / steps) * step), 10000),
        support: 24, // constant
        locations: Math.min(Math.floor((50 / steps) * step), 50)
      });

      if (step >= steps) {
        clearInterval(statsTimer);
        // Set exact values at end
        setStats({ cars: 500, customers: 10000, support: 24, locations: 50 });
      }
    }, stepTime);

    return () => {
      clearInterval(timer);
      clearInterval(statsTimer);
    };
  }, []);

  const whyChooseUs = [
    { title: '24/7 Roadside Assistance', desc: 'Breakdown support anytime, anywhere in West Bengal.' },
    { title: 'Fully Sanitized Cars', desc: 'Rigorous multi-point sanitization prior to every key handover.' },
    { title: 'Flexible Rental Plans', desc: 'Rent by the hour, day, week, or select long-term subscription.' },
    { title: 'Instant Online Booking', desc: 'Seamless booking and secure cardless checkouts in under 2 minutes.' },
    { title: 'Affordable Pricing', desc: 'Highly competitive local rates with clean breakdown, no surprise additions.' },
    { title: 'Premium Collection', desc: 'From budget hatchbacks to Porsche sportscars and Tesla EVs.' },
    { title: 'Airport Pick & Drop', desc: 'Direct delivery right to Netaji Subhash Chandra Bose Airport terminal.' },
    { title: 'Corporate Solutions', desc: 'Tailored corporate fleets with monthly consolidated billing.' },
    { title: 'Transparent Costing', desc: '100% upfront quote. Zero hidden costs, zero deposit headaches.' },
    { title: 'Zero Hidden Charges', desc: 'What you calculate is what you pay. Full transparency is our promise.' }
  ];

  const faqItems = [
    { q: 'What documents are required to rent a self-drive car?', a: 'You need to upload a valid Indian Driving License (must be at least 21 years old and held for more than 1 year) and a government-approved identity card (Aadhaar Card, Passport, or Voter ID). International drivers require an International Driving Permit (IDP) along with their national license.' },
    { q: 'Is there a security deposit required?', a: 'No security deposit is required for Hatchback/Economy, Sedan/SUV. It is only needed for Luxury/Sports (₹20,000). The deposit is fully refundable instantly within 24 hours of returning the vehicle in its original condition.' },
    { q: 'What is the fuel policy?', a: 'We operate on a "Like-to-Like" fuel policy. The vehicle will be handed over to you with a certain amount of fuel (usually full), and you must return it with the same level. If returned with less, refueling charges plus a small convenience fee will apply.' },
    { q: 'Can I cancel or modify my reservation?', a: 'Yes. Cancellations made more than 24 hours before the pickup time are completely free and eligible for a 100% refund. Cancellations made within 24 hours of pickup will incur a flat cancellation charge equal to 1 day\'s rental fee.' },
    { q: 'Are there any mileage limits?', a: 'All our rentals come with standard mileage of 150 km/day. Excess usage is charged per kilometer starting at ₹12/km for Hatchbacks up to ₹75/km for Luxury sports cars. We also offer "Unlimited Kilometers" add-ons during the checkout stage.' },
    { q: 'What happens in case of an accident or breakdown?', a: 'We provide 24/7 Roadside Assistance. In case of any incident, immediately park safely, call our support helpline (+91 98753 76183), and do not attempt repairs yourself. Depending on your chosen insurance cover, accidental liability ranges from a maximum deductible limit down to zero liability.' }
  ];

  const membershipTiers = [
    { name: 'Bronze', points: 'Entry Level', discount: '5% Off', color: 'border-amber-700 bg-amber-950/10 text-amber-500', benefits: ['Standard support', '5% discount on all bookings', 'Earn 1 point per ₹10 spent'] },
    { name: 'Silver', points: '500+ Points', discount: '10% Off', color: 'border-slate-400 bg-slate-800/20 text-slate-300', benefits: ['Priority booking line', '10% discount on bookings', 'Free co-driver registration', '1.2x points multiplier'] },
    { name: 'Gold', points: '1500+ Points', discount: '15% Off', color: 'border-yellow-500 bg-yellow-950/10 text-yellow-500', benefits: ['Express pick-up & drop', '15% discount on bookings', 'Free category upgrades (subject to availability)', '1.5x points multiplier'] },
    { name: 'Platinum', points: '3000+ Points', discount: '20% Off', color: 'border-cyan-400 bg-cyan-950/15 text-cyan-400', benefits: ['Dedicated Account Manager', '20% flat discount on bookings', 'Guaranteed free vehicle upgrades', 'Zero security deposit requirement', '2.0x points multiplier'] }
  ];

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#020206] pt-20 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="glow-orb w-96 h-96 bg-primary top-[10%] left-[-150px]" />
        <div className="glow-orb w-[500px] h-[500px] bg-accent top-[40%] right-[-200px]" />

        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 cyber-grid">
          <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
            {/* Tagline Badge */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono uppercase tracking-widest"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>THE ULTIMATE DRIVE IN KOLKATA</span>
            </motion.div>

            {/* Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl sm:text-7xl font-sans font-black tracking-tight text-white"
            >
              Drive Your Journey with <br />
              <span className="text-gradient-cyan">Go Drive</span>
            </motion.h1>

            {/* Subheading */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="max-w-2xl mx-auto text-lg text-slate-300 font-medium"
            >
              Affordable, Reliable, and Premium Car Rentals for Every Occasion.
            </motion.p>

            {/* CTAs */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-wrap justify-center gap-4 pt-4"
            >
              <a
                href="#booking"
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold tracking-wide uppercase hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:scale-105 transition-all cursor-pointer"
              >
                Book Now
              </a>
              <Link
                href="/cars"
                className="px-8 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold tracking-wide uppercase hover:bg-white/10 hover:border-primary transition-all"
              >
                View Fleet
              </Link>
            </motion.div>

            {/* Live Counters */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-16 max-w-4xl mx-auto"
            >
              {[
                { val: stats.cars, suffix: '+', label: 'Premium Fleet Cars' },
                { val: stats.customers, suffix: '+', label: 'Satisfied Customers' },
                { val: stats.support, suffix: '/7', label: 'Customer Support' },
                { val: stats.locations, suffix: '+', label: 'Pick-up Locations' }
              ].map((s, idx) => (
                <div key={idx} className="p-4 rounded-2xl glass-panel border border-white/5 flex flex-col items-center">
                  <span className="text-3xl font-extrabold text-white font-mono">
                    {formatNumber(s.val)}{s.suffix}
                  </span>
                  <span className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
                    {s.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Booking Widget Section */}
        <section id="booking" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-30">
          <BookingWidget />
        </section>

        {/* Fleet Showcase Highlights */}
        <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Featured Cars</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">Discover Our Premium Fleet</h2>
            </div>
            <Link
              href="/cars"
              className="text-primary hover:text-primary-dark font-bold text-sm flex items-center gap-1 mt-4 md:mt-0 hover:underline"
            >
              <span>Explore full catalog ({db.getVehicles().length} cars)</span> →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredVehicles.map((car) => (
              <div 
                key={car.id} 
                className="glass-panel rounded-3xl overflow-hidden border border-white/10 flex flex-col h-full group hover:border-primary/40 transition-colors shadow-lg"
              >
                {/* Image Cover */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={car.images[0]}
                    alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-slate-950/80 border border-white/10 text-xs font-mono font-semibold text-primary">
                    {car.category}
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-slate-400 text-xs font-mono uppercase">{car.brand}</h4>
                        <h3 className="text-lg font-bold text-white mt-1">{car.name}</h3>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-500 bg-yellow-950/20 border border-yellow-500/20 px-2 py-0.5 rounded-lg text-xs font-semibold">
                        <Star className="w-3.5 h-3.5 fill-yellow-500" />
                        <span>{car.specs.rating}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-6 text-xs text-slate-400 font-mono">
                      <div className="bg-white/5 p-2 rounded-xl text-center">
                        <span className="block text-white font-semibold">{car.specs.seats} Seater</span>
                      </div>
                      <div className="bg-white/5 p-2 rounded-xl text-center">
                        <span className="block text-white font-semibold truncate">{car.specs.transmission}</span>
                      </div>
                      <div className="bg-white/5 p-2 rounded-xl text-center">
                        <span className="block text-white font-semibold">{car.specs.fuel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono block">Daily Rate</span>
                      <span className="text-xl font-extrabold text-primary font-mono">₹{car.pricePerDay.toLocaleString()}</span>
                    </div>
                    <Link
                      href={`/cars/${car.id}`}
                      className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-200 text-xs font-bold hover:bg-primary hover:text-slate-950 hover:border-primary transition-all"
                    >
                      Book & Customise
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Go Drive */}
        <section className="py-24 bg-slate-950/40 border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Uncompromising Quality</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">Why Rental Enthusiasts Trust Us</h2>
              <p className="text-slate-400 text-sm mt-3">From booking to delivery, we prioritize a luxury vehicle standard and total fare transparency.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {whyChooseUs.map((item, idx) => (
                <div key={idx} className="glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between hover:border-primary/20 transition-all">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mb-4">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-bold leading-snug">{item.title}</h4>
                    <p className="text-slate-400 text-xs mt-2 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Special Offers Section */}
        <section id="offers" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Promo Left */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Limited Time Privileges</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">Exclusive Promotions</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Take advantage of our high-value seasonal offers. Claim direct coupon codes below inside our live calculator for instant savings.
              </p>

              {/* Countdown Timer */}
              <div className="p-5 rounded-2xl bg-primary/5 border border-primary/20 max-w-md">
                <p className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary animate-pulse" />
                  <span>Monsoon Deals Expiry</span>
                </p>
                <div className="flex gap-4 mt-3 text-center">
                  {[
                    { label: 'Hours', val: timeLeft.hours },
                    { label: 'Minutes', val: timeLeft.minutes },
                    { label: 'Seconds', val: timeLeft.seconds }
                  ].map((t, idx) => (
                    <div key={idx} className="flex flex-col">
                      <span className="text-3xl font-bold text-white font-mono bg-slate-950 px-3 py-1.5 rounded-lg border border-white/5">
                        {String(t.val).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] text-slate-500 mt-1 uppercase font-mono">{t.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Offer Cards Right */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Offer 1 */}
              <div className="glass-panel border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between h-64 hover:border-primary/40 transition-colors">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full filter blur-xl" />
                <div>
                  <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md">
                    20% Discount
                  </span>
                  <h4 className="text-white font-bold text-lg mt-3">Welcome Privileges</h4>
                  <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                    First time renting with Go Drive? Use our welcome code to save on premium rides.
                  </p>
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
                  <span className="text-xs font-mono text-slate-500">CODE: <strong className="text-white">GODRIVE20</strong></span>
                  <a href="#booking" className="text-primary text-xs font-bold hover:underline">Apply Now →</a>
                </div>
              </div>

              {/* Offer 2 */}
              <div className="glass-panel border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between h-64 hover:border-accent/40 transition-colors">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full filter blur-xl" />
                <div>
                  <span className="text-[10px] font-mono text-accent font-bold uppercase tracking-wider bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-md">
                    30% Discount
                  </span>
                  <h4 className="text-white font-bold text-lg mt-3">Weekend Escapes</h4>
                  <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                    Planning a trip to Digha or Mandarmani? Save big on SUV or luxury rides.
                  </p>
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
                  <span className="text-xs font-mono text-slate-500">CODE: <strong className="text-white">WEEKEND30</strong></span>
                  <a href="#booking" className="text-accent text-xs font-bold hover:underline">Apply Now →</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Membership & Rewards */}
        <section id="rewards" className="py-24 bg-slate-950/40 border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Privilege Tier Club</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">Go Drive Rewards & Membership</h2>
              <p className="text-slate-400 text-sm mt-3">
                Accumulate reward points with every rental mileage. Level up your loyalty tier to access exclusive rates, priority bookings, and zero-security deposit terms.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {membershipTiers.map((tier) => (
                <div 
                  key={tier.name} 
                  className={`border rounded-3xl p-6 flex flex-col justify-between h-[380px] glass-panel ${tier.color} shadow-lg`}
                >
                  <div>
                    <div className="flex justify-between items-center border-b border-white/10 pb-4">
                      <span className="font-sans font-black text-xl uppercase tracking-wider">{tier.name}</span>
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="mt-4">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Privilege Reward</span>
                      <p className="text-2xl font-black text-white mt-1">{tier.discount}</p>
                      <p className="text-xs text-slate-500 mt-1 font-mono">{tier.points}</p>
                    </div>
                    <ul className="mt-6 space-y-2.5">
                      {tier.benefits.map((b, idx) => (
                        <li key={idx} className="text-xs text-slate-400 flex items-start gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-white/40 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href="/dashboard"
                    className="w-full py-2.5 rounded-xl border border-white/10 text-slate-200 text-xs font-bold text-center hover:bg-white/5 hover:border-white/20 transition-all mt-6"
                  >
                    Check My Points
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Customer Reviews Section */}
        <section className="py-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Verified Testimonials</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">Reviews from Real Drivers</h2>
            </div>
          </div>

          {/* Testimonial Marquee Container */}
          <div className="flex w-[200%] gap-6 animate-scroll-carousel hover:[animation-play-state:paused] py-4">
            {/* Double the list for infinite looping */}
            {[...reviews, ...reviews].map((rev, idx) => (
              <div 
                key={idx} 
                className="w-[320px] sm:w-[400px] shrink-0 glass-panel border border-white/5 p-6 rounded-3xl flex flex-col justify-between h-48 relative"
              >
                <div>
                  <div className="flex gap-1 text-yellow-500 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-3.5 h-3.5 ${i < Math.floor(rev.rating) ? 'fill-yellow-500' : 'text-slate-700'}`} 
                      />
                    ))}
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed italic line-clamp-3">
                    "{rev.comment}"
                  </p>
                </div>
                
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/5">
                  <img
                    src={rev.userImage}
                    alt={rev.userName}
                    className="w-9 h-9 rounded-full object-cover border border-white/10"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-white">{rev.userName}</h5>
                    <p className="text-[10px] text-slate-500 font-mono">{rev.userRole}</p>
                  </div>
                  <span className="ml-auto text-[9px] font-mono text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-0.5">
                    Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Corporate Rentals & Mobile App Promotion */}
        <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Corporate Rentals */}
          <div id="corporate" className="glass-panel border border-white/10 p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between min-h-[380px] shadow-lg">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full filter blur-3xl pointer-events-none" />
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center">
                <Building className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-bold text-white">Go Drive Corporate Fleet Solutions</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Streamline employee transportation and business travel. Go Drive offers dedicated account managers, consolidated monthly billing, and flexible long-term leasing for corporate entities in Kolkata.
              </p>
              <ul className="grid grid-cols-2 gap-3 text-xs text-slate-400 font-mono pt-4">
                <li className="flex items-center gap-2">• Consolidated Monthly Billing</li>
                <li className="flex items-center gap-2">• Dedicated Account Manager</li>
                <li className="flex items-center gap-2">• Fleet Maintenance Included</li>
                <li className="flex items-center gap-2">• Special Enterprise Discounts</li>
              </ul>
            </div>
            <Link
              href="/contact"
              className="w-max px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-200 text-xs font-bold hover:bg-accent hover:text-white hover:border-accent transition-all mt-6"
            >
              Consult Corporate Relations
            </Link>
          </div>

          {/* Mobile App Promotion */}
          <div className="glass-panel border border-white/10 p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between min-h-[380px] shadow-lg">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full filter blur-3xl pointer-events-none" />
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                <AppWindow className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-bold text-white">Unlock App-Only Rental Benefits</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Download the Go Drive mobile app to experience one-tap bookings, real-time vehicle GPS tracking, digital rental agreements, and exclusive push notification flash discounts.
              </p>
              <div className="flex gap-4 pt-4">
                <div className="flex flex-col bg-slate-950 p-3 rounded-xl border border-white/5 text-center flex-1">
                  <span className="text-white font-bold text-sm">iOS Store</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">COMING SOON</span>
                </div>
                <div className="flex flex-col bg-slate-950 p-3 rounded-xl border border-white/5 text-center flex-1">
                  <span className="text-white font-bold text-sm">Android App</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">COMING SOON</span>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-slate-500 mt-6 font-mono">
              📱 APPS UNDER FINAL STAGING AND SECURITY AUDIT.
            </div>
          </div>
        </section>

        {/* FAQs Section */}
        <section className="py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Rental Guide FAQ</span>
            <h2 className="text-3xl font-bold text-white mt-2">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <div 
                key={idx} 
                className="rounded-2xl border border-white/10 overflow-hidden glass-panel"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-white flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-primary shrink-0" />
                    {item.q}
                  </span>
                  {activeFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {activeFaq === idx && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-1 text-slate-400 text-xs leading-relaxed border-t border-white/5 bg-slate-950/40">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
      <AiAssistant />
    </>
  );
}
