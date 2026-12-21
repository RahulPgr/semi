const fs = require("fs");
const path = require("path");
const { buildSeedData, defaultAvatars } = require("../data/seedData");
const { hashPassword, isPasswordHash } = require("../utils/security");

const BUNDLED_DATA_FILE = path.resolve(__dirname, "..", "data", "db.json");
// Vercel's filesystem is read-only except /tmp, so the JSON store lives
// there in serverless deployments. QUICKCOURT_DATA_FILE always wins.
const DATA_FILE = process.env.QUICKCOURT_DATA_FILE
  ? path.resolve(process.env.QUICKCOURT_DATA_FILE)
  : process.env.VERCEL
    ? path.join("/tmp", "quickcourt-db.json")
    : BUNDLED_DATA_FILE;

const clone = (value) => JSON.parse(JSON.stringify(value));

const collectionOrder = [
  "venues",
  "courts",
  "matches",
  "bookings",
  "reports",
  "users",
];

let memoryStore = null;

const saveFileAtomic = (data) => {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const temporaryFile = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(temporaryFile, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  fs.renameSync(temporaryFile, DATA_FILE);
};

const migrateUserSecrets = (users) => {
  let changed = false;
  for (const user of users) {
    if (user.password && !user.passwordHash) {
      user.passwordHash = isPasswordHash(user.password)
        ? user.password
        : hashPassword(user.password);
      changed = true;
    }
    if (Object.prototype.hasOwnProperty.call(user, "password")) {
      delete user.password;
      changed = true;
    }
    // Raw legacy session tokens are deliberately invalidated. New sessions
    // store only a SHA-256 hash of a cryptographically random token.
    if (Object.prototype.hasOwnProperty.call(user, "token")) {
      delete user.token;
      changed = true;
    }
  }
  return changed;
};

const ensureFileExists = () => {
  // First serverless run: seed /tmp from the bundled demo database.
  if (
    process.env.VERCEL &&
    !process.env.QUICKCOURT_DATA_FILE &&
    DATA_FILE !== BUNDLED_DATA_FILE &&
    !fs.existsSync(DATA_FILE) &&
    fs.existsSync(BUNDLED_DATA_FILE)
  ) {
    try {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      fs.copyFileSync(BUNDLED_DATA_FILE, DATA_FILE);
    } catch {
      // Fall through: seedData below re-initializes an empty store.
    }
  }
  let fileData = null;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8").trim();
      fileData = raw ? JSON.parse(raw) : null;
    }
  } catch {
    console.warn(
      "Corrupted or empty database file detected. Re-initializing QuickCourt data.",
    );
    fileData = null;
  }

  if (!fileData || typeof fileData !== "object" || Array.isArray(fileData)) {
    fileData = {};
  }

  for (const key of collectionOrder) {
    if (!Array.isArray(fileData[key])) fileData[key] = [];
  }

  if (Array.isArray(fileData.openMatches) && fileData.matches.length === 0) {
    fileData.matches = clone(fileData.openMatches);
  }
  delete fileData.openMatches;
  delete fileData.globalStats;
  delete fileData.ownerAnalytics;

  if (!fileData._seeded) {
    const freshSeed = buildSeedData();
    for (const key of collectionOrder) {
      if (fileData[key].length === 0 && freshSeed[key]?.length > 0) {
        fileData[key] = clone(freshSeed[key]);
      }
    }
    fileData._seeded = true;
  }

  migrateUserSecrets(fileData.users);
  try {
    saveFileAtomic(fileData);
  } catch (error) {
    console.warn("QuickCourt data file write failed:", error.message);
  }
  return fileData;
};

const readStore = () => {
  if (!memoryStore) memoryStore = ensureFileExists();
  return memoryStore;
};

const writeStore = (nextStore) => {
  memoryStore = nextStore;
  try {
    saveFileAtomic(nextStore);
  } catch (error) {
    // Serverless /tmp can vanish or fill mid-flight. The in-memory store
    // stays authoritative for this instance; a failed file write must
    // never crash the request (dropped connections on live).
    console.warn("QuickCourt data file write failed:", error.message);
  }
};

const matchQuery = (query, record) => {
  if (!query || Object.keys(query).length === 0) return true;
  return Object.entries(query).every(([key, expectedValue]) => {
    if (Array.isArray(expectedValue)) {
      return expectedValue.some((value) => record[key] === value);
    }
    return record[key] === expectedValue;
  });
};

const normalizeSort = (sortOptions = {}) => {
  const entries = Object.entries(sortOptions || {});
  if (entries.length === 0) return (items) => items;
  const [field, direction] = entries[0];
  const multiplier = direction === -1 ? -1 : 1;
  return (items) =>
    [...items].sort((a, b) => {
      const left = a[field] ?? "";
      const right = b[field] ?? "";
      if (typeof left === "string" || typeof right === "string") {
        return String(left).localeCompare(String(right)) * multiplier;
      }
      return (Number(left) - Number(right)) * multiplier;
    });
};

const createCollection = (name) => {
  const getCollection = () => readStore()[name] || [];

  const wrapDocument = (doc) => {
    if (!doc || typeof doc !== "object") return doc;
    const plain = clone(doc);
    return {
      ...plain,
      toObject: () => clone(plain),
      save: async function save() {
        const store = readStore();
        const list = store[name] || [];
        const index = list.findIndex((entry) => entry.id === plain.id);
        if (index < 0) {
          const error = new Error(`${name} record not found`);
          error.statusCode = 404;
          throw error;
        }
        const { toObject: _toObject, save: _save, ...fields } = this;
        const next = { ...clone(fields), id: plain.id };
        list[index] = next;
        store[name] = list;
        writeStore(store);
        return wrapDocument(next);
      },
    };
  };

  const findByQuery = (query = {}) =>
    getCollection()
      .filter((item) => matchQuery(query, item))
      .map((item) => wrapDocument(item));

  return {
    countDocuments: async (query = {}) => findByQuery(query).length,

    find: (query = {}) => {
      const items = findByQuery(query);
      return {
        sort: (sortOptions = {}) => normalizeSort(sortOptions)(items),
        then: (resolve, reject) => Promise.resolve(items).then(resolve, reject),
        catch: (reject) => Promise.resolve(items).catch(reject),
        finally: (callback) => Promise.resolve(items).finally(callback),
      };
    },

    findOne: async (query = {}) => findByQuery(query)[0] || null,

    findOneAndUpdate: async (query, update = {}, options = {}) => {
      const store = readStore();
      const list = store[name] || [];
      const index = list.findIndex((entry) => matchQuery(query, entry));
      const changes = clone(update?.$set ? update.$set : update || {});
      delete changes.id;

      if (index >= 0) {
        const nextValue = { ...list[index], ...changes, id: list[index].id };
        list[index] = nextValue;
        store[name] = list;
        writeStore(store);
        return wrapDocument(nextValue);
      }

      if (options.upsert) {
        const inserted = { ...clone(query || {}), ...changes };
        if (!inserted.id) inserted.id = `${name}_${Date.now()}`;
        list.push(inserted);
        store[name] = list;
        writeStore(store);
        return wrapDocument(inserted);
      }

      return null;
    },

    create: async (document) => {
      const store = readStore();
      const list = store[name] || [];
      const nextDoc = clone(document);
      if (nextDoc.id && list.some((entry) => entry.id === nextDoc.id)) {
        const error = new Error(`${name} record already exists`);
        error.statusCode = 409;
        throw error;
      }
      list.push(nextDoc);
      store[name] = list;
      writeStore(store);
      return wrapDocument(nextDoc);
    },

    insertMany: async (documents = []) => {
      const store = readStore();
      const list = store[name] || [];
      const inserted = [];
      for (const item of documents) {
        const nextDoc = clone(item);
        if (nextDoc.id && list.some((entry) => entry.id === nextDoc.id))
          continue;
        list.push(nextDoc);
        inserted.push(nextDoc);
      }
      store[name] = list;
      writeStore(store);
      return inserted.map((doc) => wrapDocument(doc));
    },

    deleteOne: async (query = {}) => {
      const store = readStore();
      const list = store[name] || [];
      const index = list.findIndex((entry) => matchQuery(query, entry));
      if (index < 0) return { acknowledged: true, deletedCount: 0 };
      list.splice(index, 1);
      store[name] = list;
      writeStore(store);
      return { acknowledged: true, deletedCount: 1 };
    },

    deleteMany: async (query = {}) => {
      const store = readStore();
      const list = store[name] || [];
      const remaining = list.filter((entry) => !matchQuery(query, entry));
      const deletedCount = list.length - remaining.length;
      store[name] = remaining;
      writeStore(store);
      return { acknowledged: true, deletedCount };
    },
  };
};

const Venue = createCollection("venues");
const Court = createCollection("courts");
const OpenMatch = createCollection("matches");
const Booking = createCollection("bookings");
const User = createCollection("users");
const Report = createCollection("reports");

module.exports = {
  Booking,
  Court,
  DATA_FILE,
  OpenMatch,
  Report,
  User,
  Venue,
  defaultAvatars,
  readStore,
};
