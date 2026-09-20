// Initial Seed Database for QuickCourt Platform
// 5 Dedicated Venues for Cricket, Football, Pickleball, Badminton, and Kabaddi

import { defaultVenueSVGs, defaultAvatars } from '../utils/imageUtils';

export const initialVenues = [
  {
    id: 'v_cricket',
    name: 'Thunder Box Cricket Complex',
    description: 'Enclosed indoor box cricket arena with synthetic turf pitch, high net enclosures, automated bowling machines, and floodlights.',
    address: '15 Metro Boulevard, East End',
    shortLocation: 'East End Metro',
    sports: ['Cricket'],
    startingPrice: 40,
    rating: 4.8,
    reviewsCount: 112,
    status: 'Approved',
    ownerId: 'u2',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80',
    amenities: ['Bowling Machine', 'Bat & Ball Rental', 'Chilled Water Fountain', 'Parking', 'Seating Lounge'],
    operatingHours: '06:00 AM - 11:00 PM',
    photos: [
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80',
      defaultVenueSVGs.Cricket
    ]
  },
  {
    id: 'v_football',
    name: 'Velocity Football Turf',
    description: 'High-impact FIFA-certified 3G astro turf designed specifically for 5-a-side and 7-a-side football matches under LED floodlights.',
    address: '88 Green Park Lane, Westside',
    shortLocation: 'Westside Park',
    sports: ['Football'],
    startingPrice: 50,
    rating: 4.9,
    reviewsCount: 135,
    status: 'Approved',
    ownerId: 'u2',
    image: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80',
    amenities: ['LED Floodlights', 'Showers', 'Bibs & Footballs', 'First Aid Station', 'Parking'],
    operatingHours: '05:00 AM - 12:00 AM',
    photos: [
      'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
      defaultVenueSVGs.Football
    ]
  },
  {
    id: 'v_pickleball',
    name: 'Smash Pickleball Arena',
    description: 'State-of-the-art non-slip cushioned pickleball courts with tournament-grade net installations and indoor climate control.',
    address: '304 Midtown Plaza, City Center',
    shortLocation: 'City Center',
    sports: ['Pickleball'],
    startingPrice: 32,
    rating: 4.7,
    reviewsCount: 68,
    status: 'Approved',
    ownerId: 'u2',
    image: 'https://images.unsplash.com/photo-1626245914510-824007c12358?auto=format&fit=crop&w=800&q=80',
    amenities: ['Pickleball Paddles', 'Pro Shop', 'Air Conditioned', 'Juice Bar'],
    operatingHours: '07:00 AM - 11:00 PM',
    photos: [
      'https://images.unsplash.com/photo-1626245914510-824007c12358?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
      defaultVenueSVGs.Pickleball
    ]
  },
  {
    id: 'v_badminton',
    name: 'Apex Badminton Hub',
    description: 'Spacious multi-court badminton facility with wooden floating floors and glare-free LED court lighting.',
    address: '42 Sports Avenue, Cyber City',
    shortLocation: 'Cyber City, Downtown',
    sports: ['Badminton'],
    startingPrice: 30,
    rating: 4.8,
    reviewsCount: 154,
    status: 'Approved',
    ownerId: 'u2',
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    amenities: ['Air Conditioned', 'Free WiFi', 'Locker Room', 'Racket Stringing', 'Parking'],
    operatingHours: '06:00 AM - 11:00 PM',
    photos: [
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1613918108466-292b78a8ef95?auto=format&fit=crop&w=800&q=80',
      defaultVenueSVGs.Badminton
    ]
  },
  {
    id: 'v_kabaddi',
    name: 'Pro Kabaddi Mat Arena',
    description: 'Official synthetic rubber Kabaddi mat arena featuring regulation Baulk lines, Bonus lines, spectator stands, and scoreboards.',
    address: '204 Stadium Road, North District',
    shortLocation: 'North Stadium',
    sports: ['Kabaddi'],
    startingPrice: 35,
    rating: 4.9,
    reviewsCount: 88,
    status: 'Approved',
    ownerId: 'u2',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
    amenities: ['Synthetic Rubber Mat', 'Digital Scoreboard', 'Medical Trainer Desk', 'Changing Rooms'],
    operatingHours: '06:00 AM - 10:00 PM',
    photos: [
      'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1526676037777-05a232554f77?auto=format&fit=crop&w=800&q=80',
      defaultVenueSVGs.Kabaddi
    ]
  }
];

export const initialCourts = [
  { id: 'c_cricket_1', venueId: 'v_cricket', name: 'Box Cricket Pitch 1', sport: 'Cricket', pricePerHour: 40, operatingHours: '06:00 - 23:00', status: 'Available', blockedSlots: ['17:00 - 18:00'] },
  { id: 'c_football_1', venueId: 'v_football', name: 'Astro Pitch 1 (5-a-Side)', sport: 'Football', pricePerHour: 50, operatingHours: '05:00 - 24:00', status: 'Available', blockedSlots: ['21:00 - 22:00'] },
  { id: 'c_pickleball_1', venueId: 'v_pickleball', name: 'Pickleball Court A', sport: 'Pickleball', pricePerHour: 32, operatingHours: '07:00 - 23:00', status: 'Available', blockedSlots: ['17:00 - 18:00'] },
  { id: 'c_badminton_1', venueId: 'v_badminton', name: 'Badminton Court 1', sport: 'Badminton', pricePerHour: 30, operatingHours: '06:00 - 23:00', status: 'Available', blockedSlots: ['18:00 - 19:00'] },
  { id: 'c_kabaddi_1', venueId: 'v_kabaddi', name: 'Pro Kabaddi Mat 1', sport: 'Kabaddi', pricePerHour: 35, operatingHours: '06:00 - 22:00', status: 'Available', blockedSlots: ['07:00 - 08:00'] }
];

export const initialOpenMatches = [
  {
    id: 'm_cricket',
    venueId: 'v_cricket',
    venueName: 'Thunder Box Cricket Complex',
    courtName: 'Box Cricket Pitch 1',
    sport: 'Cricket',
    date: '2026-09-22',
    timeSlot: '19:00 - 20:00',
    totalCost: 48,
    perPlayerPrice: 8.00,
    totalSlots: 6,
    filledSlots: 4,
    hostId: 'u1',
    hostName: 'Alex Rivera',
    hostAvatar: defaultAvatars[0],
    skillLevel: 'Casual / Beginner',
    description: 'Box Cricket 6-a-side! Need 2 more solo players for a friendly match.',
    participants: [{ userId: 'u1', name: 'Alex Rivera', paid: true }]
  },
  {
    id: 'm_football',
    venueId: 'v_football',
    venueName: 'Velocity Football Turf',
    courtName: 'Astro Pitch 1 (5-a-Side)',
    sport: 'Football',
    date: '2026-09-21',
    timeSlot: '20:00 - 21:00',
    totalCost: 60,
    perPlayerPrice: 6.00,
    totalSlots: 10,
    filledSlots: 7,
    hostId: 'u3',
    hostName: 'Marcus Vance',
    hostAvatar: defaultAvatars[1],
    skillLevel: 'Open to All',
    description: '5-a-side casual football match! We have 7 players ready, need 3 more.',
    participants: [{ userId: 'u3', name: 'Marcus Vance', paid: true }]
  },
  {
    id: 'm_pickleball',
    venueId: 'v_pickleball',
    venueName: 'Smash Pickleball Arena',
    courtName: 'Pickleball Court A',
    sport: 'Pickleball',
    date: '2026-09-23',
    timeSlot: '18:00 - 19:00',
    totalCost: 32,
    perPlayerPrice: 8.00,
    totalSlots: 4,
    filledSlots: 2,
    hostId: 'u1',
    hostName: 'Alex Rivera',
    hostAvatar: defaultAvatars[0],
    skillLevel: 'Intermediate',
    description: 'Pickleball doubles session! Need 2 players for competitive doubles.',
    participants: [{ userId: 'u1', name: 'Alex Rivera', paid: true }]
  },
  {
    id: 'm_badminton',
    venueId: 'v_badminton',
    venueName: 'Apex Badminton Hub',
    courtName: 'Badminton Court 1',
    sport: 'Badminton',
    date: '2026-09-20',
    timeSlot: '18:00 - 19:00',
    totalCost: 30,
    perPlayerPrice: 7.50,
    totalSlots: 4,
    filledSlots: 2,
    hostId: 'u1',
    hostName: 'Alex Rivera',
    hostAvatar: defaultAvatars[0],
    skillLevel: 'Intermediate',
    description: 'Badminton doubles match! Looking for 2 energetic players.',
    participants: [{ userId: 'u1', name: 'Alex Rivera', paid: true }]
  },
  {
    id: 'm_kabaddi',
    venueId: 'v_kabaddi',
    venueName: 'Pro Kabaddi Mat Arena',
    courtName: 'Pro Kabaddi Mat 1',
    sport: 'Kabaddi',
    date: '2026-09-24',
    timeSlot: '17:00 - 18:00',
    totalCost: 35,
    perPlayerPrice: 5.00,
    totalSlots: 7,
    filledSlots: 5,
    hostId: 'u3',
    hostName: 'Marcus Vance',
    hostAvatar: defaultAvatars[2],
    skillLevel: 'Intermediate',
    description: 'Kabaddi raid & defend practice session on synthetic mat.',
    participants: [{ userId: 'u3', name: 'Marcus Vance', paid: true }]
  }
];

export const initialBookings = [
  {
    id: 'b_match_m_pickleball',
    userId: 'u1',
    userName: 'Alex Rivera',
    userEmail: 'alex@example.com',
    venueId: 'v_pickleball',
    venueName: 'Smash Pickleball Arena',
    courtName: 'Pickleball Court A (Solo Host)',
    sport: 'Pickleball',
    date: '2026-09-23',
    timeSlot: '18:00 - 19:00',
    totalPrice: 8.00,
    status: 'Confirmed',
    bookingCategory: 'Solo',
    isSoloMatch: true,
    isSplitPay: false,
    splitPlayers: [],
    createdAt: '2026-09-20'
  },
  {
    id: 'b_match_m_badminton',
    userId: 'u1',
    userName: 'Alex Rivera',
    userEmail: 'alex@example.com',
    venueId: 'v_badminton',
    venueName: 'Apex Badminton Hub',
    courtName: 'Badminton Court 1 (Solo Host)',
    sport: 'Badminton',
    date: '2026-09-20',
    timeSlot: '18:00 - 19:00',
    totalPrice: 7.50,
    status: 'Confirmed',
    bookingCategory: 'Solo',
    isSoloMatch: true,
    isSplitPay: false,
    splitPlayers: [],
    createdAt: '2026-09-20'
  },
  {
    id: 'b_match_m_cricket',
    userId: 'u1',
    userName: 'Alex Rivera',
    userEmail: 'alex@example.com',
    venueId: 'v_cricket',
    venueName: 'Thunder Box Cricket Complex',
    courtName: 'Box Cricket Pitch 1 (Solo Host)',
    sport: 'Cricket',
    date: '2026-09-22',
    timeSlot: '19:00 - 20:00',
    totalPrice: 8.00,
    status: 'Confirmed',
    bookingCategory: 'Solo',
    isSoloMatch: true,
    isSplitPay: false,
    splitPlayers: [],
    createdAt: '2026-09-20'
  },
  {
    id: 'b100',
    userId: 'u3',
    userName: 'Marcus Vance',
    userEmail: 'marcus@example.com',
    venueId: 'v_pickleball',
    venueName: 'Smash Pickleball Arena',
    courtName: 'Pickleball Court A',
    sport: 'Pickleball',
    date: '2026-09-20',
    timeSlot: '08:00 - 09:00',
    totalPrice: 32,
    status: 'Confirmed',
    bookingCategory: 'Standard',
    isSplitPay: false,
    splitPlayers: [],
    createdAt: '2026-09-19'
  },
  {
    id: 'b101',
    userId: 'u1',
    userName: 'Alex Rivera',
    userEmail: 'alex@example.com',
    venueId: 'v_badminton',
    venueName: 'Apex Badminton Hub',
    courtName: 'Badminton Court 1',
    sport: 'Badminton',
    date: '2026-09-22',
    timeSlot: '19:00 - 20:00',
    totalPrice: 30,
    status: 'Confirmed',
    bookingCategory: 'Split-Pay',
    isSplitPay: true,
    splitPlayers: [
      { name: 'Alex Rivera (You)', email: 'alex@example.com', share: 15, status: 'Paid' },
      { name: 'Sam Taylor', email: 'sam@example.com', share: 15, status: 'Pending Link Sent' }
    ],
    createdAt: '2026-09-18'
  },
  {
    id: 'b102',
    userId: 'u2',
    userName: 'Jordan Smith',
    userEmail: 'jordan@example.com',
    venueId: 'v_cricket',
    venueName: 'Thunder Box Cricket Complex',
    courtName: 'Box Cricket Pitch 1',
    sport: 'Cricket',
    date: '2026-09-20',
    timeSlot: '08:00 - 09:00',
    totalPrice: 40,
    status: 'Confirmed',
    bookingCategory: 'Standard',
    isSplitPay: false,
    splitPlayers: [],
    createdAt: '2026-09-19'
  },
  {
    id: 'b_match_m_football',
    userId: 'u3',
    userName: 'Marcus Vance',
    userEmail: 'marcus@example.com',
    venueId: 'v_football',
    venueName: 'Velocity Football Turf',
    courtName: 'Astro Pitch 1 (Solo Host)',
    sport: 'Football',
    date: '2026-09-21',
    timeSlot: '20:00 - 21:00',
    totalPrice: 6.00,
    status: 'Confirmed',
    bookingCategory: 'Solo',
    isSoloMatch: true,
    isSplitPay: false,
    splitPlayers: [],
    createdAt: '2026-09-20'
  },
  {
    id: 'b_match_m_kabaddi',
    userId: 'u3',
    userName: 'Marcus Vance',
    userEmail: 'marcus@example.com',
    venueId: 'v_kabaddi',
    venueName: 'Pro Kabaddi Mat Arena',
    courtName: 'Pro Kabaddi Mat 1 (Solo Host)',
    sport: 'Kabaddi',
    date: '2026-09-24',
    timeSlot: '17:00 - 18:00',
    totalPrice: 5.00,
    status: 'Confirmed',
    bookingCategory: 'Solo',
    isSoloMatch: true,
    isSplitPay: false,
    splitPlayers: [],
    createdAt: '2026-09-20'
  }
];

export const initialUsers = [
  {
    id: 'u1',
    name: 'Alex Rivera',
    email: 'alex@example.com',
    role: 'User',
    status: 'Active',
    avatar: defaultAvatars[0],
    phone: '+1 555-0192',
    favoriteSports: ['Cricket', 'Football', 'Badminton']
  },
  {
    id: 'u2',
    name: 'Sarah Connor (Facility Owner)',
    email: 'owner@apex-sports.com',
    role: 'Facility Owner',
    status: 'Active',
    avatar: defaultAvatars[1],
    phone: '+1 555-0843',
    companyName: 'Apex Sports Group'
  },
  {
    id: 'u3',
    name: 'Marcus Vance',
    email: 'marcus@example.com',
    role: 'User',
    status: 'Active',
    avatar: defaultAvatars[2],
    phone: '+1 555-0321',
    favoriteSports: ['Pickleball', 'Kabaddi']
  },
  {
    id: 'u4',
    name: 'Platform Administrator',
    email: 'admin@quickcourt.com',
    role: 'Admin',
    status: 'Active',
    avatar: defaultAvatars[3],
    phone: '+1 555-9999'
  }
];

export const initialReports = [
  {
    id: 'r1',
    reporterName: 'Marcus Vance',
    targetType: 'Facility',
    targetName: 'Smash Pickleball Arena',
    reason: 'Incorrect operating hours posted online during national holiday.',
    status: 'Pending Review',
    date: '2026-09-17'
  }
];

export const initialGlobalStats = {
  totalUsers: 1420,
  totalOwners: 48,
  totalBookings: 3890,
  activeCourts: 186,
  bookingTrends: [
    { label: 'Mon', count: 120 },
    { label: 'Tue', count: 145 },
    { label: 'Wed', count: 190 },
    { label: 'Thu', count: 210 },
    { label: 'Fri', count: 340 },
    { label: 'Sat', count: 480 },
    { label: 'Sun', count: 420 }
  ],
  userRegistrationTrends: [
    { label: 'May', count: 180 },
    { label: 'Jun', count: 240 },
    { label: 'Jul', count: 310 },
    { label: 'Aug', count: 420 },
    { label: 'Sep', count: 580 }
  ],
  sportsPopularity: [
    { name: 'Cricket', percentage: 32 },
    { name: 'Football', percentage: 28 },
    { name: 'Badminton', percentage: 20 },
    { name: 'Pickleball', percentage: 12 },
    { name: 'Kabaddi', percentage: 8 }
  ],
  earningsSimulation: [
    { month: 'May', gross: 12400 },
    { month: 'Jun', gross: 15800 },
    { month: 'Jul', gross: 21000 },
    { month: 'Aug', gross: 28500 },
    { month: 'Sep', gross: 36200 }
  ]
};

export const initialOwnerAnalytics = {
  totalBookings: 248,
  activeCourts: 5,
  simulatedEarnings: 8940,
  dailyTrends: [
    { day: 'Mon', revenue: 640 },
    { day: 'Tue', revenue: 780 },
    { day: 'Wed', revenue: 950 },
    { day: 'Thu', revenue: 1100 },
    { day: 'Fri', revenue: 1850 },
    { day: 'Sat', revenue: 2100 },
    { day: 'Sun', revenue: 1520 }
  ],
  peakHours: [
    { hour: '06-09 AM', occupancy: '45%' },
    { hour: '09-12 PM', occupancy: '30%' },
    { hour: '12-04 PM', occupancy: '25%' },
    { hour: '04-08 PM', occupancy: '92%' },
    { hour: '08-11 PM', occupancy: '98%' }
  ]
};
