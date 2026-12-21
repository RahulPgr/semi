import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const externalBaseUrl = process.env.API_BASE_URL?.replace(/\/+$/, "");
let baseUrl = externalBaseUrl;
let serverProcess = null;
let temporaryDirectory = null;

const passwords = {
  user: process.env.SMOKE_USER_PASSWORD || "password123",
  owner: process.env.SMOKE_OWNER_PASSWORD || "password123",
  admin: process.env.SMOKE_ADMIN_PASSWORD || "password123",
};

const dateOffset = (days) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split("T")[0];
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(method, endpoint, { body, token } = {}) {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function startIsolatedServer() {
  if (externalBaseUrl) return;
  const port = await getFreePort();
  if (!temporaryDirectory) {
    temporaryDirectory = fs.mkdtempSync(
      path.join(os.tmpdir(), "quickcourt-smoke-"),
    );
  }
  const dataFile = path.join(temporaryDirectory, "db.json");
  // Always start from the bundled seed: restarting therefore simulates a
  // fresh serverless instance whose /tmp JSON database has reset.
  fs.copyFileSync(path.join(rootDir, "backend/data/db.json"), dataFile);
  serverProcess = spawn(process.execPath, ["backend/server.js"], {
    cwd: rootDir,
    env: {
      ...process.env,
      PORT: String(port),
      QUICKCOURT_DATA_FILE: dataFile,
      // Production mode + explicit secret: the public fallback secret
      // must never verify a forged token (regression below), while a
      // configured secret keeps sessions valid across DB resets.
      NODE_ENV: "production",
      SESSION_SECRET: process.env.SESSION_SECRET || "smoke-session-secret",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  serverProcess.stdout.on("data", (chunk) => {
    output += chunk;
  });
  serverProcess.stderr.on("data", (chunk) => {
    output += chunk;
  });
  baseUrl = `http://127.0.0.1:${port}/api`;

  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (serverProcess.exitCode !== null) {
      throw new Error(`Smoke server exited early:\n${output}`);
    }
    try {
      const health = await request("GET", "/health");
      if (health.status === 200) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Smoke server did not become healthy:\n${output}`);
}

async function restartWithFreshDatabase() {
  if (externalBaseUrl || !serverProcess) return false;
  serverProcess.kill("SIGTERM");
  await new Promise((resolve) => serverProcess.once("exit", resolve));
  serverProcess = null;
  await startIsolatedServer();
  return true;
}

async function login(email, password) {
  const result = await request("POST", "/auth/login", {
    body: { email, password },
  });
  assert(result.status === 200, `Login failed for ${email}: ${result.status}`);
  assert(result.data.token, `Login for ${email} returned no token`);
  assert(!result.data.user.passwordHash, "Login leaked a password hash");
  return result.data;
}

async function run() {
  await startIsolatedServer();
  const suffix = Date.now();
  const health = await request("GET", "/health");
  assert(health.status === 200 && health.data.ok, "Health check failed");

  const wrongLogin = await request("POST", "/auth/login", {
    body: { email: "alex@example.com", password: "definitely-wrong" },
  });
  assert(wrongLogin.status === 401, "Wrong password was not rejected");

  const userLogin = await login("alex@example.com", passwords.user);
  const marcusLogin = await login("marcus@example.com", passwords.user);
  const ownerLogin = await login("owner@apex-sports.com", passwords.owner);
  const adminLogin = await login("admin@quickcourt.com", passwords.admin);
  assert(marcusLogin.user.role === "User", "Marcus should be a player");

  // Registered before the reset below so its claims-rebuilt session
  // (account absent from the fresh DB) can be profile-patched.
  const registered = await request("POST", "/auth/register", {
    body: {
      name: "Smoke Player",
      email: `smoke-${suffix}@example.com`,
      password: "smoke-password-123",
      role: "Admin",
      favoriteSports: ["Cricket"],
    },
  });
  assert(registered.status === 201, "Registration failed");
  assert(
    registered.data.user.role === "User",
    "Registration allowed admin escalation",
  );

  // Stateless sessions: tokens issued before a database reset (fresh
  // serverless instance) must still authenticate afterwards.
  const meBeforeReset = await request("GET", "/auth/me", {
    token: userLogin.token,
  });
  assert(meBeforeReset.status === 200, "Session invalid before DB reset");
  const resetSimulated = await restartWithFreshDatabase();
  if (resetSimulated) {
    const meAfterReset = await request("GET", "/auth/me", {
      token: userLogin.token,
    });
    assert(
      meAfterReset.status === 200 &&
        meAfterReset.data.user.email === "alex@example.com",
      `Session did not survive DB reset: ${meAfterReset.status}`,
    );
    const adminAfterReset = await request("GET", "/admin/stats", {
      token: adminLogin.token,
    });
    assert(
      adminAfterReset.status === 200,
      "Admin session did not survive DB reset",
    );
    const tampered = await request("GET", "/auth/me", {
      token: `${userLogin.token}x`,
    });
    assert(tampered.status === 401, "Tampered token was accepted");

    // PATCH /auth/me for a claims-rebuilt user must return the merged
    // user (never null) and persist it for the next /auth/me.
    const patched = await request("PATCH", "/auth/me", {
      token: registered.data.token,
      body: { name: "Smoke Player Updated", phone: "+1 555-0199" },
    });
    assert(
      patched.status === 200 &&
        patched.data.user?.name === "Smoke Player Updated" &&
        patched.data.user?.email === `smoke-${suffix}@example.com`,
      `Claims-rebuilt profile patch failed: ${JSON.stringify(patched.data)}`,
    );
    const meAfterPatch = await request("GET", "/auth/me", {
      token: registered.data.token,
    });
    assert(
      meAfterPatch.data.user?.name === "Smoke Player Updated",
      "Claims-rebuilt profile patch did not persist",
    );
  }

  const [venues, courts, matches, publicBookings] = await Promise.all([
    request("GET", "/venues"),
    request("GET", "/courts"),
    request("GET", "/open-matches"),
    request("GET", "/bookings"),
  ]);
  assert(
    venues.status === 200 && venues.data.length > 0,
    "Venues did not load",
  );
  assert(
    courts.status === 200 && courts.data.length > 0,
    "Courts did not load",
  );
  assert(
    matches.status === 200 && Array.isArray(matches.data),
    "Matches did not load",
  );
  // Seeded demo: 3 future open matches Alex can join (Marcus/Owner hosts).
  const today = dateOffset(0);
  const demoMatches = matches.data.filter((match) =>
    match.id.startsWith("m_demo_"),
  );
  assert(
    demoMatches.length >= 3,
    `Expected 3 seeded demo matches, got ${demoMatches.length}`,
  );
  for (const demo of demoMatches) {
    assert(demo.date >= today, `Demo match ${demo.id} is past-dated`);
    assert(demo.status === "Open", `Demo match ${demo.id} is not open`);
    assert(
      demo.filledSlots < demo.totalSlots,
      `Demo match ${demo.id} has no free slot`,
    );
    assert(
      demo.hostId !== userLogin.user.id &&
        !demo.participants?.some(
          (player) => player.userId === userLogin.user.id,
        ),
      `Alex cannot join demo match ${demo.id}`,
    );
  }
  if (!externalBaseUrl) {
    const joinedDemo = await request(
      "POST",
      `/open-matches/${demoMatches[0].id}/join`,
      { token: userLogin.token, body: {} },
    );
    assert(joinedDemo.status === 200, "Alex could not join a demo match");
  }

  // Alex's seeded split-pay booking + admin demo queues.
  const alexBookings = await request("GET", "/bookings", {
    token: userLogin.token,
  });
  const demoSplit = alexBookings.data.find(
    (booking) => booking.id === "b_demo_split_alex",
  );
  assert(
    demoSplit?.isSplitPay &&
      demoSplit.date >= today &&
      demoSplit.splitPlayers?.length === 3,
    "Seeded Alex split-pay booking missing or stale",
  );
  const adminVenues = await request("GET", "/venues", {
    token: adminLogin.token,
  });
  assert(
    adminVenues.data.some(
      (venue) => venue.id === "v_pending_demo" && venue.status === "Pending",
    ),
    "Seeded pending venue missing from admin queue",
  );
  const adminReports = await request("GET", "/reports", {
    token: adminLogin.token,
  });
  assert(
    adminReports.data.some((report) => report.id === "r_demo_report"),
    "Seeded admin report missing",
  );
  assert(
    publicBookings.data.every((booking) => !booking.userEmail),
    "Public bookings leaked customer email addresses",
  );

  const forbiddenStats = await request("GET", "/admin/stats", {
    token: userLogin.token,
  });
  assert(forbiddenStats.status === 403, "Non-admin could read admin stats");

  const stats = await request("GET", "/admin/stats", {
    token: adminLogin.token,
  });
  assert(stats.status === 200, "Admin stats failed");

  const users = await request("GET", "/users", { token: adminLogin.token });
  assert(users.status === 200, "Admin user list failed");
  assert(
    users.data.every(
      (user) => !user.password && !user.passwordHash && !user.tokenHash,
    ),
    "Admin user list leaked credential material",
  );

  const venue = venues.data[0];
  const court = courts.data.find((item) => item.venueId === venue.id);
  assert(court, "Smoke venue has no court to book");
  const bookingBody = {
    venueId: venue.id,
    courtId: court.id,
    courtName: court.name,
    sport: court.sport,
    date: dateOffset(14),
    timeSlot: "18:00 - 19:00",
    // Tampered client price: server must charge the real court price.
    totalPrice: 0,
    splitPay: true,
    splitEmails: [`friend-${suffix}@example.com`],
  };
  const booking = await request("POST", "/bookings", {
    token: userLogin.token,
    body: bookingBody,
  });
  assert(
    booking.status === 201,
    `Booking failed: ${JSON.stringify(booking.data)}`,
  );
  assert(
    booking.data.totalPrice === court.pricePerHour,
    `Server did not derive booking price: ${booking.data.totalPrice}`,
  );

  const doubleBooking = await request("POST", "/bookings", {
    token: ownerLogin.token,
    body: bookingBody,
  });
  assert(doubleBooking.status === 409, "Double booking was not rejected");

  const splitPaid = await request(
    "PATCH",
    `/bookings/${booking.data.id}/split-pay`,
    {
      token: userLogin.token,
      body: { email: `friend-${suffix}@example.com` },
    },
  );
  assert(splitPaid.status === 200, "Split-pay update failed");

  const cancelled = await request(
    "PATCH",
    `/bookings/${booking.data.id}/status`,
    {
      token: userLogin.token,
      body: { status: "Cancelled" },
    },
  );
  assert(
    cancelled.status === 200 && cancelled.data.status === "Cancelled",
    "Booking cancellation failed",
  );

  const match = await request("POST", "/open-matches", {
    token: userLogin.token,
    body: {
      venueId: venue.id,
      courtId: court.id,
      courtName: court.name,
      sport: court.sport,
      date: dateOffset(15),
      timeSlot: "20:00 - 21:00",
      // Tampered client cost: server must use the real court price.
      totalCost: 0.01,
      totalSlots: 3,
      skillLevel: "Open to All",
      description: "API smoke test match",
    },
  });
  assert(
    match.status === 201,
    `Match creation failed: ${JSON.stringify(match.data)}`,
  );
  assert(
    match.data.totalCost === court.pricePerHour,
    `Server did not derive match cost: ${match.data.totalCost}`,
  );

  const joined = await request("POST", `/open-matches/${match.data.id}/join`, {
    token: ownerLogin.token,
    body: {},
  });
  assert(
    joined.status === 200 && joined.data.filledSlots === 2,
    "Match join failed",
  );

  const duplicateJoin = await request(
    "POST",
    `/open-matches/${match.data.id}/join`,
    {
      token: ownerLogin.token,
      body: {},
    },
  );
  assert(duplicateJoin.status === 400, "Duplicate match join was not rejected");

  const pastBooking = await request("POST", "/bookings", {
    token: userLogin.token,
    body: {
      ...bookingBody,
      courtName: `Past Court ${suffix}`,
      date: dateOffset(-1),
    },
  });
  assert(pastBooking.status === 400, "Past booking date was not rejected");

  const pastMatch = await request("POST", "/open-matches", {
    token: userLogin.token,
    body: {
      venueId: venue.id,
      courtId: court.id,
      courtName: court.name,
      sport: court.sport,
      date: dateOffset(-1),
      timeSlot: "20:00 - 21:00",
      totalCost: 180,
      totalSlots: 3,
    },
  });
  assert(pastMatch.status === 400, "Past match date was not rejected");

  for (const [label, splitEmails] of [
    ["invalid", ["not-an-email"]],
    ["own", ["alex@example.com"]],
    ["duplicate", [`dup-${suffix}@example.com`, `dup-${suffix}@example.com`]],
  ]) {
    const badSplit = await request("POST", "/bookings", {
      token: userLogin.token,
      body: {
        ...bookingBody,
        date: dateOffset(16),
        splitEmails,
      },
    });
    assert(
      badSplit.status === 400,
      `Split-pay ${label} email was not rejected: ${badSplit.status}`,
    );
  }

  const createdVenue = await request("POST", "/venues", {
    token: ownerLogin.token,
    body: {
      name: `Atlas Smoke Facility ${suffix}`,
      address: "48 Production Lane, Test City",
      shortLocation: "Test City",
      description: "Production smoke facility",
      sports: ["Badminton"],
      startingPrice: 45,
      amenities: ["WiFi", "Parking"],
      operatingHours: "06:00 AM - 11:00 PM",
    },
  });
  assert(createdVenue.status === 201, "Venue creation failed");
  assert(
    createdVenue.data.status === "Pending",
    "Owner venue should start pending",
  );

  const ownerApprovalAttempt = await request(
    "PATCH",
    `/venues/${createdVenue.data.id}/status`,
    { token: ownerLogin.token, body: { status: "Approved" } },
  );
  assert(
    ownerApprovalAttempt.status === 403,
    "Owner could approve their own venue",
  );

  const approved = await request(
    "PATCH",
    `/venues/${createdVenue.data.id}/status`,
    {
      token: adminLogin.token,
      body: { status: "Approved", comments: "Approved by smoke test" },
    },
  );
  assert(
    approved.status === 200 && approved.data.status === "Approved",
    "Venue approval failed",
  );

  const createdCourt = await request("POST", "/courts", {
    token: ownerLogin.token,
    body: {
      venueId: createdVenue.data.id,
      name: "Smoke Court A",
      sport: "Badminton",
      pricePerHour: 35,
      operatingHours: "06:00 - 23:00",
    },
  });
  assert(createdCourt.status === 201, "Court creation failed");

  const blocked = await request(
    "PATCH",
    `/courts/${createdCourt.data.id}/slots`,
    {
      token: ownerLogin.token,
      body: { timeSlot: "18:00 - 19:00" },
    },
  );
  assert(
    blocked.status === 200 && blocked.data.blockedSlots.length === 1,
    "Slot blocking failed",
  );

  const report = await request("POST", "/reports", {
    token: userLogin.token,
    body: {
      targetType: "Facility",
      targetName: createdVenue.data.name,
      reason: "Smoke-test report",
    },
  });
  assert(report.status === 201, "Report creation failed");

  const resolved = await request("PATCH", `/reports/${report.data.id}/status`, {
    token: adminLogin.token,
    body: { status: "Resolved" },
  });
  assert(resolved.status === 200, "Report resolution failed");

  const deletedVenue = await request(
    "DELETE",
    `/venues/${createdVenue.data.id}`,
    {
      token: ownerLogin.token,
    },
  );
  assert(deletedVenue.status === 200, "Venue cleanup failed");

  // ---- Hidden-bug regressions (fix/hidden-bugs) ----
  const reg = async (label, promise, expected) => {
    const result = await promise;
    assert(
      result.status === expected,
      `${label}: expected ${expected}, got ${result.status} ${JSON.stringify(result.data)}`,
    );
    return result;
  };
  const baseBooking = {
    venueId: venue.id,
    courtId: court.id,
    courtName: court.name,
    sport: court.sport,
    timeSlot: "18:00 - 19:00",
    totalPrice: 0,
  };
  // Fake court / bogus slots / sport mismatch / far future.
  await reg(
    "fake court",
    request("POST", "/bookings", {
      token: userLogin.token,
      body: {
        ...baseBooking,
        courtId: undefined,
        courtName: "Nope Court",
        date: dateOffset(40),
      },
    }),
    400,
  );
  for (const [label, timeSlot] of [
    ["bogus slot", "99:99 - 00:00"],
    ["end before start", "19:00 - 18:00"],
    ["zero-length slot", "18:00 - 18:00"],
    ["outside court hours", "03:00 - 04:00"],
  ]) {
    await reg(
      label,
      request("POST", "/bookings", {
        token: userLogin.token,
        body: { ...baseBooking, date: dateOffset(40), timeSlot },
      }),
      400,
    );
  }
  await reg(
    "sport mismatch",
    request("POST", "/bookings", {
      token: userLogin.token,
      body: {
        ...baseBooking,
        sport: court.sport === "Cricket" ? "Football" : "Cricket",
        date: dateOffset(40),
      },
    }),
    400,
  );
  await reg(
    "far-future booking",
    request("POST", "/bookings", {
      token: userLogin.token,
      body: { ...baseBooking, date: dateOffset(800) },
    }),
    400,
  );
  await reg(
    "pending venue booking",
    request("POST", "/bookings", {
      token: userLogin.token,
      body: { ...baseBooking, venueId: "v_pending_demo", date: dateOffset(40) },
    }),
    404,
  );
  // Overlap (not just exact slot) + parallel double-book race.
  const overlapBase = await reg(
    "overlap base booking",
    request("POST", "/bookings", {
      token: marcusLogin.token,
      body: { ...baseBooking, date: dateOffset(41) },
    }),
    201,
  );
  await reg(
    "overlapping booking",
    request("POST", "/bookings", {
      token: userLogin.token,
      body: {
        ...baseBooking,
        date: dateOffset(41),
        timeSlot: "18:30 - 19:30",
      },
    }),
    409,
  );
  const race = await Promise.all(
    Array.from({ length: 6 }, (_, index) =>
      request("POST", "/bookings", {
        token: index % 2 ? userLogin.token : marcusLogin.token,
        body: { ...baseBooking, date: dateOffset(42) },
      }),
    ),
  );
  assert(
    race.filter((result) => result.status === 201).length === 1,
    `Parallel double-book race produced ${race.map((r) => r.status)}`,
  );
  // Booking state machine + IDOR.
  await reg(
    "cancel another user's booking",
    request("PATCH", `/bookings/${overlapBase.data.id}/status`, {
      token: userLogin.token,
      body: { status: "Cancelled" },
    }),
    403,
  );
  await reg(
    "complete future booking",
    request("PATCH", `/bookings/${overlapBase.data.id}/status`, {
      token: ownerLogin.token,
      body: { status: "Completed" },
    }),
    400,
  );
  await reg(
    "cancel own booking",
    request("PATCH", `/bookings/${overlapBase.data.id}/status`, {
      token: marcusLogin.token,
      body: { status: "Cancelled" },
    }),
    200,
  );
  await reg(
    "re-confirm cancelled booking",
    request("PATCH", `/bookings/${overlapBase.data.id}/status`, {
      token: ownerLogin.token,
      body: { status: "Confirmed" },
    }),
    409,
  );
  // Split-pay: empty teammates, exact-cent shares, mark-paid guards.
  await reg(
    "split-pay with no teammates",
    request("POST", "/bookings", {
      token: userLogin.token,
      body: {
        ...baseBooking,
        date: dateOffset(43),
        splitPay: true,
        splitEmails: [],
      },
    }),
    400,
  );
  const splitBooking = await reg(
    "split booking exact cents",
    request("POST", "/bookings", {
      token: userLogin.token,
      body: {
        ...baseBooking,
        date: dateOffset(43),
        splitPay: true,
        splitEmails: Array.from(
          { length: 6 },
          (_, index) => `split-${suffix}-${index}@example.com`,
        ),
      },
    }),
    201,
  );
  const shareSum = splitBooking.data.splitPlayers.reduce(
    (sum, player) => sum + player.share,
    0,
  );
  assert(
    Math.abs(shareSum - splitBooking.data.totalPrice) < 0.001,
    `Split shares sum ${shareSum} != total ${splitBooking.data.totalPrice}`,
  );
  await reg(
    "split mark unknown email",
    request("PATCH", `/bookings/${splitBooking.data.id}/split-pay`, {
      token: userLogin.token,
      body: { email: "nobody@example.com" },
    }),
    404,
  );
  await reg(
    "split mark by non-host",
    request("PATCH", `/bookings/${splitBooking.data.id}/split-pay`, {
      token: marcusLogin.token,
      body: { email: `split-${suffix}-0@example.com` },
    }),
    403,
  );
  await reg(
    "split mark paid",
    request("PATCH", `/bookings/${splitBooking.data.id}/split-pay`, {
      token: userLogin.token,
      body: { email: `split-${suffix}-0@example.com` },
    }),
    200,
  );
  await reg(
    "split mark paid twice",
    request("PATCH", `/bookings/${splitBooking.data.id}/split-pay`, {
      token: userLogin.token,
      body: { email: `split-${suffix}-0@example.com` },
    }),
    409,
  );
  // Match guards: fake court, full, own match, overlapping match.
  await reg(
    "fake-court match",
    request("POST", "/open-matches", {
      token: userLogin.token,
      body: {
        venueId: venue.id,
        courtName: "Fake Court",
        sport: court.sport,
        date: dateOffset(44),
        timeSlot: "20:00 - 21:00",
        totalSlots: 4,
      },
    }),
    400,
  );
  const smallMatch = await reg(
    "small match",
    request("POST", "/open-matches", {
      token: userLogin.token,
      body: {
        venueId: venue.id,
        courtId: court.id,
        courtName: court.name,
        sport: court.sport,
        date: dateOffset(44),
        timeSlot: "20:00 - 21:00",
        totalSlots: 2,
      },
    }),
    201,
  );
  await reg(
    "join own match",
    request("POST", `/open-matches/${smallMatch.data.id}/join`, {
      token: userLogin.token,
      body: {},
    }),
    400,
  );
  await reg(
    "overlapping match",
    request("POST", "/open-matches", {
      token: marcusLogin.token,
      body: {
        venueId: venue.id,
        courtId: court.id,
        courtName: court.name,
        sport: court.sport,
        date: dateOffset(44),
        timeSlot: "20:30 - 21:30",
        totalSlots: 4,
      },
    }),
    409,
  );
  const joinRace = await Promise.all(
    [marcusLogin, ownerLogin, adminLogin].map((loginResult) =>
      request("POST", `/open-matches/${smallMatch.data.id}/join`, {
        token: loginResult.token,
        body: {},
      }),
    ),
  );
  assert(
    joinRace.filter((result) => result.status === 200).length === 1,
    `Parallel match join overfilled: ${joinRace.map((r) => r.status)}`,
  );
  // Court/venue CRUD guards.
  await reg(
    "zero-price court",
    request("POST", "/courts", {
      token: ownerLogin.token,
      body: {
        venueId: venue.id,
        name: `Zero Court ${suffix}`,
        sport: court.sport,
        pricePerHour: 0,
      },
    }),
    400,
  );
  await reg(
    "duplicate court name",
    request("POST", "/courts", {
      token: ownerLogin.token,
      body: {
        venueId: venue.id,
        name: court.name,
        sport: court.sport,
        pricePerHour: 10,
      },
    }),
    409,
  );
  await reg(
    "empty court rename",
    request("PUT", `/courts/${court.id}`, {
      token: ownerLogin.token,
      body: { name: "   " },
    }),
    400,
  );
  await reg(
    "delete court with future bookings",
    request("DELETE", `/courts/${court.id}`, { token: ownerLogin.token }),
    409,
  );
  await reg(
    "delete venue with future bookings",
    request("DELETE", `/venues/${venue.id}`, { token: ownerLogin.token }),
    409,
  );
  await reg(
    "venue partial update wiping sports",
    request("PUT", `/venues/${venue.id}`, {
      token: ownerLogin.token,
      body: { sports: ["NotASport"] },
    }),
    400,
  );
  const otherOwner = await reg(
    "register other owner",
    request("POST", "/auth/register", {
      body: {
        name: "Other Owner",
        email: `other-owner-${suffix}@example.com`,
        password: "password123",
        role: "Facility Owner",
      },
    }),
    201,
  );
  await reg(
    "owner editing another owner's venue",
    request("PUT", `/venues/${venue.id}`, {
      token: otherOwner.data.token,
      body: { description: "Hijacked" },
    }),
    403,
  );
  // Admin decision guards.
  await reg(
    "venue status without status",
    request("PATCH", `/venues/${venue.id}/status`, {
      token: adminLogin.token,
      body: {},
    }),
    400,
  );
  await reg(
    "reject approved venue with bookings",
    request("PATCH", `/venues/${venue.id}/status`, {
      token: adminLogin.token,
      body: { status: "Rejected" },
    }),
    409,
  );
  await reg(
    "reopen resolved report",
    request("PATCH", `/reports/${report.data.id}/status`, {
      token: adminLogin.token,
      body: { status: "Pending Review" },
    }),
    409,
  );
  const dupReport = {
    targetType: "Facility",
    targetName: `Dup Target ${suffix}`,
    reason: "Same complaint",
  };
  await reg(
    "report create for duplicate check",
    request("POST", "/reports", { token: userLogin.token, body: dupReport }),
    201,
  );
  await reg(
    "duplicate pending report",
    request("POST", "/reports", { token: userLogin.token, body: dupReport }),
    409,
  );
  // Auth guards: huge password, javascript avatar, forged token,
  // successful logins must not trip the rate limiter.
  await reg(
    "huge password register",
    request("POST", "/auth/register", {
      body: {
        name: "Huge",
        email: `huge-${suffix}@example.com`,
        password: "x".repeat(5000),
      },
    }),
    400,
  );
  await reg(
    "javascript avatar register",
    request("POST", "/auth/register", {
      body: {
        name: "Evil Avatar",
        email: `evil-avatar-${suffix}@example.com`,
        password: "password123",
        avatar: "javascript:alert(1)",
      },
    }),
    400,
  );
  const forgedPayload = Buffer.from(
    JSON.stringify({
      sub: "u_forged",
      email: "evil@example.com",
      name: "Evil",
      role: "Admin",
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  ).toString("base64url");
  const forgedSignature = crypto
    .createHmac("sha256", "quickcourt-demo-session-secret-change-me")
    .update(forgedPayload)
    .digest("base64url");
  await reg(
    "forged admin token with public fallback secret",
    request("GET", "/admin/stats", {
      token: `v1.${forgedPayload}.${forgedSignature}`,
    }),
    401,
  );
  if (!externalBaseUrl) {
    for (let attempt = 0; attempt < 21; attempt += 1) {
      const relogin = await request("POST", "/auth/login", {
        body: { email: "marcus@example.com", password: passwords.user },
      });
      assert(
        relogin.status === 200,
        `Successful login ${attempt + 1} was rate-limited: ${relogin.status}`,
      );
    }
    const corsResponse = await fetch(`${baseUrl}/venues`, {
      headers: { Origin: "https://evil.example.com" },
    });
    assert(corsResponse.status === 403, "Evil CORS origin was allowed");
    const malformed = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    const malformedBody = await malformed.json();
    assert(
      malformed.status === 400 &&
        !String(malformedBody.message).includes("position"),
      "Malformed JSON leaked parser internals",
    );
  }

  console.log(
    JSON.stringify(
      {
        health: health.status,
        venues: venues.data.length,
        courts: courts.data.length,
        demoMatches: demoMatches.length,
        demoSplitBooking: Boolean(demoSplit),
        pastDatesRejected:
          pastBooking.status === 400 && pastMatch.status === 400,
        booking: booking.status,
        doubleBookingRejected: doubleBooking.status,
        matchJoin: joined.status,
        venueApproval: approved.status,
        reportResolution: resolved.status,
        registrationRole: registered.data.user.role,
        cleanup: deletedVenue.status,
        isolatedDatabase: !externalBaseUrl,
        sessionSurvivedDbReset: resetSimulated,
      },
      null,
      2,
    ),
  );
}

run()
  .catch((error) => {
    console.error("Smoke test failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (serverProcess && serverProcess.exitCode === null) {
      serverProcess.kill("SIGTERM");
      await new Promise((resolve) => serverProcess.once("exit", resolve));
    }
    if (temporaryDirectory) {
      fs.rmSync(temporaryDirectory, { recursive: true, force: true });
    }
  });
