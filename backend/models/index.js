const fs = require("fs");
const path = require("path");
const { defaultAvatars, seedData } = require("../data/seedData");

const DATA_FILE = path.resolve(__dirname, "..", "data", "db.json");

const clone = (value) => JSON.parse(JSON.stringify(value));

const collectionOrder = [
  "venues",
  "courts",
  "matches",
  "bookings",
  "reports",
  "users",
];

const ensureFileExists = () => {
  let fileData = null;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8").trim();
      fileData = raw ? JSON.parse(raw) : null;
    }
  } catch (err) {
    console.warn("Corrupted or empty db.json detected. Re-initializing database data.");
    fileData = null;
  }

  if (!fileData || typeof fileData !== "object") {
    fileData = {};
    for (const key of collectionOrder) {
      fileData[key] = [];
    }
  }

  for (const key of collectionOrder) {
    if (!Array.isArray(fileData[key])) {
      fileData[key] = [];
    }
  }

  if (Array.isArray(fileData.openMatches) && fileData.matches.length === 0) {
    fileData.matches = clone(fileData.openMatches);
  }
  if (Array.isArray(fileData.globalStats) && !fileData.globalStats.length) {
    delete fileData.globalStats;
  }
  if (
    Array.isArray(fileData.ownerAnalytics) &&
    !fileData.ownerAnalytics.length
  ) {
    delete fileData.ownerAnalytics;
  }

  delete fileData.openMatches;
  delete fileData.globalStats;
  delete fileData.ownerAnalytics;

  if (!fileData._seeded) {
    if (fileData.venues.length === 0 && seedData.venues.length > 0) {
      fileData.venues = clone(seedData.venues);
    }
    if (fileData.courts.length === 0 && seedData.courts.length > 0) {
      fileData.courts = clone(seedData.courts);
    }
    if (fileData.matches.length === 0 && seedData.matches.length > 0) {
      fileData.matches = clone(seedData.matches);
    }
    if (fileData.bookings.length === 0 && seedData.bookings.length > 0) {
      fileData.bookings = clone(seedData.bookings);
    }
    if (fileData.reports.length === 0 && seedData.reports.length > 0) {
      fileData.reports = clone(seedData.reports);
    }
    if (fileData.users.length === 0 && seedData.users.length > 0) {
      fileData.users = clone(seedData.users);
    }
    fileData._seeded = true;
  }

  saveFileAtomic(fileData);
  return fileData;
};

let memoryStore = null;

const saveFileAtomic = (data) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to db.json:", err.message);
  }
};

const readStore = () => {
  if (memoryStore) return memoryStore;
  memoryStore = ensureFileExists();
  return memoryStore;
};

const writeStore = (nextStore) => {
  memoryStore = nextStore;
  saveFileAtomic(nextStore);
};

const matchQuery = (query, record) => {
  if (!query || Object.keys(query).length === 0) return true;

  return Object.entries(query).every(([key, expectedValue]) => {
    if (expectedValue === undefined || expectedValue === null) {
      return record[key] === expectedValue;
    }

    if (Array.isArray(expectedValue)) {
      return expectedValue.some((value) => record[key] === value);
    }

    return record[key] === expectedValue;
  });
};

const wrapDocument = (doc) => {
  if (!doc || typeof doc !== "object") return doc;
  return {
    ...clone(doc),
    toObject: () => clone(doc),
  };
};

const normalizeSort = (sortOptions = {}) => {
  const entries = Object.entries(sortOptions || {});
  if (entries.length === 0) {
    return (items) => items;
  }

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

  const findByQuery = (query = {}) =>
    getCollection()
      .filter((item) => matchQuery(query, item))
      .map((item) => wrapDocument(item));

  return {
    countDocuments: async (query = {}) => {
      return findByQuery(query).length;
    },
    find: (query = {}) => {
      const items = findByQuery(query);
      return {
        sort: (sortOptions = {}) => normalizeSort(sortOptions)(items),
      };
    },
    findOne: async (query = {}) => {
      const item = findByQuery(query)[0] || null;
      return item ? wrapDocument(item) : null;
    },
    findOneAndUpdate: async (query, update = {}, options = {}) => {
      const store = readStore();
      const list = store[name] || [];
      const index = list.findIndex((entry) => matchQuery(query, entry));

      if (index >= 0) {
        const current = list[index];
        const nextValue = { ...current };

        if (update && update.$set) {
          Object.assign(nextValue, update.$set);
        } else {
          Object.assign(nextValue, update);
        }

        list[index] = nextValue;
        store[name] = list;
        writeStore(store);
        return wrapDocument(nextValue);
      }

      if (options.upsert) {
        const inserted = {
          ...(query || {}),
          ...(update && update.$set ? update.$set : update),
        };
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
      list.push(nextDoc);
      store[name] = list;
      writeStore(store);
      return wrapDocument(nextDoc);
    },
    insertMany: async (documents = []) => {
      const store = readStore();
      const list = store[name] || [];
      for (const item of documents) {
        list.push(clone(item));
      }
      store[name] = list;
      writeStore(store);
      return clone(documents).map((doc) => wrapDocument(doc));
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
  Venue,
  Court,
  OpenMatch,
  Booking,
  User,
  Report,
  defaultAvatars,
};
