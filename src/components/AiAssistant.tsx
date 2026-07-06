'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { MessageSquare, X, Send, Bot, User, Compass, HelpCircle, ShieldAlert } from 'lucide-react';
import { db, Vehicle } from '../utils/mockDb';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: Date;
  recommendations?: Vehicle[];
}

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const initChat = () => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: "Namaste! Welcome to Go Drive. I am your AI Rental Assistant. I can recommend the perfect car for your journey, estimate costs, or explain our zero-hidden-charge policies. How can I help you today?",
          timestamp: new Date()
        }
      ]);
    }
  };

  useEffect(() => {
    if (isOpen) {
      initChat();
    }
  }, [isOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const presetPrompts = [
    { label: '🚙 Suggest family SUV', text: 'Recommend an SUV for a family trip' },
    { label: '🛡️ Explain insurance options', text: 'What are the insurance options?' },
    { label: '📄 Required documents', text: 'What documents are required for renting?' },
    { label: '⚡ Luxury EV recommendations', text: 'Recommend an electric or premium luxury car' }
  ];

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const response = generateAiResponse(textToSend.toLowerCase());
      setMessages(prev => [...prev, response]);
      setIsTyping(false);
    }, 1500);
  };

  const generateAiResponse = (query: string): Message => {
    const vehicles = db.getVehicles();
    let text = '';
    let recommendations: Vehicle[] = [];

    if (query.includes('suv') || query.includes('family') || query.includes('people') || query.includes('group')) {
      const suvs = vehicles.filter(v => v.category === 'SUV' || v.category === 'Vans');
      text = "For family trips or groups, I highly recommend our premium SUVs and Vans. The Toyota Fortuner (7-seater) is perfect for offroad/highways, and the Kia Carnival (9-seater Limousine) offers maximum luxury and space. Here are our available options:";
      recommendations = suvs;
    } else if (query.includes('electric') || query.includes('ev') || query.includes('tesla')) {
      const evs = vehicles.filter(v => v.category === 'Electric');
      text = "Experience the future of driving with our fully-charged Electric Vehicles. Our Tesla Model 3 Performance offers exceptional range, zero emissions, and premium smart driving features:";
      recommendations = evs;
    } else if (query.includes('luxury') || query.includes('sport') || query.includes('premium') || query.includes('porsche')) {
      const luxury = vehicles.filter(v => v.category === 'Luxury' || v.category === 'Sports' || v.id === 'v6');
      text = "Indulge in pure speed and class. Our Porsche 911 Carrera S is the pinnacle of luxury sports rental in Kolkata. Perfect for making an impression or celebrating special occasions:";
      recommendations = luxury;
    } else if (query.includes('cheap') || query.includes('budget') || query.includes('economy') || query.includes('hatchback')) {
      const economy = vehicles.filter(v => v.category === 'Economy' || v.category === 'Hatchback');
      text = "Navigating Kolkata city traffic? Our economical hatchbacks like the Maruti Swift and Hyundai i20 are pocket-friendly, easy to park, and highly fuel-efficient:";
      recommendations = economy;
    } else if (query.includes('insurance') || query.includes('damage') || query.includes('accident')) {
      text = "Go Drive offers three flexible insurance packages:\n\n1. **Basic Cover**: Included by default. Comes with zero security deposit for Economy/Sedan/SUV, and a refundable accidental deposit of ₹20,000 for Luxury/Sports.\n2. **Standard Cover**: Reduces your liability significantly.\n3. **Premium Full Cover (Zero Liability)**: Covers body scratches, tires, and glass for full peace of mind!\n\nYou can select these inside the reservation calculator!";
    } else if (query.includes('document') || query.includes('kyc') || query.includes('licence') || query.includes('license') || query.includes('id')) {
      text = "To drive our self-drive cars, we require:\n1. A **Valid Driving License** (must be at least 21 years old and held for 1+ years).\n2. A **Government-issued ID** (Aadhaar Card, Passport, or Voter ID).\n\nYou can upload scans of these securely in your Customer Dashboard right after booking to complete KYC verification!";
    } else if (query.includes('deposit') || query.includes('security')) {
      text = "Our updated security deposit policy is highly customer-friendly:\n\n• **Economy/Hatchback**: ₹0 (No deposit needed!)\n• **Sedan/SUV**: ₹0 (No deposit needed!)\n• **Luxury/Sports**: ₹20,000 (Refundable within 24 hours of car return)\n\nWe trust our drivers! You only pay the daily rental fee for standard cars.";
    } else if (query.includes('price') || query.includes('rent') || query.includes('cost') || query.includes('book')) {
      text = "Daily rental rates range from ₹1,800/day for Swift up to ₹25,000/day for the Porsche 911. We offer built-in discounts (up to 30%) for monthly or corporate packages. You can use code **GODRIVE20** to get 20% off your booking! Check out our Fleet page to calculate prices live.";
    } else if (query.includes('whatsapp') || query.includes('call') || query.includes('phone') || query.includes('contact') || query.includes('number') || query.includes('support') || query.includes('email')) {
      text = "You can contact our support dispatch team instantly:\n\n📞 **Phone/Helpline**: +91 98753 76183\n💬 **WhatsApp Support**: https://wa.me/919875376183\n✉️ **Email Support**: go.drive.kolkata@gmail.com\n\nWe are available 24/7 for rental assistance and bookings!";
    } else if (query.includes('kolkata') || query.includes('address') || query.includes('location')) {
      text = "Go Drive is headquartered at **67/A, Vivekananda Rd, Azad Hind Bag, Kolkata, 700006**. We also provide doorstep delivery anywhere in Kolkata (airport, railway station, or hotels) for a small delivery charge!";
    } else if (query.includes('hi') || query.includes('hello') || query.includes('hey') || query.includes('help') || query.includes('menu')) {
      text = "Hello! I am your Go Drive Assistant. How can I help you today?\n\nYou can ask me:\n• *'Recommend an SUV'*\n• *'What are the security deposit rules?'*\n• *'How can I contact support?'*\n• *'What documents are needed?'*";
    } else {
      text = "I'm not sure about that specific query. However, I'd be happy to help you with booking procedures, fleet specifications, or finding a car. Feel free to browse our premium collection using the link below, or ask me to recommend a car based on your group size!";
    }

    return {
      id: Math.random().toString(),
      sender: 'ai',
      text,
      timestamp: new Date(),
      recommendations: recommendations.length > 0 ? recommendations : undefined
    };
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-primary to-accent text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.4)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] hover:scale-110 transition-all duration-300 cursor-pointer relative"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 border border-dark-bg animate-ping" />
        )}
      </button>

      {/* Chat Drawer */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-[350px] sm:w-[400px] h-[500px] rounded-2xl glass-panel border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-scaleUp">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-dark-surface to-slate-900 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Go Drive AI Copilot</h4>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[10px] text-slate-400 font-mono">Always online</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Message Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 no-scrollbar">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div className="max-w-[80%] space-y-2">
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-primary to-primary-dark text-slate-950 font-medium'
                        : 'bg-white/5 border border-white/10 text-slate-300'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>

                  {/* Recommendations */}
                  {msg.recommendations && (
                    <div className="grid grid-cols-1 gap-2 mt-2">
                      {msg.recommendations.map(car => (
                        <div key={car.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5 flex gap-3 hover:border-primary/40 transition-colors">
                          <img
                            src={car.images && car.images[0] ? car.images[0] : 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=200&q=80'}
                            alt={car.name}
                            className="w-14 h-10 object-cover rounded-md"
                          />
                          <div className="flex-1 min-w-0">
                            <h5 className="text-xs font-semibold text-white truncate">{car.brand} {car.name}</h5>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">₹{(car.pricePerDay || 0).toLocaleString()}/Day</p>
                            <Link
                              href={`/cars/${car.id}`}
                              onClick={() => setIsOpen(false)}
                              className="text-[10px] text-primary font-bold hover:underline mt-1 inline-block"
                            >
                              View Details & Book
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-accent shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {/* AI Typing Simulator */}
            {isTyping && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompts */}
          {messages.length === 1 && !isTyping && (
            <div className="p-3 bg-slate-950/40 border-t border-white/5 space-y-1.5">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Suggested Questions</p>
              <div className="flex flex-wrap gap-1.5">
                {presetPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(p.text)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:border-primary/50 hover:bg-primary/5 transition-all text-left cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Panel */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-3 bg-slate-950/80 border-t border-white/10 flex gap-2"
          >
            <input
              type="text"
              placeholder="Ask anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary text-xs"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-primary text-slate-950 shadow-[0_0_10px_rgba(0,240,255,0.2)] hover:bg-primary-dark transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
