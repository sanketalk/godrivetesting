'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, MessageSquare, ShieldAlert, CheckCircle } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import AiAssistant from '../../components/AiAssistant';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    // Simulate sending enquiry
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#020206] pt-28 pb-20 relative overflow-hidden">
        {/* Glows */}
        <div className="glow-orb w-96 h-96 bg-primary top-[15%] left-[-200px]" />
        <div className="glow-orb w-96 h-96 bg-accent bottom-[15%] right-[-200px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header */}
          <div className="text-center mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">Get In Touch</span>
            <h1 className="text-4xl font-extrabold text-white mt-1">Contact Go Drive</h1>
            <p className="text-slate-400 text-sm mt-2">Have questions? Reach out to our Kolkata headquarters or connect with emergency support.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            
            {/* Left Column: Form & Contacts */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Card 1 */}
                <div className="glass-panel border border-white/5 p-5 rounded-2xl space-y-4">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-bold">Contact Helpline</h4>
                    <p className="text-slate-400 text-xs mt-1">General queries & fleet assistance:</p>
                    <a href="tel:+919875376183" className="text-primary font-mono text-xs font-bold block mt-2 hover:underline">
                      +91 98753 76183
                    </a>
                  </div>
                </div>

                {/* Card 2 */}
                <div className="glass-panel border border-white/5 p-5 rounded-2xl space-y-4">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-bold">Email Support</h4>
                    <p className="text-slate-400 text-xs mt-1">Reservations & invoice questions:</p>
                    <a href="mailto:go.drive.kolkata@gmail.com" className="text-primary font-mono text-xs font-bold block mt-2 hover:underline">
                      go.drive.kolkata@gmail.com
                    </a>
                  </div>
                </div>

                {/* Card 3 */}
                <div className="glass-panel border border-white/5 p-5 rounded-2xl space-y-4">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-bold">Kolkata Head Office</h4>
                    <p className="text-slate-400 text-xs mt-1">Azad Hind Bag branch:</p>
                    <span className="text-slate-300 text-xs block mt-2 font-medium">
                      67/A, Vivekananda Rd, Kolkata - 700006
                    </span>
                  </div>
                </div>

                {/* Card 4 */}
                <div className="glass-panel border border-white/5 p-5 rounded-2xl space-y-4">
                  <div className="w-9 h-9 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-bold">Business Hours</h4>
                    <p className="text-slate-400 text-xs mt-1">Car pickups & drop-offs:</p>
                    <span className="text-emerald-400 text-xs font-mono font-bold block mt-2">
                      Open 24 Hours / 7 Days
                    </span>
                  </div>
                </div>

              </div>

              {/* Contact Form */}
              <div className="glass-panel border border-white/10 p-6 sm:p-8 rounded-3xl space-y-6 shadow-lg">
                <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">
                  Send Online Enquiry
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Full Name</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. Subhashish Sen" 
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/5 text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Email Address</label>
                      <input 
                        type="email" 
                        required 
                        placeholder="e.g. client@email.com" 
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/5 text-white" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-mono mb-1.5">Your Message / Enquiry</label>
                    <textarea 
                      rows={4} 
                      required 
                      placeholder="Specify your travel dates and requirements..." 
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/5 text-white"
                    />
                  </div>

                  {submitted && (
                    <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 font-semibold text-center flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>Thank you! Your enquiry has been logged successfully.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-bold text-xs uppercase tracking-wider hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-102 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </form>
              </div>

            </div>

            {/* Right Column: Google Maps & Roadside Emergency */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Google Maps Integration */}
              <div className="glass-panel border border-white/10 p-4 rounded-3xl overflow-hidden shadow-lg space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Google Maps Location
                </h3>
                <div className="relative w-full h-[320px] rounded-2xl overflow-hidden border border-white/5 bg-slate-950">
                  {/* Google maps standard embedding pointing to coordinates around Simla/Azad Hind Bag, Kolkata */}
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3684.062086202497!2d88.3653133!3d22.5861879!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a0277b364a43b2f%3A0xd675047c55a7ee60!2sGo%20Drive%20(Self%20drive%20car%20rental%20Kolkata)!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>

              {/* Emergency roadside assistance */}
              <div className="glass-panel border border-white/10 p-6 rounded-3xl shadow-lg bg-red-950/15 border-red-500/20 space-y-4">
                <div className="flex items-center gap-2.5 text-red-400">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  <h4 className="text-sm font-bold uppercase tracking-wider font-mono">
                    24/7 Roadside Emergency
                  </h4>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  In case of vehicle breakdown, flat tires, or traffic accidents, remain calm and park in a safe shoulder. Contact our dispatch support helpline immediately:
                </p>
                <div className="space-y-2 pt-2 text-xs font-mono">
                  <a href="tel:+919875376183" className="flex items-center gap-2 text-white font-bold hover:underline">
                    📞 Helpline: +91 98753 76183
                  </a>
                  <a href="https://wa.me/919875376183" className="flex items-center gap-2 text-emerald-400 font-bold hover:underline">
                    💬 WhatsApp Dispatch: Click here
                  </a>
                </div>
              </div>

            </div>

          </div>

        </div>
      </main>
      <Footer />
      <AiAssistant />
    </>
  );
}
