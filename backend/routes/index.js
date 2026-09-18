const express = require("express");
const { defaultAvatars } = require("../models");
const { seedData } = require("../data/seedData");
const { Venue, Court, OpenMatch, Booking, User, Report } = require("../models");

const router = express.Router();

async function seedDatabase() {
  const [venueCount, courtCount, matchCount, bookingCount, reportCount] =
    await Promise.all([
      Venue.countDocuments(),
      Court.countDocuments(),
      OpenMatch.countDocuments(),
      Booking.countDocuments(),
      Report.countDocuments(),
    ]);

  if (venueCount === 0) await Venue.insertMany(seedData.venues);
  if (courtCount === 0) await Court.insertMany(seedData.courts);
  if (matchCount === 0) await OpenMatch.insertMany(seedData.matches);
  if (bookingCount === 0) await Booking.insertMany(seedData.bookings);
  if (reportCount === 0) await Report.insertMany(seedData.reports);

  for (const user of seedData.users) {
    await User.findOneAndUpdate(
      { email: user.email.toLowerCase() },
      { $set: { ...user, email: user.email.toLowerCase() } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }
}

router.get("/health", (req, res) => {
  res.json({
    ok: true,
    message: "QuickCourt backend is running",
    timestamp: new Date().toISOString(),
  });
});

router.get("/venues", async (req, res) => {
  const venues = await Venue.find().sort({ name: 1 });
  res.json(venues);
});

router.get("/venues/:id", async (req, res) => {
  const venue = await Venue.findOne({ id: req.params.id });
  if (!venue) return res.status(404).json({ message: "Venue not found" });
  res.json(venue);
});

router.get("/courts", async (req, res) => {
  const courts = await Court.find().sort({ name: 1 });
  res.json(courts);
});

router.get("/open-matches", async (req, res) => {
  const matches = await OpenMatch.find().sort({ createdAt: -1 });
  res.json(matches);
});

router.get("/bookings", async (req, res) => {
  const bookings = await Booking.find().sort({ createdAt: -1 });
  res.json(bookings);
});

router.get("/reports", async (req, res) => {
  const reports = await Report.find().sort({ createdAt: -1 });
  res.json(reports);
});

router.get("/users", async (req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.json(users.map(({ password, ...user }) => user));
});

router.patch("/users/:id/status", async (req, res) => {
  const user = await User.findOneAndUpdate(
    { id: req.params.id },
    { $set: { status: req.body.status || "Active" } },
    { new: true },
  );

  if (!user) return res.status(404).json({ message: "User not found" });

  const { password, ...safeUser } = user.toObject();
  res.json(safeUser);
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email and password are required." });
  }

  const user = await User.findOne({ email: email.toLowerCase(), password });
  if (!user)
    return res.status(401).json({ message: "Invalid email or password." });

  const { password: _password, ...safeUser } = user.toObject();
  res.json({ user: safeUser, message: "Login successful" });
});

router.post("/auth/register", async (req, res) => {
  const {
    name,
    email,
    password,
    role = "User",
    phone,
    favoriteSports = [],
  } = req.body || {};

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Name, email, and password are required." });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res
      .status(409)
      .json({ message: "User with this email already exists." });
  }

  const newUser = await User.create({
    id: `u_${Date.now()}`,
    name,
    email: email.toLowerCase(),
    password,
    role,
    status: "Active",
    avatar: defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)],
    phone: phone || "+1 555-0100",
    favoriteSports,
  });

  const { password: _password, ...safeUser } = newUser.toObject();
  res.status(201).json({ user: safeUser, message: "Registration successful" });
});

router.post("/venues", async (req, res) => {
  const {
    name,
    address,
    shortLocation,
    description,
    sports = [],
    startingPrice,
    image,
    amenities = [],
    operatingHours,
    ownerId,
    status,
  } = req.body || {};

  if (!name || !address) {
    return res
      .status(400)
      .json({ message: "Venue name and address are required." });
  }

  const venue = await Venue.create({
    id: `v_${Date.now()}`,
    name,
    description: description || "New sports facility",
    address,
    shortLocation: shortLocation || address.split(",")[0],
    sports: Array.isArray(sports) ? sports : [sports],
    startingPrice: Number(startingPrice || 0),
    rating: 5,
    reviewsCount: 0,
    status: status || "Pending",
    ownerId: ownerId || "u2",
    image:
      image ||
      "https://images.unsplash.com/photo-1521537634581-0dced2efa2a3?auto=format&fit=crop&w=800&q=80",
    amenities: amenities.length ? amenities : ["Parking", "WiFi"],
    operatingHours: operatingHours || "06:00 AM - 11:00 PM",
    photos: [
      image ||
        "https://images.unsplash.com/photo-1521537634581-0dced2efa2a3?auto=format&fit=crop&w=800&q=80",
    ],
  });

  res.status(201).json(venue);
});

router.post("/courts", async (req, res) => {
  const { venueId, name, sport, pricePerHour, operatingHours } = req.body || {};

  if (!venueId || !name || !sport) {
    return res.status(400).json({ message: "Court details are incomplete." });
  }

  const court = await Court.create({
    id: `c_${Date.now()}`,
    venueId,
    name,
    sport,
    pricePerHour: Number(pricePerHour || 0),
    operatingHours: operatingHours || "06:00 - 23:00",
    status: "Available",
    blockedSlots: [],
  });

  res.status(201).json(court);
});

router.post("/bookings", async (req, res) => {
  const {
    userId,
    userName,
    userEmail,
    venueId,
    venueName,
    courtName,
    sport,
    date,
    timeSlot,
    totalPrice,
    splitPay = false,
    splitEmails = [],
  } = req.body || {};

  if (!userId || !venueId || !courtName || !date || !timeSlot) {
    return res.status(400).json({ message: "Booking details are incomplete." });
  }

  const booking = await Booking.create({
    id: `b${Date.now()}`,
    userId,
    userName,
    userEmail,
    venueId,
    venueName,
    courtName,
    sport,
    date,
    timeSlot,
    totalPrice,
    status: "Confirmed",
    isSplitPay: splitPay,
    splitPlayers:
      splitPay && splitEmails.length > 0
        ? [
            {
              name: `${userName} (Host)`,
              email: userEmail,
              share: totalPrice / (splitEmails.length + 1),
              status: "Paid",
            },
            ...splitEmails.map((email) => ({
              name: email.split("@")[0],
              email,
              share: totalPrice / (splitEmails.length + 1),
              status: "Pending Link Sent",
            })),
          ]
        : [],
    createdAt: new Date().toISOString().split("T")[0],
  });

  res.status(201).json(booking);
});

router.post("/open-matches", async (req, res) => {
  const {
    hostId,
    hostName,
    hostAvatar,
    venueId,
    venueName,
    courtName,
    sport,
    date,
    timeSlot,
    totalCost,
    totalSlots,
    skillLevel,
    description,
  } = req.body || {};

  if (!hostId || !venueId || !courtName || !date || !timeSlot) {
    return res.status(400).json({ message: "Match details are incomplete." });
  }

  const match = await OpenMatch.create({
    id: `m_${Date.now()}`,
    venueId,
    venueName,
    courtName,
    sport,
    date,
    timeSlot,
    totalCost,
    perPlayerPrice: Number((totalCost / totalSlots).toFixed(2)),
    totalSlots,
    filledSlots: 1,
    hostId,
    hostName,
    hostAvatar: hostAvatar || defaultAvatars[0],
    skillLevel,
    description,
    participants: [{ userId: hostId, name: hostName, paid: true }],
  });

  res.status(201).json(match);
});

router.post("/open-matches/:id/join", async (req, res) => {
  const match = await OpenMatch.findOne({ id: req.params.id });
  if (!match) return res.status(404).json({ message: "Match not found." });

  const { userId, userName } = req.body || {};
  if (!userId || !userName) {
    return res
      .status(400)
      .json({ message: "User details are required to join." });
  }

  if (match.filledSlots >= match.totalSlots) {
    return res.status(400).json({ message: "This match is already full." });
  }

  if (match.participants.some((p) => p.userId === userId)) {
    return res
      .status(400)
      .json({ message: "You are already part of this match." });
  }

  match.filledSlots += 1;
  match.participants.push({ userId, name: userName, paid: true });
  await match.save();

  res.json(match);
});

router.patch("/venues/:id/status", async (req, res) => {
  const venue = await Venue.findOneAndUpdate(
    { id: req.params.id },
    {
      $set: {
        status: req.body.status || "Approved",
        adminComments: req.body.comments || "",
      },
    },
    { new: true },
  );

  if (!venue) return res.status(404).json({ message: "Venue not found" });
  res.json(venue);
});

router.get("/admin/stats", async (req, res) => {
  const [venueTotal, bookingTotal, matchTotal, activeUsers] = await Promise.all(
    [
      Venue.countDocuments(),
      Booking.countDocuments(),
      OpenMatch.countDocuments(),
      User.countDocuments({ status: "Active" }),
    ],
  );

  res.json({
    totalVenues: venueTotal,
    totalBookings: bookingTotal,
    totalMatches: matchTotal,
    activeUsers,
  });
});

module.exports = { router, seedDatabase };
