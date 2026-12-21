const crypto = require("crypto");
const express = require("express");
const { Booking, Court, OpenMatch, Report, User, Venue } = require("../models");
const {
  buildSeedData,
  defaultAvatars,
  venueImages,
} = require("../data/seedData");
const {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  sanitizeUser,
  verifyPassword,
  verifySessionToken,
} = require("../utils/security");

const router = express.Router();

const REGISTERABLE_ROLES = ["User", "Facility Owner"];
const VENUE_STATUSES = ["Pending", "Approved", "Rejected"];
const USER_STATUSES = ["Active", "Banned"];
const REPORT_STATUSES = ["Pending Review", "Resolved", "Dismissed"];
const SPORTS = ["Cricket", "Football", "Pickleball", "Badminton", "Kabaddi"];

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const httpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const bodyOf = (req) =>
  req.body && typeof req.body === "object" && !Array.isArray(req.body)
    ? req.body
    : {};

const cleanString = (value, { max = 300, required = false } = {}) => {
  if (typeof value !== "string") return required ? null : "";
  const cleaned = value.trim().slice(0, max);
  return required && !cleaned ? null : cleaned;
};

const cleanEmail = (value) => {
  const email = cleanString(value, { max: 254 }).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
};

const cleanNumber = (value, { min = 0, max = 1000000 } = {}) => {
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max
    ? number
    : null;
};

const cleanStringArray = (value, { maxItems = 20, maxLength = 80 } = {}) => {
  const values = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  return [
    ...new Set(
      values
        .map((item) => cleanString(item, { max: maxLength }))
        .filter(Boolean),
    ),
  ].slice(0, maxItems);
};

const cleanUrl = (value) => {
  const url = cleanString(value, { max: 2048 });
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol)
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
};

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

// Booking/match dates are calendar dates; reject anything before today
// (UTC). Clients default to their local today, which is never behind
// UTC today for the demo audience, so same-day bookings still pass.
const isPastDate = (value) =>
  isValidDate(value) && value < new Date().toISOString().split("T")[0];

const makeId = (prefix) => `${prefix}_${crypto.randomUUID()}`;

async function seedDatabase() {
  const [
    userCount,
    venueCount,
    courtCount,
    matchCount,
    bookingCount,
    reportCount,
  ] = await Promise.all([
    User.countDocuments(),
    Venue.countDocuments(),
    Court.countDocuments(),
    OpenMatch.countDocuments(),
    Booking.countDocuments(),
    Report.countDocuments(),
  ]);

  // Fresh future-dated demo content on every seed, so a recycled
  // serverless instance never demos empty matches/bookings/queues.
  const seed = buildSeedData();
  if (venueCount === 0) {
    await Venue.insertMany(seed.venues);
  } else if (!(await Venue.findOne({ id: "v_pending_demo" }))) {
    // Bundled db.json predates the pending demo venue; ensure the
    // admin approval queue always has something to review.
    await Venue.insertMany(
      seed.venues.filter((venue) => venue.id === "v_pending_demo"),
    );
  }
  if (courtCount === 0) {
    await Court.insertMany(seed.courts);
  } else if (!(await Court.findOne({ id: "c_pending_demo_1" }))) {
    await Court.insertMany(
      seed.courts.filter((court) => court.id === "c_pending_demo_1"),
    );
  }
  if (matchCount === 0) await OpenMatch.insertMany(seed.matches);
  if (bookingCount === 0) await Booking.insertMany(seed.bookings);
  if (reportCount === 0) await Report.insertMany(seed.reports);
  if (userCount === 0) await User.insertMany(seed.users);
}

const getBearerToken = (req) => {
  const authHeader = req.headers.authorization || "";
  return (
    authHeader.replace(/^Bearer\s+/i, "").trim() ||
    req.headers["x-auth-token"] ||
    ""
  );
};

async function loadCurrentUser(req, { required = false } = {}) {
  const token = getBearerToken(req);
  if (!token) {
    if (required) throw httpError(401, "Authentication required.");
    return null;
  }
  const claims = verifySessionToken(token);
  let user = null;
  if (claims) {
    user =
      (await User.findOne({ id: claims.sub })) ||
      (claims.email ? await User.findOne({ email: claims.email }) : null);
    if (!user) {
      // The JSON store reset (new serverless instance) and this account
      // is not in the fresh seed. The signed claims are still proof of
      // identity, so rebuild the session user from them.
      user = {
        id: claims.sub,
        email: claims.email || "",
        name: claims.name || "QuickCourt Player",
        role: claims.role || "User",
        status: "Active",
        avatar: defaultAvatars[0],
        phone: "",
        favoriteSports: [],
      };
    }
  } else {
    // Legacy pre-stateless token stored as a hash in the database.
    user = await User.findOne({ tokenHash: hashSessionToken(token) });
  }
  if (!user) {
    if (required) throw httpError(401, "Invalid or expired session token.");
    return null;
  }
  if (user.status === "Banned")
    throw httpError(403, "Your account has been suspended.");
  req.currentUser = user;
  req.sessionToken = token;
  return user;
}

// Brute-force guard for credential endpoints (per instance; a shared
// store would be needed for strict global limits in production).
const authAttempts = new Map();
const rateLimitAuth = (req, _res, next) => {
  const key = `${req.ip || "unknown"}:${cleanEmail(bodyOf(req).email) || ""}`;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const attempts = (authAttempts.get(key) || []).filter(
    (time) => now - time < windowMs,
  );
  if (attempts.length >= 20) {
    return next(
      httpError(429, "Too many attempts. Please try again in 15 minutes."),
    );
  }
  attempts.push(now);
  authAttempts.set(key, attempts);
  if (authAttempts.size > 5000) authAttempts.clear();
  return next();
};

const requireAuth = asyncHandler(async (req, _res, next) => {
  await loadCurrentUser(req, { required: true });
  next();
});

const optionalAuth = asyncHandler(async (req, _res, next) => {
  await loadCurrentUser(req);
  next();
});

const requireRole = (...roles) =>
  asyncHandler(async (req, _res, next) => {
    const user =
      req.currentUser || (await loadCurrentUser(req, { required: true }));
    if (!roles.includes(user.role))
      throw httpError(403, "You do not have permission to do this.");
    next();
  });

const canManageVenue = (user, venue) =>
  user?.role === "Admin" ||
  (user?.role === "Facility Owner" && venue?.ownerId === user.id);

async function getVenueOr404(id) {
  const venue = await Venue.findOne({ id });
  if (!venue) throw httpError(404, "Venue not found");
  return venue;
}

async function getCourtOr404(id) {
  const court = await Court.findOne({ id });
  if (!court) throw httpError(404, "Court not found");
  return court;
}

async function requireVenueManager(req, venue) {
  const user =
    req.currentUser || (await loadCurrentUser(req, { required: true }));
  if (!canManageVenue(user, venue)) {
    throw httpError(403, "You can only manage your own facility.");
  }
  return user;
}

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    message: "QuickCourt backend is running",
    timestamp: new Date().toISOString(),
  });
});

router.get(
  "/venues",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const venues = await Venue.find().sort({ name: 1 });
    const visible = venues.filter(
      (venue) =>
        venue.status === "Approved" ||
        req.currentUser?.role === "Admin" ||
        venue.ownerId === req.currentUser?.id,
    );
    res.json(visible);
  }),
);

router.get(
  "/venues/:id",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const venue = await getVenueOr404(req.params.id);
    if (
      venue.status !== "Approved" &&
      req.currentUser?.role !== "Admin" &&
      venue.ownerId !== req.currentUser?.id
    ) {
      throw httpError(404, "Venue not found");
    }
    res.json(venue);
  }),
);

router.get(
  "/courts",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const [courts, venues] = await Promise.all([
      Court.find().sort({ name: 1 }),
      Venue.find().sort({ name: 1 }),
    ]);
    const venueById = new Map(venues.map((venue) => [venue.id, venue]));
    res.json(
      courts.filter((court) => {
        const venue = venueById.get(court.venueId);
        return (
          venue?.status === "Approved" ||
          req.currentUser?.role === "Admin" ||
          venue?.ownerId === req.currentUser?.id
        );
      }),
    );
  }),
);

router.get(
  "/open-matches",
  asyncHandler(async (_req, res) => {
    res.json(await OpenMatch.find().sort({ createdAt: -1 }));
  }),
);

router.get(
  "/bookings",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const [bookings, venues] = await Promise.all([
      Booking.find().sort({ createdAt: -1 }),
      Venue.find().sort({ name: 1 }),
    ]);
    const ownedVenueIds = new Set(
      venues
        .filter((venue) => venue.ownerId === req.currentUser?.id)
        .map((venue) => venue.id),
    );
    res.json(
      bookings.map((booking) => {
        const plain = booking.toObject();
        const canSeeDetails =
          req.currentUser?.role === "Admin" ||
          plain.userId === req.currentUser?.id ||
          ownedVenueIds.has(plain.venueId);
        if (canSeeDetails) return plain;
        // Public slot occupancy only: enough for availability calendars,
        // without exposing customer names, emails, or payment details.
        return {
          id: plain.id,
          venueId: plain.venueId,
          courtName: plain.courtName,
          sport: plain.sport,
          date: plain.date,
          timeSlot: plain.timeSlot,
          status: plain.status,
          createdAt: plain.createdAt,
        };
      }),
    );
  }),
);

router.get(
  "/reports",
  requireRole("Admin"),
  asyncHandler(async (_req, res) => {
    res.json(await Report.find().sort({ createdAt: -1 }));
  }),
);

router.get(
  "/users",
  requireRole("Admin"),
  asyncHandler(async (_req, res) => {
    const users = await User.find().sort({ name: 1 });
    res.json(users.map((user) => sanitizeUser(user)));
  }),
);

router.patch(
  "/users/:id/status",
  requireRole("Admin"),
  asyncHandler(async (req, res) => {
    const status = cleanString(bodyOf(req).status, { max: 20 });
    if (!USER_STATUSES.includes(status))
      throw httpError(400, "Invalid user status.");
    if (req.params.id === req.currentUser.id && status === "Banned") {
      throw httpError(400, "You cannot ban your own account.");
    }
    const target = await User.findOne({ id: req.params.id });
    if (!target) throw httpError(404, "User not found");
    if (target.role === "Admin" && status === "Banned") {
      throw httpError(400, "Administrator accounts cannot be banned here.");
    }
    const user = await User.findOneAndUpdate(
      { id: req.params.id },
      { $set: { status } },
      { new: true },
    );
    res.json(sanitizeUser(user));
  }),
);

router.get(
  "/auth/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: sanitizeUser(req.currentUser) });
  }),
);

router.patch(
  "/auth/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const updates = {};
    if (body.name !== undefined) {
      updates.name = cleanString(body.name, { max: 100, required: true });
      if (!updates.name) throw httpError(400, "Name is required.");
    }
    if (body.phone !== undefined)
      updates.phone = cleanString(body.phone, { max: 30 });
    if (body.avatar !== undefined) {
      updates.avatar = cleanUrl(body.avatar);
      if (!updates.avatar)
        throw httpError(400, "Avatar must be a valid image URL.");
    }
    if (body.favoriteSports !== undefined) {
      updates.favoriteSports = cleanStringArray(body.favoriteSports).filter(
        (sport) => SPORTS.includes(sport),
      );
    }
    if (body.companyName !== undefined) {
      updates.companyName = cleanString(body.companyName, { max: 120 });
    }
    let user = await User.findOneAndUpdate(
      { id: req.currentUser.id },
      { $set: updates },
      { new: true },
    );
    if (!user) {
      // Claims-rebuilt session (DB reset): the signed token proved
      // identity but no record exists yet. Persist the merged user so
      // the profile edit sticks instead of returning a null user.
      const merged = { ...sanitizeUser(req.currentUser), ...updates };
      user = await User.findOneAndUpdate(
        { id: req.currentUser.id },
        { $set: merged },
        { new: true, upsert: true },
      );
      if (!user) user = merged;
    }
    res.json({ user: sanitizeUser(user) });
  }),
);

router.post(
  "/auth/login",
  rateLimitAuth,
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const email = cleanEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password)
      throw httpError(400, "Email and password are required.");

    const user = await User.findOne({ email });
    if (
      !user ||
      !verifyPassword(password, user.passwordHash || user.password)
    ) {
      throw httpError(401, "Invalid email or password.");
    }
    if (user.status === "Banned") {
      throw httpError(
        403,
        "Account has been suspended. Please contact support.",
      );
    }

    const token = createSessionToken(user);
    let updatedUser = user;
    if (!user.passwordHash) {
      updatedUser = await User.findOneAndUpdate(
        { id: user.id },
        { $set: { passwordHash: hashPassword(password) } },
        { new: true },
      );
    }
    res.json({
      user: sanitizeUser(updatedUser),
      token,
      message: "Login successful",
    });
  }),
);

router.post(
  "/auth/register",
  rateLimitAuth,
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const name = cleanString(body.name, { max: 100, required: true });
    const email = cleanEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    const role = REGISTERABLE_ROLES.includes(body.role) ? body.role : "User";
    if (!name || !email || password.length < 8) {
      throw httpError(
        400,
        "Name, a valid email, and a password of at least 8 characters are required.",
      );
    }
    if (await User.findOne({ email })) {
      throw httpError(409, "User with this email already exists.");
    }

    const userId = makeId("u");
    const avatar =
      cleanUrl(body.avatar) ||
      defaultAvatars[crypto.randomInt(defaultAvatars.length)];
    const newUser = await User.create({
      id: userId,
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      status: "Active",
      avatar,
      phone: cleanString(body.phone, { max: 30 }) || "+1 555-0100",
      favoriteSports: cleanStringArray(body.favoriteSports).filter((sport) =>
        SPORTS.includes(sport),
      ),
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({
      user: sanitizeUser(newUser),
      token: createSessionToken(newUser),
      message: "Registration successful",
    });
  }),
);

router.post(
  "/auth/logout",
  asyncHandler(async (req, res) => {
    // Stateless tokens cannot be revoked server-side; the client
    // discards its copy. Clear any legacy stored token hash if present.
    const token = getBearerToken(req);
    if (token && !verifySessionToken(token)) {
      const user = await User.findOne({ tokenHash: hashSessionToken(token) });
      if (user) {
        await User.findOneAndUpdate(
          { id: user.id },
          { $set: { tokenHash: null } },
        );
      }
    }
    res.json({ message: "Logged out successfully." });
  }),
);

const venuePayload = (body, { partial = false } = {}) => {
  const payload = {};
  const setString = (key, max, required = false) => {
    if (body[key] === undefined && partial) return;
    const value = cleanString(body[key], { max, required });
    if (required && !value)
      throw httpError(400, "Venue name and address are required.");
    if (value || !partial) payload[key] = value;
  };

  setString("name", 140, !partial);
  setString("address", 240, !partial);
  setString("description", 1000);
  setString("shortLocation", 120);
  setString("operatingHours", 80);
  if (body.sports !== undefined || !partial) {
    payload.sports = cleanStringArray(body.sports).filter((sport) =>
      SPORTS.includes(sport),
    );
    if (!partial && payload.sports.length === 0) payload.sports = ["Badminton"];
  }
  if (body.startingPrice !== undefined || !partial) {
    payload.startingPrice = cleanNumber(body.startingPrice ?? 0, {
      max: 100000,
    });
    if (payload.startingPrice === null)
      throw httpError(400, "Starting price is invalid.");
  }
  if (body.image !== undefined || !partial) {
    payload.image = cleanUrl(body.image) || venueImages.Arena;
  }
  if (body.photos !== undefined || !partial) {
    const photos = (Array.isArray(body.photos) ? body.photos : [])
      .map((photo) => cleanUrl(photo))
      .filter(Boolean)
      .slice(0, 8);
    payload.photos = photos.length
      ? photos
      : [payload.image || venueImages.Arena];
  }
  if (body.amenities !== undefined || !partial) {
    payload.amenities = cleanStringArray(body.amenities);
    if (!partial && payload.amenities.length === 0)
      payload.amenities = ["Parking", "WiFi"];
  }
  if (!payload.shortLocation && payload.address) {
    payload.shortLocation = payload.address.split(",")[0].trim();
  }
  if (!partial && !payload.description)
    payload.description = "New sports facility";
  if (!partial && !payload.operatingHours)
    payload.operatingHours = "06:00 AM - 11:00 PM";
  return payload;
};

router.post(
  "/venues",
  requireRole("Facility Owner", "Admin"),
  asyncHandler(async (req, res) => {
    const payload = venuePayload(bodyOf(req));
    const venue = await Venue.create({
      id: makeId("v"),
      ...payload,
      rating: 5,
      reviewsCount: 0,
      status: req.currentUser.role === "Admin" ? "Approved" : "Pending",
      ownerId: req.currentUser.id,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json(venue);
  }),
);

router.put(
  "/venues/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const venue = await getVenueOr404(req.params.id);
    await requireVenueManager(req, venue);
    const updated = await Venue.findOneAndUpdate(
      { id: venue.id },
      { $set: venuePayload(bodyOf(req), { partial: true }) },
      { new: true },
    );
    res.json(updated);
  }),
);

router.delete(
  "/venues/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const venue = await getVenueOr404(req.params.id);
    await requireVenueManager(req, venue);
    await Venue.deleteOne({ id: venue.id });
    await Court.deleteMany({ venueId: venue.id });
    res.json({ message: "Venue and associated courts deleted successfully" });
  }),
);

const courtPayload = (body, { partial = false } = {}) => {
  const payload = {};
  if (body.name !== undefined || !partial) {
    payload.name = cleanString(body.name, { max: 140, required: !partial });
    if (!partial && !payload.name)
      throw httpError(400, "Court details are incomplete.");
  }
  if (body.sport !== undefined || !partial) {
    payload.sport = cleanString(body.sport, { max: 40 });
    if (!SPORTS.includes(payload.sport))
      throw httpError(400, "Select a supported sport.");
  }
  if (body.pricePerHour !== undefined || !partial) {
    payload.pricePerHour = cleanNumber(body.pricePerHour ?? 0, { max: 100000 });
    if (payload.pricePerHour === null)
      throw httpError(400, "Court price is invalid.");
  }
  if (body.operatingHours !== undefined || !partial) {
    payload.operatingHours =
      cleanString(body.operatingHours, { max: 80 }) || "06:00 - 23:00";
  }
  if (body.status !== undefined) {
    if (!["Available", "Maintenance", "Unavailable"].includes(body.status)) {
      throw httpError(400, "Invalid court status.");
    }
    payload.status = body.status;
  }
  return payload;
};

router.post(
  "/courts",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const venue = await getVenueOr404(cleanString(body.venueId, { max: 100 }));
    await requireVenueManager(req, venue);
    const court = await Court.create({
      id: makeId("c"),
      venueId: venue.id,
      ...courtPayload(body),
      status: "Available",
      blockedSlots: [],
      createdAt: new Date().toISOString(),
    });
    res.status(201).json(court);
  }),
);

router.put(
  "/courts/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const court = await getCourtOr404(req.params.id);
    await requireVenueManager(req, await getVenueOr404(court.venueId));
    const updated = await Court.findOneAndUpdate(
      { id: court.id },
      { $set: courtPayload(bodyOf(req), { partial: true }) },
      { new: true },
    );
    res.json(updated);
  }),
);

router.delete(
  "/courts/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const court = await getCourtOr404(req.params.id);
    await requireVenueManager(req, await getVenueOr404(court.venueId));
    await Court.deleteOne({ id: court.id });
    res.json({ message: "Court deleted successfully" });
  }),
);

router.patch(
  "/courts/:id/slots",
  requireAuth,
  asyncHandler(async (req, res) => {
    const court = await getCourtOr404(req.params.id);
    await requireVenueManager(req, await getVenueOr404(court.venueId));
    const timeSlot = cleanString(bodyOf(req).timeSlot, {
      max: 40,
      required: true,
    });
    if (!timeSlot) throw httpError(400, "A time slot is required.");
    const currentBlocked = Array.isArray(court.blockedSlots)
      ? court.blockedSlots
      : [];
    const blockedSlots = currentBlocked.includes(timeSlot)
      ? currentBlocked.filter((slot) => slot !== timeSlot)
      : [...currentBlocked, timeSlot];
    const updated = await Court.findOneAndUpdate(
      { id: court.id },
      { $set: { blockedSlots } },
      { new: true },
    );
    res.json(updated);
  }),
);

router.post(
  "/reports",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const targetName = cleanString(body.targetName, {
      max: 160,
      required: true,
    });
    const reason = cleanString(body.reason, { max: 1000, required: true });
    if (!targetName || !reason)
      throw httpError(400, "Report details are incomplete.");
    const report = await Report.create({
      id: makeId("r"),
      reporterId: req.currentUser.id,
      reporterName: req.currentUser.name,
      targetType: cleanString(body.targetType, { max: 60 }) || "Facility",
      targetName,
      reason,
      status: "Pending Review",
      date: new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    });
    res.status(201).json(report);
  }),
);

router.patch(
  "/reports/:id/status",
  requireRole("Admin"),
  asyncHandler(async (req, res) => {
    const status = cleanString(bodyOf(req).status, { max: 30 }) || "Resolved";
    if (!REPORT_STATUSES.includes(status))
      throw httpError(400, "Invalid report status.");
    const report = await Report.findOneAndUpdate(
      { id: req.params.id },
      { $set: { status } },
      { new: true },
    );
    if (!report) throw httpError(404, "Report not found");
    res.json(report);
  }),
);

router.post(
  "/bookings",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const venue = await getVenueOr404(cleanString(body.venueId, { max: 100 }));
    if (
      venue.status !== "Approved" &&
      !canManageVenue(req.currentUser, venue)
    ) {
      throw httpError(404, "Venue not found");
    }
    const courtName = cleanString(body.courtName, { max: 160, required: true });
    const sport = cleanString(body.sport, { max: 40 });
    const date = cleanString(body.date, { max: 10 });
    const timeSlot = cleanString(body.timeSlot, { max: 40, required: true });
    const totalPrice = cleanNumber(body.totalPrice, { max: 1000000 });
    if (
      !courtName ||
      !SPORTS.includes(sport) ||
      !isValidDate(date) ||
      !timeSlot ||
      totalPrice === null
    ) {
      throw httpError(400, "Booking details are incomplete or invalid.");
    }
    if (isPastDate(date)) {
      throw httpError(400, "Booking date cannot be in the past.");
    }

    const existingBookings = await Booking.find({
      venueId: venue.id,
      courtName,
      date,
      timeSlot,
    });
    if (existingBookings.some((booking) => booking.status !== "Cancelled")) {
      throw httpError(
        409,
        "This time slot is already booked by another user. Please select a different time slot.",
      );
    }

    const splitPay = body.splitPay === true;
    const rawSplitEmails =
      splitPay && Array.isArray(body.splitEmails) ? body.splitEmails : [];
    const cleanedSplitEmails = rawSplitEmails.map(cleanEmail);
    if (splitPay && cleanedSplitEmails.some((email) => !email)) {
      throw httpError(400, "Every split-pay teammate needs a valid email.");
    }
    if (
      splitPay &&
      cleanedSplitEmails.some(
        (email) => email === req.currentUser.email?.toLowerCase(),
      )
    ) {
      throw httpError(
        400,
        "You are the host — split-pay teammates must be other people.",
      );
    }
    if (
      splitPay &&
      new Set(cleanedSplitEmails).size !== cleanedSplitEmails.length
    ) {
      throw httpError(400, "Split-pay teammate emails must be unique.");
    }
    const splitEmails = cleanedSplitEmails.slice(0, 20);
    const share = splitEmails.length
      ? totalPrice / (splitEmails.length + 1)
      : totalPrice;
    const booking = await Booking.create({
      id: makeId("b"),
      userId: req.currentUser.id,
      userName: req.currentUser.name,
      userEmail: req.currentUser.email,
      venueId: venue.id,
      venueName: venue.name,
      courtName,
      sport,
      date,
      timeSlot,
      totalPrice,
      status: "Confirmed",
      bookingCategory: splitPay ? "Split-Pay" : "Standard",
      isSplitPay: splitPay,
      splitPlayers: splitEmails.length
        ? [
            {
              name: `${req.currentUser.name} (Host)`,
              email: req.currentUser.email,
              share,
              amount: share,
              status: "Paid",
            },
            ...splitEmails.map((email) => ({
              name: email.split("@")[0],
              email,
              share,
              amount: share,
              status: "Pending Link Sent",
            })),
          ]
        : [],
      createdAt: new Date().toISOString(),
    });
    res.status(201).json(booking);
  }),
);

router.patch(
  "/bookings/:id/status",
  requireAuth,
  asyncHandler(async (req, res) => {
    const status = cleanString(bodyOf(req).status, { max: 30 });
    if (!["Cancelled", "Confirmed", "Completed"].includes(status)) {
      throw httpError(400, "Invalid booking status.");
    }
    const booking = await Booking.findOne({ id: req.params.id });
    if (!booking) throw httpError(404, "Booking not found");
    const venue = await Venue.findOne({ id: booking.venueId });
    const canManage =
      req.currentUser.role === "Admin" ||
      booking.userId === req.currentUser.id ||
      (venue && canManageVenue(req.currentUser, venue));
    if (!canManage) throw httpError(403, "You cannot update this booking.");
    if (
      status !== "Cancelled" &&
      booking.userId === req.currentUser.id &&
      req.currentUser.role === "User"
    ) {
      throw httpError(
        403,
        "Only the facility or an administrator can change this status.",
      );
    }
    const updated = await Booking.findOneAndUpdate(
      { id: booking.id },
      { $set: { status } },
      { new: true },
    );
    res.json(updated);
  }),
);

router.patch(
  "/bookings/:id/split-pay",
  requireAuth,
  asyncHandler(async (req, res) => {
    const email = cleanEmail(bodyOf(req).email);
    if (!email) throw httpError(400, "A valid player email is required.");
    const booking = await Booking.findOne({ id: req.params.id });
    if (!booking) throw httpError(404, "Booking not found");
    if (
      booking.userId !== req.currentUser.id &&
      req.currentUser.role !== "Admin"
    ) {
      throw httpError(403, "You cannot update this split payment.");
    }
    const splitPlayers = (booking.splitPlayers || []).map((player) =>
      player.email?.toLowerCase() === email
        ? { ...player, status: "Paid" }
        : player,
    );
    const updated = await Booking.findOneAndUpdate(
      { id: booking.id },
      { $set: { splitPlayers } },
      { new: true },
    );
    res.json(updated);
  }),
);

router.post(
  "/open-matches",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const venue = await getVenueOr404(cleanString(body.venueId, { max: 100 }));
    if (
      venue.status !== "Approved" &&
      !canManageVenue(req.currentUser, venue)
    ) {
      throw httpError(404, "Venue not found");
    }
    const courtName = cleanString(body.courtName, { max: 160, required: true });
    const sport = cleanString(body.sport, { max: 40 });
    const date = cleanString(body.date, { max: 10 });
    const timeSlot = cleanString(body.timeSlot, { max: 40, required: true });
    const totalCost = cleanNumber(body.totalCost, { min: 0.01, max: 1000000 });
    const totalSlots = cleanNumber(body.totalSlots, { min: 2, max: 100 });
    if (
      !courtName ||
      !SPORTS.includes(sport) ||
      !isValidDate(date) ||
      !timeSlot ||
      totalCost === null ||
      totalSlots === null ||
      !Number.isInteger(totalSlots)
    ) {
      throw httpError(400, "Match details are incomplete or invalid.");
    }
    if (isPastDate(date)) {
      throw httpError(400, "Match date cannot be in the past.");
    }

    const match = await OpenMatch.create({
      id: makeId("m"),
      venueId: venue.id,
      venueName: venue.name,
      courtName,
      sport,
      date,
      timeSlot,
      totalCost,
      perPlayerPrice: Number((totalCost / totalSlots).toFixed(2)),
      totalSlots,
      filledSlots: 1,
      hostId: req.currentUser.id,
      hostName: req.currentUser.name,
      hostAvatar: req.currentUser.avatar,
      skillLevel: cleanString(body.skillLevel, { max: 60 }) || "Open to All",
      description: cleanString(body.description, { max: 1000 }),
      status: "Open",
      participants: [
        { userId: req.currentUser.id, name: req.currentUser.name, paid: true },
      ],
      players: [
        {
          userId: req.currentUser.id,
          name: req.currentUser.name,
          avatar: req.currentUser.avatar,
          status: "Host (Paid)",
        },
      ],
      createdAt: new Date().toISOString(),
    });
    res.status(201).json(match);
  }),
);

router.post(
  "/open-matches/:id/join",
  requireAuth,
  asyncHandler(async (req, res) => {
    const match = await OpenMatch.findOne({ id: req.params.id });
    if (!match) throw httpError(404, "Match not found.");
    const participants = Array.isArray(match.participants)
      ? match.participants
      : [];
    const players = Array.isArray(match.players) ? match.players : [];
    if (participants.some((player) => player.userId === req.currentUser.id)) {
      throw httpError(400, "You are already part of this match.");
    }
    if (match.filledSlots >= match.totalSlots) {
      throw httpError(400, "This match is already full.");
    }
    const filledSlots = Number(match.filledSlots || participants.length) + 1;
    const updated = await OpenMatch.findOneAndUpdate(
      { id: match.id },
      {
        $set: {
          filledSlots,
          participants: [
            ...participants,
            {
              userId: req.currentUser.id,
              name: req.currentUser.name,
              paid: true,
            },
          ],
          players: [
            ...players,
            {
              userId: req.currentUser.id,
              name: req.currentUser.name,
              avatar: req.currentUser.avatar,
              status: "Joined",
            },
          ],
          status: filledSlots >= match.totalSlots ? "Filled" : "Open",
        },
      },
      { new: true },
    );
    res.json(updated);
  }),
);

router.patch(
  "/venues/:id/status",
  requireRole("Admin"),
  asyncHandler(async (req, res) => {
    const body = bodyOf(req);
    const status = cleanString(body.status, { max: 30 }) || "Approved";
    if (!VENUE_STATUSES.includes(status))
      throw httpError(400, "Invalid venue status.");
    const venue = await Venue.findOneAndUpdate(
      { id: req.params.id },
      {
        $set: {
          status,
          adminComments: cleanString(body.comments, { max: 1000 }),
        },
      },
      { new: true },
    );
    if (!venue) throw httpError(404, "Venue not found");
    res.json(venue);
  }),
);

router.get(
  "/admin/stats",
  requireRole("Admin"),
  asyncHandler(async (_req, res) => {
    const [
      venueTotal,
      bookingTotal,
      matchTotal,
      activeUsers,
      userTotal,
      ownerTotal,
    ] = await Promise.all([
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
  }),
);

module.exports = { router, seedDatabase };
