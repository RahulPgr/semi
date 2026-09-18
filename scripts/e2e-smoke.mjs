import http from "node:http";

const baseUrl = (
  process.env.API_BASE_URL || "http://localhost:3001/api"
).replace(/\/+$/, "");

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const url = new URL(
      `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`,
    );
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers: {
          "Content-Type": "application/json",
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          let data = raw ? JSON.parse(raw) : null;
          resolve({ status: res.statusCode, data });
        });
      },
    );

    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  const health = await request("GET", "/health");
  if (health.status !== 200) {
    throw new Error(`Health failed: ${health.status}`);
  }

  const userLogin = await request("POST", "/auth/login", {
    email: "alex@example.com",
    password: "password123",
  });

  if (userLogin.status !== 200) {
    throw new Error(
      `User login failed: ${userLogin.status} ${JSON.stringify(userLogin.data)}`,
    );
  }

  const ownerLogin = await request("POST", "/auth/login", {
    email: "owner@apex-sports.com",
    password: "password123",
  });

  if (ownerLogin.status !== 200) {
    throw new Error(
      `Owner login failed: ${ownerLogin.status} ${JSON.stringify(ownerLogin.data)}`,
    );
  }

  const adminLogin = await request("POST", "/auth/login", {
    email: "admin@quickcourt.com",
    password: "password123",
  });

  if (adminLogin.status !== 200) {
    throw new Error(
      `Admin login failed: ${adminLogin.status} ${JSON.stringify(adminLogin.data)}`,
    );
  }

  const user = userLogin.data.user;
  const venues = await request("GET", "/venues");
  const matches = await request("GET", "/open-matches");
  const stats = await request("GET", "/admin/stats");

  const booking = await request("POST", "/bookings", {
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    venueId: venues.data[0].id,
    venueName: venues.data[0].name,
    courtName: "Court Test",
    sport: venues.data[0].sports[0],
    date: "2026-09-30",
    timeSlot: "18:00 - 19:00",
    totalPrice: 120,
    splitPay: false,
  });

  const match = await request("POST", "/open-matches", {
    hostId: user.id,
    hostName: user.name,
    hostAvatar: user.avatar,
    venueId: venues.data[0].id,
    venueName: venues.data[0].name,
    courtName: "Court Test",
    sport: venues.data[0].sports[0],
    date: "2026-09-29",
    timeSlot: "20:00 - 21:00",
    totalCost: 180,
    totalSlots: 3,
    skillLevel: "Open to All",
    description: "API smoke test match",
  });

  const joined = await request("POST", `/open-matches/${match.data.id}/join`, {
    userId: "u3",
    userName: "Marcus Vance",
  });

  const adminVenue = await request("POST", "/venues", {
    name: "Atlas Smoke Facility",
    address: "48 Production Lane, Test City",
    shortLocation: "Test City",
    description: "Production smoke facility",
    sports: ["Badminton"],
    startingPrice: 45,
    image:
      "https://images.unsplash.com/photo-1521537634581-0dced2efa2a3?auto=format&fit=crop&w=800&q=80",
    amenities: ["WiFi", "Parking"],
    operatingHours: "06:00 AM - 11:00 PM",
    ownerId: ownerLogin.data.user.id,
    status: "Pending",
  });

  const approved = await request(
    "PATCH",
    `/venues/${adminVenue.data.id}/status`,
    {
      status: "Approved",
      comments: "Approved by smoke test",
    },
  );

  console.log(
    JSON.stringify(
      {
        health,
        userLogin: userLogin.status,
        ownerLogin: ownerLogin.status,
        adminLogin: adminLogin.status,
        venueCount: venues.data.length,
        matchCount: matches.data.length,
        stats: stats.data,
        booking: booking.status,
        matchStatus: match.status,
        joinedStatus: joined.status,
        approvalStatus: approved.status,
      },
      null,
      2,
    ),
  );
}

run().catch((error) => {
  console.error("Smoke test failed:", error.message);
  process.exit(1);
});
