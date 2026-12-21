const venueImages = {
  Cricket:
    "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&h=800&q=82",
  Football:
    "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&h=800&q=82",
  Pickleball:
    "https://images.pexels.com/photos/32975182/pexels-photo-32975182/free-photo-of-woman-playing-pickleball-in-indoor-court.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  Badminton:
    "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&h=800&q=82",
  Kabaddi:
    "https://images.pexels.com/photos/10347115/pexels-photo-10347115.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  Arena:
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&h=800&q=82",
};

const venueGalleries = {
  Cricket: [
    venueImages.Cricket,
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&h=800&q=82",
  ],
  Football: [
    venueImages.Football,
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&h=800&q=82",
  ],
  Pickleball: [
    venueImages.Pickleball,
    "https://images.pexels.com/photos/15390858/pexels-photo-15390858/free-photo-of-a-pickleball-court.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
  Badminton: [
    venueImages.Badminton,
    "https://images.pexels.com/photos/8007093/pexels-photo-8007093.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
  Kabaddi: [
    venueImages.Kabaddi,
    "https://images.pexels.com/photos/747835/pexels-photo-747835.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
};

const defaultAvatars = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&h=240&q=82",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&h=240&q=82",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&h=240&q=82",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=82",
];

const seedData = {
  venues: [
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
    {
      id: "v_pending_demo",
      name: "Sunrise Pickleball & Badminton Arena",
      description:
        "Newly listed sunrise arena with cushioned pickleball courts, wooden badminton floors, coaching bays, and a players lounge. Awaiting admin verification.",
      address: "9 Sunrise Enclave, Lake District",
      shortLocation: "Lake District",
      sports: ["Pickleball", "Badminton"],
      startingPrice: 28,
      rating: 0,
      reviewsCount: 0,
      status: "Pending",
      ownerId: "u2",
      image: venueImages.Pickleball,
      amenities: [
        "Air Conditioned",
        "Coaching Bays",
        "Parking",
        "Players Lounge",
      ],
      operatingHours: "06:00 AM - 11:00 PM",
      photos: venueGalleries.Pickleball,
    },
  ],
  courts: [
    {
      id: "c_cricket_1",
      venueId: "v_cricket",
      name: "Box Cricket Pitch 1 (Main Turf)",
      sport: "Cricket",
      pricePerHour: 40,
      operatingHours: "06:00 - 23:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_cricket_2",
      venueId: "v_cricket",
      name: "Box Cricket Pitch 2 (Pro Net Bay)",
      sport: "Cricket",
      pricePerHour: 45,
      operatingHours: "06:00 - 23:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_football_1",
      venueId: "v_football",
      name: "Astro Pitch 1 (5-a-Side)",
      sport: "Football",
      pricePerHour: 50,
      operatingHours: "05:00 - 24:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_football_2",
      venueId: "v_football",
      name: "Astro Pitch 2 (7-a-Side)",
      sport: "Football",
      pricePerHour: 70,
      operatingHours: "05:00 - 24:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_pickleball_1",
      venueId: "v_pickleball",
      name: "Pickleball Court A (Pro Cushion)",
      sport: "Pickleball",
      pricePerHour: 32,
      operatingHours: "07:00 - 23:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_pickleball_2",
      venueId: "v_pickleball",
      name: "Pickleball Court B (Glass Enclosure)",
      sport: "Pickleball",
      pricePerHour: 38,
      operatingHours: "07:00 - 23:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_badminton_1",
      venueId: "v_badminton",
      name: "Badminton Court 1 (Wooden Floor)",
      sport: "Badminton",
      pricePerHour: 30,
      operatingHours: "06:00 - 23:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_badminton_2",
      venueId: "v_badminton",
      name: "Badminton Court 2 (Synthetic Mat)",
      sport: "Badminton",
      pricePerHour: 32,
      operatingHours: "06:00 - 23:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_kabaddi_1",
      venueId: "v_kabaddi",
      name: "Pro Kabaddi Mat 1 (Main Arena)",
      sport: "Kabaddi",
      pricePerHour: 35,
      operatingHours: "06:00 - 22:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_kabaddi_2",
      venueId: "v_kabaddi",
      name: "Pro Kabaddi Mat 2 (Practice Bay)",
      sport: "Kabaddi",
      pricePerHour: 30,
      operatingHours: "06:00 - 22:00",
      status: "Available",
      blockedSlots: [],
    },
    {
      id: "c_pending_demo_1",
      venueId: "v_pending_demo",
      name: "Sunrise Pickleball Court 1",
      sport: "Pickleball",
      pricePerHour: 28,
      operatingHours: "06:00 - 23:00",
      status: "Available",
      blockedSlots: [],
    },
  ],
  matches: [],
  bookings: [],
  users: [
    {
      id: "u1",
      name: "Alex Rivera",
      email: "alex@example.com",
      passwordHash:
        "scrypt$16384$8$1$HTSJYqjihYBdRi7TEJnrjg$4CGyYZ_Xc35JTAI5I7BAwjLHJxYlMIhChg3rOd0htrTtTIShw_t2myxNzdUA3dagTMAWdukfQ9A5l0kIinM7Cg",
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
      passwordHash:
        "scrypt$16384$8$1$KWaeHGmRcJu16cYYVXDFxw$IW3XF56Tn87yaqsDIZHOUtQZrILXRXOmreykvWbRK6a5gTOQQMhVmJken9bTE-PyR26U6C6ncu_TjiT9nMo3xg",
      role: "Facility Owner",
      status: "Active",
      avatar: defaultAvatars[1],
      phone: "+1 555-0130",
      favoriteSports: ["Badminton", "Pickleball"],
    },
    {
      id: "u3",
      name: "Marcus Vance",
      email: "marcus@example.com",
      passwordHash:
        "scrypt$16384$8$1$DWfq7PDpv5IOiuurB3jbWw$qr5s9TyHdff9n3HjGJ_XO5nLTzL69YRG6PxpOfkgK8jq22cRYKElDjxfDj2-trl8RN7R4Lk-2FBPk8OMFdJdoA",
      role: "User",
      status: "Active",
      avatar: defaultAvatars[2],
      phone: "+1 555-0121",
      favoriteSports: ["Football", "Kabaddi"],
    },
    {
      id: "u4",
      name: "Admin User",
      email: "admin@quickcourt.com",
      passwordHash:
        "scrypt$16384$8$1$9luPsGM8I8pEhcWbPahg8Q$MaXFrx9kIfvq1GoI0Y8McuGR_SVO4xhkKXNr86sR38yaTt7-5jc0JNAJ_jKVJAtd-VnaJIn5FJ_gE4syAYYo3w",
      role: "Admin",
      status: "Active",
      avatar: defaultAvatars[3],
      phone: "+1 555-0101",
      favoriteSports: ["Football", "Cricket"],
    },
  ],
  reports: [],
};

// Demo content is dated relative to seed time so a fresh serverless
// instance always shows upcoming matches/bookings, never stale ones.
const dateOffset = (days) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split("T")[0];
};

const demoPlayer = (name) => ({
  userId: `u_demo_${name.toLowerCase().replace(/[^a-z]+/g, "_")}`,
  name,
  paid: true,
});

function buildSeedData() {
  const data = JSON.parse(JSON.stringify(seedData));
  const now = new Date().toISOString();
  const marcus = data.users.find((user) => user.id === "u3");
  const owner = data.users.find((user) => user.id === "u2");

  const match = ({
    id,
    venueId,
    venueName,
    courtName,
    sport,
    inDays,
    timeSlot,
    totalCost,
    totalSlots,
    host,
    skillLevel,
    description,
    extraPlayers,
  }) => {
    const participants = [
      { userId: host.id, name: host.name, paid: true },
      ...extraPlayers.map(demoPlayer),
    ];
    return {
      id,
      venueId,
      venueName,
      courtName,
      sport,
      date: dateOffset(inDays),
      timeSlot,
      totalCost,
      perPlayerPrice: Number((totalCost / totalSlots).toFixed(2)),
      totalSlots,
      filledSlots: participants.length,
      hostId: host.id,
      hostName: host.name,
      hostAvatar: host.avatar,
      skillLevel,
      description,
      status: "Open",
      participants,
      players: participants.map((player, index) => ({
        userId: player.userId,
        name: player.name,
        avatar:
          player.userId === host.id
            ? host.avatar
            : defaultAvatars[index % defaultAvatars.length],
        status: index === 0 ? "Host (Paid)" : "Joined",
      })),
      createdAt: now,
    };
  };

  // Hosted by Marcus / the Owner so Alex (u1) can join every one.
  data.matches = [
    match({
      id: "m_demo_football",
      venueId: "v_football",
      venueName: "Velocity Football Turf",
      courtName: "Astro Pitch 1 (5-a-Side)",
      sport: "Football",
      inDays: 1,
      timeSlot: "18:00 - 19:00",
      totalCost: 50,
      totalSlots: 10,
      host: marcus,
      skillLevel: "Intermediate",
      description:
        "Friendly 5-a-side under the floodlights. Bibs and ball provided — just bring boots!",
      extraPlayers: [
        "Jordan Smith",
        "Priya Nair",
        "Sam Carter",
        "Leo Park",
        "Maya Rao",
      ],
    }),
    match({
      id: "m_demo_badminton",
      venueId: "v_badminton",
      venueName: "Apex Badminton Hub",
      courtName: "Badminton Court 1 (Wooden Floor)",
      sport: "Badminton",
      inDays: 2,
      timeSlot: "19:00 - 20:00",
      totalCost: 60,
      totalSlots: 4,
      host: owner,
      skillLevel: "Open to All",
      description:
        "Doubles rally session on the wooden floor. Shuttles provided, all levels welcome.",
      extraPlayers: ["Nina Shah"],
    }),
    match({
      id: "m_demo_cricket",
      venueId: "v_cricket",
      venueName: "Thunder Box Cricket Complex",
      courtName: "Box Cricket Pitch 1 (Main Turf)",
      sport: "Cricket",
      inDays: 3,
      timeSlot: "17:00 - 18:00",
      totalCost: 96,
      totalSlots: 12,
      host: marcus,
      skillLevel: "Casual / Beginner",
      description:
        "Box cricket with bowling machine warm-up. Bat and ball rental included.",
      extraPlayers: [
        "Jordan Smith",
        "Priya Nair",
        "Sam Carter",
        "Leo Park",
        "Maya Rao",
        "Arjun Mehta",
        "Kavya Iyer",
      ],
    }),
  ];

  // Alex's split-pay booking: host share paid, teammates pending.
  data.bookings = [
    {
      id: "b_demo_split_alex",
      userId: "u1",
      userName: "Alex Rivera",
      userEmail: "alex@example.com",
      venueId: "v_badminton",
      venueName: "Apex Badminton Hub",
      courtName: "Badminton Court 1 (Wooden Floor)",
      sport: "Badminton",
      date: dateOffset(2),
      timeSlot: "18:00 - 19:00",
      totalPrice: 60,
      status: "Confirmed",
      bookingCategory: "Split-Pay",
      isSplitPay: true,
      splitPlayers: [
        {
          name: "Alex Rivera (Host)",
          email: "alex@example.com",
          share: 20,
          amount: 20,
          status: "Paid",
        },
        {
          name: "Marcus Vance",
          email: "marcus@example.com",
          share: 20,
          amount: 20,
          status: "Pending Link Sent",
        },
        {
          name: "Priya Nair",
          email: "priya@example.com",
          share: 20,
          amount: 20,
          status: "Pending Link Sent",
        },
      ],
      createdAt: now,
    },
  ];

  // One open report so the admin moderation queue demos well.
  data.reports = [
    {
      id: "r_demo_report",
      reporterId: "u3",
      reporterName: "Marcus Vance",
      targetType: "Facility",
      targetName: "Velocity Football Turf",
      reason:
        "One floodlight flickered during the evening slot. Please ask the venue to check it before the weekend games.",
      status: "Pending Review",
      date: dateOffset(0),
      createdAt: now,
    },
  ];

  return data;
}

module.exports = {
  buildSeedData,
  defaultAvatars,
  seedData,
  venueGalleries,
  venueImages,
};
