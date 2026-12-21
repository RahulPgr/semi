const crypto = require("crypto");

const PASSWORD_PREFIX = "scrypt";
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("base64url");
  const derived = crypto
    .scryptSync(String(password), salt, 64, SCRYPT_OPTIONS)
    .toString("base64url");
  return [
    PASSWORD_PREFIX,
    SCRYPT_OPTIONS.N,
    SCRYPT_OPTIONS.r,
    SCRYPT_OPTIONS.p,
    salt,
    derived,
  ].join("$");
}

function isPasswordHash(value) {
  return typeof value === "string" && value.startsWith(`${PASSWORD_PREFIX}$`);
}

function verifyPassword(password, storedValue) {
  if (!storedValue || typeof storedValue !== "string") return false;

  // Legacy records are migrated on startup/login. This branch only keeps a
  // hand-edited old database from locking its owner out before migration.
  if (!isPasswordHash(storedValue)) {
    const supplied = Buffer.from(String(password));
    const expected = Buffer.from(storedValue);
    return (
      supplied.length === expected.length &&
      crypto.timingSafeEqual(supplied, expected)
    );
  }

  try {
    const [, n, r, p, salt, expectedValue] = storedValue.split("$");
    const expected = Buffer.from(expectedValue, "base64url");
    const supplied = crypto.scryptSync(
      String(password),
      salt,
      expected.length,
      {
        N: Number(n),
        r: Number(r),
        p: Number(p),
        maxmem: SCRYPT_OPTIONS.maxmem,
      },
    );
    return (
      supplied.length === expected.length &&
      crypto.timingSafeEqual(supplied, expected)
    );
  } catch {
    return false;
  }
}

// Stateless session tokens: HMAC-signed claims, so a login survives
// serverless instance recycling and the ephemeral /tmp JSON database
// resetting (the old design stored a token hash in that database, so
// /api/auth/me 401'd whenever a request landed on a fresh instance).
// Set SESSION_SECRET in production so tokens verify across instances.
// The known fallback is local-dev only: in a deployed environment
// (Vercel / NODE_ENV=production) without SESSION_SECRET we use a random
// per-instance secret instead, so nobody can forge an Admin token with
// the public fallback string. Trade-off: without SESSION_SECRET set,
// tokens may not verify on a different instance and users sign in again.
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (process.env.VERCEL || process.env.NODE_ENV === "production"
    ? crypto.randomBytes(32).toString("base64url")
    : "quickcourt-demo-session-secret-change-me");
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

const signPayload = (payloadPart) =>
  crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payloadPart)
    .digest("base64url");

function createSessionToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const payloadPart = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  return `v1.${payloadPart}.${signPayload(payloadPart)}`;
}

function verifySessionToken(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return null;
  const [, payloadPart, signature] = parts;
  const expected = Buffer.from(signPayload(payloadPart));
  const supplied = Buffer.from(signature);
  if (
    supplied.length !== expected.length ||
    !crypto.timingSafeEqual(supplied, expected)
  ) {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(payloadPart, "base64url").toString("utf8"),
    );
    const now = Math.floor(Date.now() / 1000);
    if (
      typeof payload.sub !== "string" ||
      !payload.sub ||
      typeof payload.email !== "string" ||
      !payload.email.includes("@") ||
      !["User", "Facility Owner", "Admin"].includes(payload.role) ||
      !Number.isFinite(payload.iat) ||
      !Number.isFinite(payload.exp) ||
      payload.iat > now + 60 ||
      payload.exp <= now ||
      payload.exp - payload.iat > SESSION_TTL_SECONDS + 60
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// Legacy lookup for tokens issued before stateless sessions.
function hashSessionToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function sanitizeUser(user) {
  if (!user) return null;
  const plain =
    typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete plain.password;
  delete plain.passwordHash;
  delete plain.token;
  delete plain.tokenHash;
  return plain;
}

module.exports = {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  isPasswordHash,
  sanitizeUser,
  verifyPassword,
  verifySessionToken,
};
