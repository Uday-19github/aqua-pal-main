import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const db = new Database('aquapal.db');

export function initDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      farmName TEXT,
      location TEXT,
      phone TEXT,
      speciesType TEXT,
      pondArea REAL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Add columns if they don't exist (for existing databases)
  try {
    db.exec(`ALTER TABLE users ADD COLUMN speciesType TEXT`);
  } catch (e) {
    // Column already exists
  }
  try {
    db.exec(`ALTER TABLE users ADD COLUMN pondArea REAL`);
  } catch (e) {
    // Column already exists
  }

  // Sensor readings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sensor_readings (
      id TEXT PRIMARY KEY,
      userId TEXT,
      temperature REAL NOT NULL,
      ph REAL NOT NULL,
      dissolvedOxygen REAL NOT NULL,
      turbidity REAL NOT NULL,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Alerts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      userId TEXT,
      type TEXT NOT NULL,
      severity TEXT NOT NULL,
      message TEXT NOT NULL,
      parameter TEXT,
      value REAL,
      isRead INTEGER DEFAULT 0,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Fish detections table
  db.exec(`
    CREATE TABLE IF NOT EXISTS fish_detections (
      id TEXT PRIMARY KEY,
      userId TEXT,
      status TEXT NOT NULL,
      label TEXT NOT NULL,
      confidence REAL NOT NULL,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Settings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      userId TEXT UNIQUE,
      waterQualityAlerts INTEGER DEFAULT 1,
      fishBehaviorAlerts INTEGER DEFAULT 1,
      emailNotifications INTEGER DEFAULT 0,
      smsNotifications INTEGER DEFAULT 0,
      maxTemperature REAL DEFAULT 32,
      minPh REAL DEFAULT 6.0,
      maxPh REAL DEFAULT 8.0,
      minDo REAL DEFAULT 5.0,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Subsidy schemes table (will be seeded)
  db.exec(`
    CREATE TABLE IF NOT EXISTS subsidy_schemes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      eligibility TEXT,
      amount TEXT,
      deadline TEXT,
      category TEXT
    )
  `);

  // Create default demo user if not exists
  const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get('farmer@aqua.com');
  if (!existingUser) {
    const hashedPassword = bcrypt.hashSync('password123', 10);
    const userId = uuidv4();
    db.prepare(`
      INSERT INTO users (id, email, password, farmName, location, phone)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, 'farmer@aqua.com', hashedPassword, 'Green Valley Aqua Farm', 'Kerala, India', '+91 98765 43210');

    // Create default settings for user
    db.prepare(`
      INSERT INTO settings (id, userId)
      VALUES (?, ?)
    `).run(uuidv4(), userId);

    console.log('Demo user created: farmer@aqua.com / password123');
  }

  // Seed subsidy schemes if empty
  const subsidyCount = db.prepare('SELECT COUNT(*) as count FROM subsidy_schemes').get() as { count: number };
  if (subsidyCount.count === 0) {
    const schemes = [
      {
        id: '1',
        name: 'Pradhan Mantri Matsya Sampada Yojana (PMMSY)',
        description: 'Central government flagship scheme for sustainable fisheries development with focus on infrastructure, technology, and post-harvest management.',
        eligibility: 'Fish farmers, fisheries cooperatives, SHGs, entrepreneurs',
        amount: 'Up to ₹3,00,000 per unit',
        deadline: 'March 2026',
        category: 'Central Government'
      },
      {
        id: '2',
        name: 'Blue Revolution Scheme',
        description: 'Integrated development program for inland fisheries, aquaculture, and mariculture with subsidized inputs and training.',
        eligibility: 'All fish farmers with valid ID and land/water body',
        amount: '40-60% subsidy on project cost',
        deadline: 'Ongoing',
        category: 'Central Government'
      },
      {
        id: '3',
        name: 'Kisan Credit Card for Fisheries',
        description: 'Working capital loan for fish farmers at subsidized interest rates for day-to-day aquaculture operations.',
        eligibility: 'Fish farmers, fish workers, SHGs',
        amount: 'Up to ₹2,00,000 at 7% interest',
        deadline: 'Open year-round',
        category: 'Financial Support'
      },
      {
        id: '4',
        name: 'State Fisheries Development Grant',
        description: 'State-level grants for pond construction, equipment purchase, and fish seed procurement for small-scale farmers.',
        eligibility: 'Small & marginal farmers in select states',
        amount: '₹50,000 – ₹1,50,000',
        deadline: 'Varies by state',
        category: 'State Government'
      },
      {
        id: '5',
        name: 'Fish Seed Subsidy Program',
        description: 'Subsidized high-quality fish seed and fingerlings for stocking in private and community ponds.',
        eligibility: 'Registered fish farmers with pond area > 0.1 hectare',
        amount: '50% subsidy on seed cost',
        deadline: 'April–June each year',
        category: 'State Government'
      },
      {
        id: '6',
        name: 'Aquaculture Insurance Scheme',
        description: 'Crop insurance protection for aquaculture against natural calamities, disease outbreaks, and other risks.',
        eligibility: 'All registered aquaculture farmers',
        amount: 'Premium subsidy of 50%',
        deadline: 'Ongoing',
        category: 'Insurance'
      }
    ];

    const insertScheme = db.prepare(`
      INSERT INTO subsidy_schemes (id, name, description, eligibility, amount, deadline, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const scheme of schemes) {
      insertScheme.run(scheme.id, scheme.name, scheme.description, scheme.eligibility, scheme.amount, scheme.deadline, scheme.category);
    }
    console.log('Subsidy schemes seeded');
  }

  console.log('Database initialized successfully');
}

export default db;
