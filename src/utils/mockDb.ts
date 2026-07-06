// Mock Database and Auth Service for Go Drive
// Persisted in localStorage

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  category: 'Economy' | 'Hatchback' | 'Sedan' | 'SUV' | 'Luxury' | 'Electric' | 'Vans' | 'Sports';
  pricePerDay: number;
  images: string[];
  specs: {
    seats: number;
    transmission: 'Automatic' | 'Manual';
    fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
    ac: boolean;
    luggage: number; // in bags
    rating: number;
    tripsCount: number;
  };
  features: string[];
  availability: 'Available' | 'Rented' | 'Maintenance';
  description: string;
}

export interface Booking {
  id: string;
  vehicleId: string;
  userEmail: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  driverRequired: boolean;
  insuranceType: 'Basic' | 'Standard' | 'Premium';
  addOns: {
    gps: boolean;
    childSeat: boolean;
    doorstepDelivery: boolean;
  };
  pricing: {
    basePrice: number;
    taxes: number;
    addonsCost: number;
    discount: number;
    securityDeposit: number;
    total: number;
  };
  couponCode?: string;
  status: 'Pending' | 'Confirmed' | 'Active' | 'Completed' | 'Cancelled';
  paymentStatus: 'Unpaid' | 'Paid' | 'Refunded';
  createdAt: string;
}

export interface UserProfile {
  email: string;
  name: string;
  phone: string;
  role: 'Customer' | 'Admin';
  kyc: {
    licenseUploaded: boolean;
    licenseUrl?: string;
    idUploaded: boolean;
    idUrl?: string;
    status: 'Not Uploaded' | 'Pending Verification' | 'Verified' | 'Rejected';
  };
  savedCars: string[]; // vehicle IDs
  rewardPoints: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
}

export interface Review {
  id: string;
  userName: string;
  userImage: string;
  userRole: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
  isActive: boolean;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  serviceDate: string;
  details: string;
  cost: number;
  status: 'Scheduled' | 'In Progress' | 'Completed';
}

// Default Seed Data
const DEFAULT_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    name: 'Swift VXI',
    brand: 'Maruti Suzuki',
    category: 'Hatchback',
    pricePerDay: 1800,
    images: [
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80'
    ],
    specs: {
      seats: 5,
      transmission: 'Manual',
      fuel: 'Petrol',
      ac: true,
      luggage: 2,
      rating: 4.8,
      tripsCount: 142
    },
    features: ['Power Windows', 'Bluetooth Connectivity', 'Dual Airbags', 'Anti-lock Braking System (ABS)'],
    availability: 'Available',
    description: 'Perfect hatchback for navigating Kolkata\'s busy streets. Extremely fuel-efficient and easy to park.'
  },
  {
    id: 'v2',
    name: 'i20 Asta',
    brand: 'Hyundai',
    category: 'Economy',
    pricePerDay: 2200,
    images: [
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&q=80',
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80'
    ],
    specs: {
      seats: 5,
      transmission: 'Automatic',
      fuel: 'Petrol',
      ac: true,
      luggage: 2,
      rating: 4.7,
      tripsCount: 98
    },
    features: ['Sunroof', 'Touchscreen Infotainment', 'Reverse Camera', 'Keyless Entry', 'Wireless Charger'],
    availability: 'Available',
    description: 'A premium hatchback offering excellent comfort, advanced technology, and a smooth automatic transmission.'
  },
  {
    id: 'v3',
    name: 'City ZX',
    brand: 'Honda',
    category: 'Sedan',
    pricePerDay: 3200,
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&q=80'
    ],
    specs: {
      seats: 5,
      transmission: 'Automatic',
      fuel: 'Petrol',
      ac: true,
      luggage: 3,
      rating: 4.9,
      tripsCount: 210
    },
    features: ['Leather Seats', 'Cruise Control', 'LED Headlights', 'Lane Watch Assist', 'Voice Command'],
    availability: 'Available',
    description: 'The benchmark of premium sedans. Sophisticated styling, executive seating comfort, and a powerful engine.'
  },
  {
    id: 'v4',
    name: 'Fortuner Legender',
    brand: 'Toyota',
    category: 'SUV',
    pricePerDay: 6500,
    images: [
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80',
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800&q=80'
    ],
    specs: {
      seats: 7,
      transmission: 'Automatic',
      fuel: 'Diesel',
      ac: true,
      luggage: 5,
      rating: 4.95,
      tripsCount: 184
    },
    features: ['4WD Offroad Mode', 'Ventilated Seats', 'Power Tailgate', 'JBL Premium Audio', '360 Camera'],
    availability: 'Available',
    description: 'Dominating SUV with immense presence, premium comfort, and robust off-roading capabilities. Perfect for family trips.'
  },
  {
    id: 'v5',
    name: 'Model 3 Performance',
    brand: 'Tesla',
    category: 'Electric',
    pricePerDay: 9000,
    images: [
      'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&q=80',
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80'
    ],
    specs: {
      seats: 5,
      transmission: 'Automatic',
      fuel: 'Electric',
      ac: true,
      luggage: 4,
      rating: 4.98,
      tripsCount: 45
    },
    features: ['Autopilot Ready', 'Panoramic Glass Roof', 'Insane Acceleration', 'Tesla Theatre', 'Over-the-Air Updates'],
    availability: 'Available',
    description: 'Experience the future of mobility. Zero emissions, instant torque, and industry-leading autopilot navigation.'
  },
  {
    id: 'v6',
    name: '911 Carrera S',
    brand: 'Porsche',
    category: 'Luxury',
    pricePerDay: 25000,
    images: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=800&q=80'
    ],
    specs: {
      seats: 2,
      transmission: 'Automatic',
      fuel: 'Petrol',
      ac: true,
      luggage: 1,
      rating: 5.0,
      tripsCount: 28
    },
    features: ['Launch Control', 'Sport Exhaust', 'Bose Surround Sound', 'Dynamic Chassis Control', 'Alcantara Interior'],
    availability: 'Available',
    description: 'The ultimate sportscar experience. Unmatched handling, breathtaking acceleration, and signature Porsche luxury.'
  },
  {
    id: 'v7',
    name: 'Carnival Limousine',
    brand: 'Kia',
    category: 'Vans',
    pricePerDay: 5500,
    images: [
      'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?w=800&q=80',
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800&q=80'
    ],
    specs: {
      seats: 9,
      transmission: 'Automatic',
      fuel: 'Diesel',
      ac: true,
      luggage: 6,
      rating: 4.9,
      tripsCount: 75
    },
    features: ['VIP Captain Seats', 'Dual Sunroof', 'Smart Sliding Doors', 'Rear Entertainment Screen', 'Tri-Zone AC'],
    availability: 'Available',
    description: 'Luxurious multi-purpose vehicle designed for VIP executive transfers and first-class long-distance family travel.'
  }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'r1',
    userName: 'Subhashish Sen',
    userImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&q=80',
    userRole: 'Business Analyst',
    rating: 5,
    comment: 'Rented the Honda City for a weekend trip. The vehicle was spotless, driving experience was top-notch, and pick-up took just 5 minutes near Azad Hind Bag!',
    date: '2026-06-15',
    verified: true
  },
  {
    id: 'r2',
    userName: 'Anjali Mukhopadhyay',
    userImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&q=80',
    userRole: 'Creative Director',
    rating: 5,
    comment: 'Go Drive has redefined car rentals in Kolkata. No hidden charges, zero security deposit issues, and the executive team was incredibly courteous.',
    date: '2026-06-28',
    verified: true
  },
  {
    id: 'r3',
    userName: 'Rohan Banerjee',
    userImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80',
    userRole: 'Tech Lead',
    rating: 4.8,
    comment: 'Tried out the Tesla Model 3. An absolute beast! Underglow options and interactive viewer on site matched the real experience. Will definitely rent again.',
    date: '2026-07-02',
    verified: true
  }
];

const DEFAULT_COUPONS: Coupon[] = [
  { code: 'GODRIVE20', discountPercent: 20, description: 'Get 20% off on your first ride!', isActive: true },
  { code: 'WEEKEND30', discountPercent: 30, description: '30% discount on weekend SUV/Luxury hires!', isActive: true },
  { code: 'KOLKATA15', discountPercent: 15, description: 'Flat 15% discount for local city rentals.', isActive: true }
];

const DEFAULT_MAINTENANCE: MaintenanceLog[] = [
  { id: 'm1', vehicleId: 'v1', serviceDate: '2026-07-10', details: 'Regular engine oil and filter change', cost: 3500, status: 'Scheduled' },
  { id: 'm2', vehicleId: 'v4', serviceDate: '2026-07-05', details: 'Brake pad replacement and wheel alignment', cost: 12000, status: 'Completed' }
];

const DEFAULT_USERS: UserProfile[] = [
  {
    email: 'admin@godrive.in',
    name: 'Go Drive Administrator',
    phone: '+91 98753 76183',
    role: 'Admin',
    kyc: { licenseUploaded: false, idUploaded: false, status: 'Verified' },
    savedCars: [],
    rewardPoints: 5000,
    tier: 'Platinum'
  },
  {
    email: 'biki@godrive.in',
    name: 'Biki Gupta',
    phone: '+91 98765 43210',
    role: 'Customer',
    kyc: { licenseUploaded: true, licenseUrl: '/mock/license.jpg', idUploaded: true, idUrl: '/mock/id.jpg', status: 'Verified' },
    savedCars: ['v4', 'v6'],
    rewardPoints: 1250,
    tier: 'Gold'
  }
];

// Helper functions for Database Actions
class MockDatabase {
  private isBrowser = typeof window !== 'undefined';

  private getItem<T>(key: string, defaultValue: T): T {
    if (!this.isBrowser) return defaultValue;
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  }

  private setItem<T>(key: string, value: T): void {
    if (this.isBrowser) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  init() {
    if (!this.isBrowser) return;
    if (!localStorage.getItem('gd_vehicles')) this.setItem('gd_vehicles', DEFAULT_VEHICLES);
    if (!localStorage.getItem('gd_reviews')) this.setItem('gd_reviews', DEFAULT_REVIEWS);
    if (!localStorage.getItem('gd_coupons')) this.setItem('gd_coupons', DEFAULT_COUPONS);
    if (!localStorage.getItem('gd_maintenance')) this.setItem('gd_maintenance', DEFAULT_MAINTENANCE);
    if (!localStorage.getItem('gd_users')) this.setItem('gd_users', DEFAULT_USERS);
    if (!localStorage.getItem('gd_bookings')) this.setItem('gd_bookings', []);
  }

  // Vehicles
  getVehicles(): Vehicle[] {
    return this.getItem('gd_vehicles', DEFAULT_VEHICLES);
  }

  getVehicleById(id: string): Vehicle | undefined {
    return this.getVehicles().find(v => v.id === id);
  }

  saveVehicle(vehicle: Vehicle): void {
    const vehicles = this.getVehicles();
    const index = vehicles.findIndex(v => v.id === vehicle.id);
    if (index > -1) {
      vehicles[index] = vehicle;
    } else {
      vehicles.push(vehicle);
    }
    this.setItem('gd_vehicles', vehicles);
  }

  deleteVehicle(id: string): void {
    const vehicles = this.getVehicles().filter(v => v.id !== id);
    this.setItem('gd_vehicles', vehicles);
  }

  // Bookings
  getBookings(): Booking[] {
    return this.getItem('gd_bookings', []);
  }

  getBookingById(id: string): Booking | undefined {
    return this.getBookings().find(b => b.id === id);
  }

  getBookingsByUser(email: string): Booking[] {
    return this.getBookings().filter(b => b.userEmail === email);
  }

  saveBooking(booking: Booking): void {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === booking.id);
    if (index > -1) {
      bookings[index] = booking;
    } else {
      bookings.push(booking);
    }
    this.setItem('gd_bookings', bookings);
    
    // Auto add reward points for customer on new booking
    if (index === -1) {
      const users = this.getUsers();
      const userIdx = users.findIndex(u => u.email === booking.userEmail);
      if (userIdx > -1) {
        users[userIdx].rewardPoints += Math.floor(booking.pricing.total / 10); // 1 point per 10 INR spent
        
        // Update tiers based on points
        const points = users[userIdx].rewardPoints;
        if (points >= 3000) users[userIdx].tier = 'Platinum';
        else if (points >= 1500) users[userIdx].tier = 'Gold';
        else if (points >= 500) users[userIdx].tier = 'Silver';
        
        this.setItem('gd_users', users);
        
        // Update currently logged in user cache
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.email === booking.userEmail) {
          currentUser.rewardPoints = users[userIdx].rewardPoints;
          currentUser.tier = users[userIdx].tier;
          this.setItem('gd_current_user', currentUser);
        }
      }
    }
  }

  // Users / Profile
  getUsers(): UserProfile[] {
    return this.getItem('gd_users', DEFAULT_USERS);
  }

  getUserByEmail(email: string): UserProfile | undefined {
    return this.getUsers().find(u => u.email === email);
  }

  saveUser(user: UserProfile): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.email === user.email);
    if (index > -1) {
      users[index] = user;
    } else {
      users.push(user);
    }
    this.setItem('gd_users', users);
  }

  // Auth Functions
  getCurrentUser(): UserProfile | null {
    return this.getItem('gd_current_user', null);
  }

  login(email: string): UserProfile | null {
    const user = this.getUserByEmail(email);
    if (user) {
      this.setItem('gd_current_user', user);
      return user;
    }
    // Auto register if user doesn't exist
    const name = email.split('@')[0];
    const newUser: UserProfile = {
      email,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      phone: '+91 90000 00000',
      role: email.endsWith('@godrive.in') && email !== 'biki@godrive.in' ? 'Admin' : 'Customer',
      kyc: { licenseUploaded: false, idUploaded: false, status: 'Not Uploaded' },
      savedCars: [],
      rewardPoints: 100, // starting gift
      tier: 'Bronze'
    };
    this.saveUser(newUser);
    this.setItem('gd_current_user', newUser);
    return newUser;
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem('gd_current_user');
    }
  }

  // Coupons
  getCoupons(): Coupon[] {
    return this.getItem('gd_coupons', DEFAULT_COUPONS);
  }

  saveCoupon(coupon: Coupon): void {
    const coupons = this.getCoupons();
    const index = coupons.findIndex(c => c.code.toUpperCase() === coupon.code.toUpperCase());
    if (index > -1) {
      coupons[index] = coupon;
    } else {
      coupons.push(coupon);
    }
    this.setItem('gd_coupons', coupons);
  }

  deleteCoupon(code: string): void {
    const coupons = this.getCoupons().filter(c => c.code !== code);
    this.setItem('gd_coupons', coupons);
  }

  // Reviews
  getReviews(): Review[] {
    return this.getItem('gd_reviews', DEFAULT_REVIEWS);
  }

  saveReview(review: Review): void {
    const reviews = this.getReviews();
    reviews.unshift(review); // Prepend new review
    this.setItem('gd_reviews', reviews);
  }

  // Maintenance
  getMaintenanceLogs(): MaintenanceLog[] {
    return this.getItem('gd_maintenance', DEFAULT_MAINTENANCE);
  }

  saveMaintenanceLog(log: MaintenanceLog): void {
    const logs = this.getMaintenanceLogs();
    const index = logs.findIndex(l => l.id === log.id);
    if (index > -1) {
      logs[index] = log;
    } else {
      logs.push(log);
    }
    this.setItem('gd_maintenance', logs);
  }
}

export const db = new MockDatabase();
