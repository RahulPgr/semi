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

function createSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}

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
};
