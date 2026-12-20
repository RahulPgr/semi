// Initial Seed Database for QuickCourt Platform
// 5 Dedicated Venues for Cricket, Football, Pickleball, Badminton, and Kabaddi

import {
  defaultAvatars,
  venueGalleries,
  venueImages,
} from "../utils/imageUtils";

export const initialVenues = [
  {
    id: "v_cricket",
    name: "Thunder Box Cricket Complex",
    description:
      "Enclosed indoor box cricket arena with synthetic turf pitch, high net enclosures, automated bowling machines, and floodlights.",
    address: "15 Metro Boulevard, East End",
    shortLocation: "East End Metro",
    sports: ["Cricket"],
    startingPrice: 40,
    rating: 4.8,

    reviewsCount: 112,
    status: "Approved",
    ownerId: "u2",
    image: venueImages.Cricket,
    amenities: [
      "Bowling Machine",
      "Bat & Ball Rental",
      "Chilled Water Fountain",
      "Parking",
      "Seating Lounge",
    ],
    operatingHours: "06:00 AM - 11:00 PM",
    photos: venueGalleries.Cricket,
  },
  {
    id: "v_football",
    name: "Velocity Football Turf",
    description:
      "Premium 3G astro turf designed specifically for 5-a-side and 7-a-side football matches under LED floodlights.",
    address: "88 Green Park Lane, Westside",
    shortLocation: "Westside Park",
    sports: ["Football"],
    startingPrice: 50,
    rating: 4.9,
    reviewsCount: 135,
    status: "Approved",
    ownerId: "u2",
    image: venueImages.Football,
    amenities: [
      "LED Floodlights",
      "Showers",
      "Bibs & Footballs",
      "First Aid Station",
      "Parking",
    ],
    operatingHours: "05:00 AM - 12:00 AM",
    photos: venueGalleries.Football,
  },
  {
    id: "v_pickleball",
    name: "Smash Pickleball Arena",
    description:
      "State-of-the-art non-slip cushioned pickleball courts with tournament-grade net installations and indoor climate control.",
    address: "304 Midtown Plaza, City Center",
    shortLocation: "City Center",
    sports: ["Pickleball"],
    startingPrice: 32,
    rating: 4.7,
    reviewsCount: 68,
    status: "Approved",
    ownerId: "u2",
    image: venueImages.Pickleball,
    amenities: [
      "Pickleball Paddles",
      "Pro Shop",
      "Air Conditioned",
      "Juice Bar",
    ],
    operatingHours: "07:00 AM - 11:00 PM",
    photos: venueGalleries.Pickleball,
  },
  {
    id: "v_badminton",
    name: "Apex Badminton Hub",
    description:
      "Spacious multi-court badminton facility with wooden floating floors and glare-free LED court lighting.",
    address: "42 Sports Avenue, Cyber City",
    shortLocation: "Cyber City, Downtown",
    sports: ["Badminton"],
    startingPrice: 30,
    rating: 4.8,
    reviewsCount: 154,
    status: "Approved",
    ownerId: "u2",
    image: venueImages.Badminton,
    amenities: [
      "Air Conditioned",
      "Free WiFi",
      "Locker Room",
      "Racket Stringing",
      "Parking",
    ],
    operatingHours: "06:00 AM - 11:00 PM",
    photos: venueGalleries.Badminton,
  },
  {
    id: "v_kabaddi",
    name: "Pro Kabaddi Mat Arena",
    description:
      "Official synthetic rubber Kabaddi mat arena featuring regulation Baulk lines, Bonus lines, spectator stands, and scoreboards.",
    address: "204 Stadium Road, North District",
    shortLocation: "North Stadium",
    sports: ["Kabaddi"],
    startingPrice: 35,
    rating: 4.9,
    reviewsCount: 88,
    status: "Approved",
    ownerId: "u2",
    image: venueImages.Kabaddi,
    amenities: [
      "Synthetic Rubber Mat",
      "Digital Scoreboard",
      "Medical Trainer Desk",
      "Changing Rooms",
    ],
    operatingHours: "06:00 AM - 10:00 PM",
    photos: venueGalleries.Kabaddi,
  },
];

export const initialCourts = [
  [
    "c_cricket_1",
    "v_cricket",
    "Box Cricket Pitch 1 (Main Turf)",
    "Cricket",
    40,
    "06:00 - 23:00",
  ],
  [
    "c_cricket_2",
    "v_cricket",
    "Box Cricket Pitch 2 (Pro Net Bay)",
    "Cricket",
    45,
    "06:00 - 23:00",
  ],
  [
    "c_football_1",
    "v_football",
    "Astro Pitch 1 (5-a-Side)",
    "Football",
    50,
    "05:00 - 24:00",
  ],
  [
    "c_football_2",
    "v_football",
    "Astro Pitch 2 (7-a-Side)",
    "Football",
    70,
    "05:00 - 24:00",
  ],
  [
    "c_pickleball_1",
    "v_pickleball",
    "Pickleball Court A (Pro Cushion)",
    "Pickleball",
    32,
    "07:00 - 23:00",
  ],
  [
    "c_pickleball_2",
    "v_pickleball",
    "Pickleball Court B (Glass Enclosure)",
    "Pickleball",
    38,
    "07:00 - 23:00",
  ],
  [
    "c_badminton_1",
    "v_badminton",
    "Badminton Court 1 (Wooden Floor)",
    "Badminton",
    30,
    "06:00 - 23:00",
  ],
  [
    "c_badminton_2",
    "v_badminton",
    "Badminton Court 2 (Synthetic Mat)",
    "Badminton",
    32,
    "06:00 - 23:00",
  ],
  [
    "c_kabaddi_1",
    "v_kabaddi",
    "Pro Kabaddi Mat 1 (Main Arena)",
    "Kabaddi",
    35,
    "06:00 - 22:00",
  ],
  [
    "c_kabaddi_2",
    "v_kabaddi",
    "Pro Kabaddi Mat 2 (Practice Bay)",
    "Kabaddi",
    30,
    "06:00 - 22:00",
  ],
].map(([id, venueId, name, sport, pricePerHour, operatingHours]) => ({
  id,
  venueId,
  name,
  sport,
  pricePerHour,
  operatingHours,
  status: "Available",
  blockedSlots: [],
}));

export const initialOpenMatches = [];

export const initialBookings = [];

export const initialUsers = [
  {
    id: "u1",
    name: "Alex Rivera",
    email: "alex@example.com",
    role: "User",
    status: "Active",
    avatar: defaultAvatars[0],
    phone: "+1 555-0192",
    favoriteSports: ["Cricket", "Football", "Badminton"],
  },
  {
    id: "u2",
    name: "Sarah Connor (Facility Owner)",
    email: "owner@apex-sports.com",
    role: "Facility Owner",
    status: "Active",
    avatar: defaultAvatars[1],
    phone: "+1 555-0130",
    companyName: "Apex Sports Group",
  },
  {
    id: "u3",
    name: "Marcus Vance",
    email: "marcus@example.com",
    role: "User",
    status: "Active",
    avatar: defaultAvatars[2],
    phone: "+1 555-0121",
    favoriteSports: ["Pickleball", "Kabaddi"],
  },
  {
    id: "u4",
    name: "Admin User",
    email: "admin@quickcourt.com",
    role: "Admin",
    status: "Active",
    avatar: defaultAvatars[3],
    phone: "+1 555-0101",
  },
];

export const initialReports = [];

export const initialGlobalStats = {
  totalUsers: 4,
  totalOwners: 1,
  totalBookings: 0,
  totalMatches: 0,
  activeUsers: 4,
  activeCourts: 10,
};

export const initialOwnerAnalytics = {
  totalBookings: 0,
  activeCourts: 10,
};
