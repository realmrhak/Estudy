const dns = require('node:dns');
const mongoose = require('mongoose');
const env = require('./env');

// Some hosting environments (Render) block the default DNS resolver for SRV
// (Atlas) records. Force Google DNS so the lookup succeeds.
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch {
  /* ignore — not all runtimes allow setting servers */
}

// Map collection names to Mongoose model names. Models must be required
// somewhere during bootstrap (see the require() calls at the bottom of this file).
const MODEL_MAP = {
  users: 'User',
  categories: 'Category',
  questions: 'Question',
  quizattempts: 'QuizAttempt',
  multiplayerrooms: 'MultiplayerRoom',
  auditlogs: 'AuditLog',
};

// --- In-memory fallback store -------------------------------------------
// Used when MongoDB is unreachable (e.g. local dev without Mongo). All data
// is lost on restart. Controllers don't need to know which backend is active.
const memoryCollections = new Map();

function getMemoryCollection(name) {
  if (!memoryCollections.has(name)) {
    memoryCollections.set(name, {
      items: [],
      _idCounter: 1,
      _generateId() {
        return String(this._idCounter++);
      },
      all() {
        return [...this.items];
      },
      find(query = {}) {
        return this.items.filter((item) => matchQuery(item, query));
      },
      findOne(query = {}) {
        return this.items.find((item) => matchQuery(item, query)) || null;
      },
      findById(id) {
        return this.items.find((item) => String(item._id) === String(id)) || null;
      },
      count(query = {}) {
        return this.find(query).length;
      },
      insert(data) {
        const item = {
          _id: this._generateId(),
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        this.items.push(item);
        return item;
      },
      updateById(id, updates) {
        const idx = this.items.findIndex((item) => String(item._id) === String(id));
        if (idx === -1) return null;
        this.items[idx] = { ...this.items[idx], ...updates, updatedAt: new Date().toISOString() };
        return this.items[idx];
      },
      deleteById(id) {
        const idx = this.items.findIndex((item) => String(item._id) === String(id));
        if (idx === -1) return false;
        this.items.splice(idx, 1);
        return true;
      },
    });
  }
  return memoryCollections.get(name);
}

// Simple in-memory query matcher: supports exact-match values AND MongoDB
// ObjectId-style equality (compares via String()).
function matchQuery(item, query) {
  for (const [key, value] of Object.entries(query)) {
    const itemVal = item[key];
    if (itemVal && typeof itemVal === 'object' && typeof itemVal.toString === 'function') {
      if (String(itemVal) !== String(value)) return false;
    } else if (String(itemVal) !== String(value)) {
      return false;
    }
  }
  return true;
}

// --- Mongoose connection state -------------------------------------------
let mongooseReady = false;

function stringifyIds(doc) {
  if (!doc) return doc;
  if (Array.isArray(doc)) return doc.map(stringifyIds);
  if (typeof doc !== 'object') return doc;
  if (doc instanceof Date) return doc;
  if (Buffer.isBuffer(doc)) return doc;
  const out = { ...doc };
  for (const key of Object.keys(out)) {
    if (out[key] && typeof out[key] === 'object' && typeof out[key].toString === 'function' && out[key]._bsontype === 'ObjectId') {
      out[key] = out[key].toString();
    } else if (Array.isArray(out[key])) {
      out[key] = out[key].map((v) =>
        v && typeof v === 'object' && v._bsontype === 'ObjectId'
          ? v.toString()
          : v && typeof v === 'object'
          ? stringifyIds(v)
          : v
      );
    } else if (out[key] && typeof out[key] === 'object' && !Buffer.isBuffer(out[key]) && !(out[key] instanceof Date)) {
      out[key] = stringifyIds(out[key]);
    }
  }
  return out;
}

const mongooseWrappers = {};

function getMongooseWrapper(lowerName, modelName) {
  if (mongooseWrappers[lowerName]) return mongooseWrappers[lowerName];
  const model = mongoose.model(modelName);
  mongooseWrappers[lowerName] = {
    async all() {
      const docs = await model.find().lean();
      return stringifyIds(docs);
    },
    async find(query = {}) {
      const docs = await model.find(query).lean();
      return stringifyIds(docs);
    },
    async findOne(query = {}) {
      const doc = await model.findOne(query).lean();
      return stringifyIds(doc);
    },
    async findById(id) {
      const doc = await model.findById(id).lean();
      return stringifyIds(doc);
    },
    async count(query = {}) {
      return await model.countDocuments(query);
    },
    async insert(data) {
      const doc = new model(data);
      await doc.save();
      return stringifyIds(doc.toObject({ getters: true }));
    },
    async updateById(id, updates) {
      const doc = await model.findByIdAndUpdate(id, updates, { new: true }).lean();
      return stringifyIds(doc);
    },
    async deleteById(id) {
      const result = await model.findByIdAndDelete(id);
      return !!result;
    },
  };
  return mongooseWrappers[lowerName];
}

function collection(name) {
  const lowerName = String(name).toLowerCase();
  const modelName = MODEL_MAP[lowerName];

  // Prefer Mongoose when connected; otherwise use the in-memory fallback.
  if (mongooseReady && modelName) {
    try {
      return getMongooseWrapper(lowerName, modelName);
    } catch {
      // Model not registered yet — fall through to memory.
    }
  }
  return getMemoryCollection(lowerName);
}

async function connect() {
  // Don't attempt to connect if no URI is configured.
  if (!env.MONGODB_URI) {
    console.warn('[db] No MONGODB_URI set — using in-memory store.');
    return null;
  }

  try {
    await Promise.race([
      mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('MongoDB connection timeout (5s)')), 5500)
      ),
    ]);
    mongooseReady = true;
    console.log('[db] Connected to MongoDB');
    return mongoose.connection;
  } catch (err) {
    console.warn('[db] MongoDB unavailable — using in-memory store. Reason:', err.message);
    mongooseReady = false;
    return null;
  }
}

// --- Register Mongoose models so they're available if Mongo connects ---
require('../modules/auth/user.model');
require('../modules/category/category.model');
require('../modules/quiz/question.model');
require('../modules/quiz/quizAttempt.model');
require('../modules/multiplayer/multiplayerRoom.model');
require('../modules/admin/auditLog.model');

module.exports = {
  connect,
  collection,
  isMongooseReady: () => mongooseReady,
};
