import { spawn } from "node:child_process";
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
  const ownerLogin = await login("owner@apex-sports.com", passwords.owner);
  const adminLogin = await login("admin@quickcourt.com", passwords.admin);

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
  const bookingBody = {
    venueId: venue.id,
    courtName: `Smoke Court ${suffix}`,
    sport: venue.sports[0],
    date: "2026-09-30",
    timeSlot: "18:00 - 19:00",
    totalPrice: 120,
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
      courtName: `Smoke Match Court ${suffix}`,
      sport: venue.sports[0],
      date: "2026-09-29",
      timeSlot: "20:00 - 21:00",
      totalCost: 180,
      totalSlots: 3,
      skillLevel: "Open to All",
      description: "API smoke test match",
    },
  });
  assert(
    match.status === 201,
    `Match creation failed: ${JSON.stringify(match.data)}`,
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

  const deletedVenue = await request(
    "DELETE",
    `/venues/${createdVenue.data.id}`,
    {
      token: ownerLogin.token,
    },
  );
  assert(deletedVenue.status === 200, "Venue cleanup failed");

  console.log(
    JSON.stringify(
      {
        health: health.status,
        venues: venues.data.length,
        courts: courts.data.length,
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
