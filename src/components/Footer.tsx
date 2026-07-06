import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, MessageSquare } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-[#020206] border-t border-white/10 overflow-hidden pt-16 pb-8">
      {/* Decorative Orbs */}
      <div className="glow-orb w-96 h-96 bg-primary bottom-[-150px] left-[-150px]"></div>
      <div className="glow-orb w-96 h-96 bg-accent bottom-[-150px] right-[-150px]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2 group w-max">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white flex items-center justify-center border border-white/10 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
                <img 
                  src="/logo.jpg" 
                  alt="Go Drive Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-sans font-black text-xl tracking-wider text-white">GO DRIVE</span>
                <span className="text-[10px] tracking-widest text-slate-400 font-mono -mt-1">KOLKATA</span>
              </div>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              Experience the pinnacle of premium car rental services. Drive premium, fully-sanitized vehicles with transparent pricing, zero security issues, and 24/7 support.
            </p>
            {/* WhatsApp CTA */}
            <a
              href="https://wa.me/919875376183"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500 hover:text-white transition-all w-max"
            >
              <MessageSquare className="w-4 h-4 fill-emerald-400 group-hover:fill-white" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Contact Details Col */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-6 font-mono">
              Branch & Contacts
            </h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span>
                  67/A, Vivekananda Rd, Azad Hind Bag,<br />
                  Kolkata, West Bengal 700006
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <a href="tel:+919875376183" className="hover:text-primary transition-colors">
                  +91 98753 76183
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <a href="mailto:go.drive.kolkata@gmail.com" className="hover:text-primary transition-colors">
                  go.drive.kolkata@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-3 text-emerald-400">
                <Clock className="w-5 h-5 shrink-0" />
                <span>Open 24/7 for Rental Pickups</span>
              </li>
            </ul>
          </div>

          {/* Quick Links Col */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-6 font-mono">
              Quick Navigation
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <Link href="/cars" className="hover:text-primary hover:translate-x-1 transition-all inline-block">
                  Browse All Fleet
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary hover:translate-x-1 transition-all inline-block">
                  Contact & Map Locations
                </Link>
              </li>
              <li>
                <a href="#offers" className="hover:text-primary hover:translate-x-1 transition-all inline-block">
                  Special Offers
                </a>
              </li>
              <li>
                <a href="#rewards" className="hover:text-primary hover:translate-x-1 transition-all inline-block">
                  Membership Tiers
                </a>
              </li>
              <li>
                <a href="#corporate" className="hover:text-primary hover:translate-x-1 transition-all inline-block">
                  Corporate Rental Solutions
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Col */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-6 font-mono">
              Exclusive Privilege Club
            </h4>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Subscribe to receive updates on premium fleet additions and priority booking discounts.
            </p>
            <form className="flex flex-col gap-2.5" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter email address"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-white/5 border border-white/15 text-white font-medium hover:bg-primary hover:text-slate-950 hover:border-primary transition-all text-sm cursor-pointer"
              >
                Join Privilege Club
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Area */}
        <div className="border-t border-white/10 mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-xs gap-4">
          <p>© {currentYear} Go Drive Kolkata. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-300 transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 transition-colors cursor-pointer">Terms of Rental</span>
            <span className="hover:text-slate-300 transition-colors cursor-pointer">Cancellation Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
