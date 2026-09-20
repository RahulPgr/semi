const express = require("express");
const { defaultAvatars } = require("../models");
const { seedData } = require("../data/seedData");
const { Venue, Court, OpenMatch, Booking, User, Report } = require("../models");

const router = express.Router();

async function seedDatabase() {
  const [userCount, venueCount, courtCount, matchCount, bookingCount, reportCount] =
    await Promise.all([
      User.countDocuments(),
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

  if (userCount === 0) {
    for (const user of seedData.users) {
      await User.findOneAndUpdate(
        { email: user.email.toLowerCase() },
        { $set: { ...user, email: user.email.toLowerCase() } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    }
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

router.get("/auth/me", async (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token =
    authHeader.replace(/^Bearer\s+/i, "") || req.headers["x-auth-token"];

  if (!token) {
    return res.status(401).json({ message: "No session token provided." });
  }

  const user = await User.findOne({ token });
  if (!user) {
    return res
      .status(401)
      .json({ message: "Invalid or expired session token." });
  }

  if (user.status === "Banned") {
    return res
      .status(403)
      .json({ message: "Your account has been suspended." });
  }

  const { password: _password, token: _token, ...safeUser } = user.toObject();
  res.json({ user: safeUser });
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

  if (user.status === "Banned") {
    return res
      .status(403)
      .json({ message: "Account has been suspended. Please contact support." });
  }

  const token = `qc_session_${Date.now()}_${user.id}`;
  const updatedUser = await User.findOneAndUpdate(
    { id: user.id },
    { $set: { token } },
    { new: true },
  );

  const {
    password: _password,
    token: _t,
    ...safeUser
  } = (updatedUser || user).toObject();
  res.json({ user: safeUser, token, message: "Login successful" });
});

router.post("/auth/register", async (req, res) => {
  const {
    name,
    email,
    password,
    role = "User",
    phone,
    favoriteSports = [],
    avatar,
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

  const userId = `u_${Date.now()}`;
  const token = `qc_session_${Date.now()}_${userId}`;
  const chosenAvatar =
    avatar || defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];

  const newUser = await User.create({
    id: userId,
    name,
    email: email.toLowerCase(),
    password,
    role,
    status: "Active",
    avatar: chosenAvatar,
    phone: phone || "+1 555-0100",
    favoriteSports,
    token,
  });

  const { password: _password, token: _t, ...safeUser } = newUser.toObject();
  res
    .status(201)
    .json({ user: safeUser, token, message: "Registration successful" });
});

router.post("/auth/logout", async (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token =
    authHeader.replace(/^Bearer\s+/i, "") || req.headers["x-auth-token"];

  if (token) {
    const user = await User.findOne({ token });
    if (user) {
      await User.findOneAndUpdate({ id: user.id }, { $set: { token: null } });
    }
  }

  res.json({ message: "Logged out successfully." });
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

router.put("/venues/:id", async (req, res) => {
  const venue = await Venue.findOneAndUpdate(
    { id: req.params.id },
    { $set: req.body },
    { new: true },
  );
  if (!venue) return res.status(404).json({ message: "Venue not found" });
  res.json(venue);
});

router.delete("/venues/:id", async (req, res) => {
  const result = await Venue.deleteOne({ id: req.params.id });
  if (result.deletedCount === 0)
    return res.status(404).json({ message: "Venue not found" });
  await Court.deleteMany({ venueId: req.params.id });
  res.json({ message: "Venue and associated courts deleted successfully" });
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

router.put("/courts/:id", async (req, res) => {
  const court = await Court.findOneAndUpdate(
    { id: req.params.id },
    { $set: req.body },
    { new: true },
  );
  if (!court) return res.status(404).json({ message: "Court not found" });
  res.json(court);
});

router.delete("/courts/:id", async (req, res) => {
  const result = await Court.deleteOne({ id: req.params.id });
  if (result.deletedCount === 0)
    return res.status(404).json({ message: "Court not found" });
  res.json({ message: "Court deleted successfully" });
});

router.patch("/courts/:id/slots", async (req, res) => {
  const court = await Court.findOne({ id: req.params.id });
  if (!court) return res.status(404).json({ message: "Court not found" });

  const { timeSlot } = req.body || {};
  const currentBlocked = court.blockedSlots || [];
  const updated = currentBlocked.includes(timeSlot)
    ? currentBlocked.filter((s) => s !== timeSlot)
    : [...currentBlocked, timeSlot];

  court.blockedSlots = updated;
  await court.save();
  res.json(court);
});

router.post("/reports", async (req, res) => {
  const { reporterName, targetType, targetName, reason } = req.body || {};
  if (!targetName || !reason) {
    return res.status(400).json({ message: "Report details are incomplete." });
  }

  const report = await Report.create({
    id: `r_${Date.now()}`,
    reporterName: reporterName || "Anonymous User",
    targetType: targetType || "Facility",
    targetName,
    reason,
    status: "Pending Review",
    date: new Date().toISOString().split("T")[0],
  });

  res.status(201).json(report);
});

router.patch("/reports/:id/status", async (req, res) => {
  const report = await Report.findOneAndUpdate(
    { id: req.params.id },
    { $set: { status: req.body.status || "Resolved" } },
    { new: true },
  );
  if (!report) return res.status(404).json({ message: "Report not found" });
  res.json(report);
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

  const existingBookings = await Booking.find({
    venueId,
    courtName,
    date,
    timeSlot,
  });

  const isDoubleBooked = existingBookings.some((b) => b.status !== "Cancelled");
  if (isDoubleBooked) {
    return res.status(409).json({
      message:
        "This time slot is already booked by another user. Please select a different time slot.",
    });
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
  const [venueTotal, bookingTotal, matchTotal, activeUsers, userTotal, ownerTotal] =
    await Promise.all([
      Venue.countDocuments(),
      Booking.countDocuments(),
      OpenMatch.countDocuments(),
      User.countDocuments({ status: "Active" }),
      User.countDocuments(),
      User.countDocuments({ role: "Facility Owner" }),
    ]);

  res.json({
    totalVenues: venueTotal,
    totalBookings: bookingTotal,
    totalMatches: matchTotal,
    activeUsers,
    totalUsers: userTotal,
    totalOwners: ownerTotal,
  });
});

module.exports = { router, seedDatabase };
