import { Database } from 'bun:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'civic.db');
const db = new Database(dbPath);

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    firebaseUid TEXT UNIQUE,
    email TEXT UNIQUE NOT NULL,
    password TEXT,
    fullName TEXT,
    role TEXT DEFAULT 'citizen',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS issues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    category TEXT,
    location TEXT,
    address TEXT,
    latitude REAL,
    longitude REAL,
    imageUrl TEXT,
    reporterId INTEGER NOT NULL,
    reporterName TEXT,
    reporterEmail TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reporterId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    issueId INTEGER NOT NULL,
    userId INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (issueId) REFERENCES issues(id),
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS upvotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    issueId INTEGER NOT NULL,
    userId INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(issueId, userId),
    FOREIGN KEY (issueId) REFERENCES issues(id),
    FOREIGN KEY (userId) REFERENCES users(id)
  );
`);

// Add firebaseUid column to existing users table if it doesn't exist
try {
  db.exec(`ALTER TABLE users ADD COLUMN firebaseUid TEXT UNIQUE`);
  console.log('Added firebaseUid column to users table');
} catch (err) {
  // Column probably already exists, that's fine
}

// Add reporterName and reporterEmail columns to issues table
try {
  db.exec(`ALTER TABLE issues ADD COLUMN reporterName TEXT`);
  console.log('Added reporterName column to issues table');
} catch (err) { }

try {
  db.exec(`ALTER TABLE issues ADD COLUMN reporterEmail TEXT`);
  console.log('Added reporterEmail column to issues table');
} catch (err) { }

// Add departments table
db.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Add assignedDepartmentId to issues
try {
  db.exec(`ALTER TABLE issues ADD COLUMN assignedDepartmentId TEXT`);
  console.log('Added assignedDepartmentId column to issues table');
} catch (err) { }

// Add isActive to users
try {
  db.exec(`ALTER TABLE users ADD COLUMN isActive BOOLEAN DEFAULT 1`);
  console.log('Added isActive column to users table');
} catch (err) { }

// Add verification columns to issues
try {
  db.exec(`ALTER TABLE issues ADD COLUMN verificationStatus TEXT DEFAULT 'pending'`);
  console.log('Added verificationStatus column to issues table');
} catch (err) { }

try {
  db.exec(`ALTER TABLE issues ADD COLUMN verified BOOLEAN DEFAULT 0`);
  console.log('Added verified column to issues table');
} catch (err) { }

try {
  db.exec(`ALTER TABLE issues ADD COLUMN adminNotes TEXT`);
  console.log('Added adminNotes column to issues table');
} catch (err) { }

try {
  db.exec(`ALTER TABLE issues ADD COLUMN resolutionDetails TEXT`);
  console.log('Added resolutionDetails column to issues table');
} catch (err) { }

// Seed admin user if none exists
const checkAdmin = db.prepare("SELECT * FROM users WHERE role = 'admin'").get();
if (!checkAdmin) {
  console.log('No admin user found. Creating demo admin account...');
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  const stmt = db.prepare('INSERT INTO users (email, password, fullName, role) VALUES (?, ?, ?, ?)');
  stmt.run('admin@civic.local', hashedPassword, 'Admin User', 'admin');
  console.log('✅ Demo admin user created');
}

// Seed anonymous user
const checkAnon = db.prepare("SELECT * FROM users WHERE email = 'anonymous@civic.local'").get();
if (!checkAnon) {
  console.log('Creating anonymous user placeholder...');
  const stmt = db.prepare('INSERT INTO users (email, password, fullName, role) VALUES (?, ?, ?, ?)');
  stmt.run('anonymous@civic.local', 'nopassword', 'Anonymous Reporter', 'citizen');
  console.log('✅ Anonymous user placeholder created');
}

export default db;
