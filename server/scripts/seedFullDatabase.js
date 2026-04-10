/**
 * Rentify Full Database Seed Script
 * -----------------------------------
 * 1. Cleans all existing dummy data
 * 2. Inserts admin account (bcrypt-hashed)
 * 3. Inserts 5 academic team users
 * 4. Generates 100 unique owner accounts with Gmail addresses
 * 5. Inserts 105 properties (one per user: 5 academic + 100 owners)
 * 6. Inserts system settings
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const db = require('../config/db');

// ── Academic Team ──────────────────────────────────────────────
const academicUsers = [
  { name: 'Osaid yasser yahia alshiekh yousef', email: '120220622075@st.ahu.edu.jo', role: 'tenant', department: 'Computer Science' },
  { name: 'Ammar nasser mohammad al-attar', email: '120210622129@st.ahu.edu.jo', role: 'admin', department: 'Computer Science' },
  { name: 'Yazan ibrahiem jaber al-najjar', email: '120220612162@st.ahu.edu.jo', role: 'tenant', department: 'Software Engineering' },
  { name: "Ala'a mohammad mahmoud Yousef", email: '120220632007@st.ahu.edu.jo', role: 'tenant', department: 'Computer Information Systems' },
  { name: "Maya monther abdalllah shama'a", email: '120220612193@st.ahu.edu.jo', role: 'tenant', department: 'Software Engineering' },
];

// Admin credentials
const ADMIN_EMAIL = '120210622129@st.ahu.edu.jo';
const ADMIN_PASSWORD = '20630915';

// Default password for academic users (non-admin)
const ACADEMIC_PASSWORD = 'Rentify2026!';

// ── 100 Realistic Properties Data ──────────────────────────────
const cities = [
  'Amman, Jordan', 'Dubai, UAE', 'Istanbul, Turkey', 'Cairo, Egypt', 'Riyadh, Saudi Arabia',
  'Beirut, Lebanon', 'Muscat, Oman', 'Doha, Qatar', 'Kuwait City, Kuwait', 'Manama, Bahrain',
  'Casablanca, Morocco', 'Tunis, Tunisia', 'Barcelona, Spain', 'Rome, Italy', 'Paris, France',
  'London, UK', 'Berlin, Germany', 'Amsterdam, Netherlands', 'Vienna, Austria', 'Prague, Czech Republic',
  'New York, USA', 'Los Angeles, USA', 'Miami, USA', 'Chicago, USA', 'San Francisco, USA',
  'Toronto, Canada', 'Vancouver, Canada', 'Sydney, Australia', 'Melbourne, Australia', 'Auckland, New Zealand',
  'Tokyo, Japan', 'Singapore', 'Bangkok, Thailand', 'Kuala Lumpur, Malaysia', 'Bali, Indonesia',
  'Lisbon, Portugal', 'Athens, Greece', 'Zurich, Switzerland', 'Stockholm, Sweden', 'Copenhagen, Denmark'
];

const propertyTypes = ['Villa', 'Apartment', 'Studio', 'Penthouse', 'Cottage', 'Townhouse', 'Loft', 'Chalet'];
const statuses = ['Available', 'Available', 'Available', 'Rented', 'Available', 'Maintenance', 'Available', 'Available'];

const propertyAdjectives = [
  'Luxury', 'Modern', 'Cozy', 'Elegant', 'Charming', 'Spacious', 'Premium', 'Stunning',
  'Beautiful', 'Grand', 'Serene', 'Exclusive', 'Contemporary', 'Classic', 'Boutique', 'Upscale',
  'Refined', 'Stylish', 'Sophisticated', 'Inviting'
];

const propertyFeatures = [
  'with Sea View', 'with City Skyline', 'near Old Town', 'with Private Pool', 'with Rooftop Terrace',
  'in Historic Quarter', 'with Garden', 'with Balcony View', 'near Beach', 'with Mountain View',
  'in Business District', 'with Parking', 'near Metro', 'with Smart Home', 'in Gated Community'
];

const unsplashImages = [
  'photo-1512918728675-ed5a9ecdebfd', 'photo-1536376072261-38c75010e6c9', 'photo-1499793983690-e29da59ef1c2',
  'photo-1449844908441-8829872d2607', 'photo-1580587771525-78b9dba3b914', 'photo-1564013799919-ab600027ffc6',
  'photo-1502672260266-1c1ef2d93688', 'photo-1560448204-e02f11c3d0e2', 'photo-1600596542815-ffad4c1539a9',
  'photo-1600585154340-be6161a56a0c'
];

const firstNames = [
  'Ahmad', 'Omar', 'Khalid', 'Yusuf', 'Hassan', 'Ibrahim', 'Tariq', 'Faisal', 'Nasser', 'Zaid',
  'Rami', 'Sami', 'Walid', 'Majid', 'Adel', 'Bilal', 'Hamza', 'Kareem', 'Rashid', 'Samir',
  'Layla', 'Sara', 'Noor', 'Hana', 'Fatima', 'Amira', 'Dina', 'Rania', 'Lina', 'Mona',
  'Tamer', 'Bassam', 'Jamal', 'Mazen', 'Hadi', 'Ayman', 'Fares', 'Nabil', 'Wael', 'Issa',
  'Dana', 'Rana', 'Ghada', 'Lubna', 'Salma', 'Reema', 'Huda', 'Asma', 'Najwa', 'Dalal',
  'Ali', 'Mohammed', 'Abdullah', 'Fahad', 'Sultan', 'Mansour', 'Yousef', 'Khaled', 'Nawaf', 'Badr',
  'Nadine', 'Jasmine', 'Mariam', 'Zeina', 'Tala', 'Reem', 'Sana', 'Lama', 'Nada', 'Abeer',
  'Imad', 'Ghassan', 'Murad', 'Rafiq', 'Ziyad', 'Hatem', 'Shadi', 'Munir', 'Nasr', 'Qais',
  'Siham', 'Wafa', 'Suha', 'Haneen', 'Marah', 'Arwa', 'Bushra', 'Thuraya', 'Lamis', 'Rawia',
  'Ehab', 'Louay', 'Hazem', 'Safwan', 'Raed', 'Anas', 'Mohannad', 'Osama', 'Samer', 'Jihad'
];

const lastNames = [
  'Al-Hassan', 'Al-Rashid', 'Al-Fahad', 'Al-Mansour', 'Al-Salem', 'Al-Nouri', 'Al-Khatib', 'Al-Sharif',
  'Al-Omari', 'Al-Qasim', 'Haddad', 'Sabbagh', 'Nassar', 'Khoury', 'Bishara', 'Tannous', 'Hourani',
  'Masri', 'Awad', 'Saleh', 'Darwish', 'Barakat', 'Issa', 'Nader', 'Hammad', 'Touma', 'Abboud',
  'Farah', 'Kanaan', 'Rizk', 'Habib', 'Moussa', 'Daoud', 'Jaber', 'Khalil', 'Amin', 'Saad',
  'Hamdan', 'Obeid', 'Qureshi', 'Bakri', 'Tamimi', 'Zahra', 'Fakhouri', 'Ghazal', 'Deeb', 'Halabi',
  'Bazzi', 'Zein'
];

// ── Helper Functions ───────────────────────────────────────────
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateOwnerAccounts(count) {
  const owners = [];
  const usedEmails = new Set();

  for (let i = 1; i <= count; i++) {
    const first = pick(firstNames);
    const last = pick(lastNames);
    const name = `${first} ${last}`;

    // Generate unique Gmail
    let email;
    do {
      const num = Math.floor(100 + Math.random() * 900);
      email = `${first.toLowerCase()}.${last.toLowerCase().replace('al-', '')}${num}@gmail.com`;
    } while (usedEmails.has(email));
    usedEmails.add(email);

    // Secure password: first 3 chars of last name + random 5 digits + '!'
    const password = `${last.replace("'", '').slice(0, 4)}${String(10000 + Math.floor(Math.random() * 90000))}!`;

    owners.push({ name, email, password, role: 'owner' });
  }
  return owners;
}

const _usedTitles = new Set();
function generateProperties(ownerStartId, count) {
  const properties = [];

  for (let i = 0; i < count; i++) {
    let title;
    do {
      const adj = pick(propertyAdjectives);
      const type = pick(propertyTypes);
      const feature = pick(propertyFeatures);
      title = `${adj} ${type} ${feature}`;
    } while (_usedTitles.has(title));
    _usedTitles.add(title);

    const city = cities[i % cities.length];
    const type = pick(propertyTypes);
    const price = (80 + Math.floor(Math.random() * 920)).toFixed(2);
    const guests = 1 + Math.floor(Math.random() * 12);
    const bedrooms = 1 + Math.floor(Math.random() * 5);
    const status = pick(statuses);
    const img = pick(unsplashImages);
    const imageUrl = `https://images.unsplash.com/${img}?auto=format&fit=crop&w=400&q=80`;
    const ownerId = ownerStartId + i;

    const descriptions = [
      `A stunning ${type.toLowerCase()} located in ${city}. Perfect for travelers seeking comfort and style.`,
      `Beautiful ${type.toLowerCase()} offering an unforgettable stay in the heart of ${city}.`,
      `Experience luxury living in this magnificent ${type.toLowerCase()} in ${city}. All amenities included.`,
      `Relax and unwind in this exceptional ${type.toLowerCase()} in ${city}. Great for families and couples.`,
      `Prime location ${type.toLowerCase()} in ${city} with all modern conveniences and spectacular views.`,
    ];

    properties.push({
      title,
      description: pick(descriptions),
      property_type: type,
      price_per_night: price,
      max_guests: guests,
      bedrooms,
      location_city: city,
      status,
      owner_id: ownerId,
      image_url: imageUrl,
    });
  }
  return properties;
}

// ── Main Seed Function ─────────────────────────────────────────
async function seedDatabase() {
  const startTime = Date.now();
  const log = [];

  const logMsg = (msg) => {
    console.log(msg);
    log.push(msg);
  };

  try {
    logMsg('=== Rentify Full Database Seed ===');
    logMsg('');

    // ── Step 1: Clean existing data ──
    logMsg('[1/6] Cleaning existing data...');
    await db.query('DELETE FROM properties');
    await db.query('DELETE FROM users');
    await db.query('DELETE FROM system_settings');
    logMsg('  - Deleted all existing properties, users, and system_settings.');

    // Reset sequences
    await db.query('ALTER SEQUENCE users_id_seq RESTART WITH 1');
    await db.query('ALTER SEQUENCE properties_id_seq RESTART WITH 1');
    await db.query('ALTER SEQUENCE system_settings_id_seq RESTART WITH 1');
    logMsg('  - Reset all ID sequences.');

    // ── Step 2: Insert Academic Team (5 users, IDs 1-5) ──
    logMsg('');
    logMsg('[2/6] Inserting academic team users...');
    const salt = await bcrypt.genSalt(12);

    for (const user of academicUsers) {
      const password = user.email === ADMIN_EMAIL ? ADMIN_PASSWORD : ACADEMIC_PASSWORD;
      const hash = await bcrypt.hash(password, salt);
      await db.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
        [user.name, user.email, hash, user.role]
      );
      logMsg(`  + ${user.name} (${user.email}) [${user.role}] - ${user.department}`);
    }
    logMsg('  - Admin password: 20630915 (bcrypt-hashed with salt rounds: 12)');
    logMsg('  - Other academic passwords: Rentify2026!');

    // ── Step 3: Generate 100 owner accounts ──
    logMsg('');
    logMsg('[3/6] Generating 100 unique owner accounts...');
    const owners = generateOwnerAccounts(100);
    const ownerStartId = 6; // IDs 6-105

    for (const owner of owners) {
      const hash = await bcrypt.hash(owner.password, salt);
      await db.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
        [owner.name, owner.email, hash, owner.role]
      );
    }
    logMsg(`  - Inserted 100 owner accounts (IDs ${ownerStartId}-${ownerStartId + 99}).`);

    // ── Step 4: Generate 105 properties (one per user) ──
    logMsg('');
    logMsg('[4/6] Generating 105 properties (one per user)...');

    // 5 properties for academic team (IDs 1-5)
    const academicProperties = generateProperties(1, 5);
    // 100 properties for owner accounts (IDs 6-105)
    const ownerProperties = generateProperties(ownerStartId, 100);
    const properties = [...academicProperties, ...ownerProperties];

    for (const p of properties) {
      await db.query(
        `INSERT INTO properties (title, description, property_type, price_per_night, max_guests, bedrooms, location_city, status, owner_id, image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [p.title, p.description, p.property_type, p.price_per_night, p.max_guests, p.bedrooms, p.location_city, p.status, p.owner_id, p.image_url]
      );
    }
    logMsg('  - Inserted 105 properties (5 for academic team + 100 for owners).');

    // ── Step 5: Insert system settings ──
    logMsg('');
    logMsg('[5/6] Inserting system settings...');
    await db.query(
      'INSERT INTO system_settings (platform_commission, auto_approve_bookings, maintenance_mode) VALUES ($1, $2, $3)',
      [12.50, true, false]
    );
    logMsg('  - Commission: 12.50%, Auto-approve: ON, Maintenance: OFF');

    // ── Step 6: Verification counts ──
    logMsg('');
    logMsg('[6/6] Verifying final counts...');
    const userCount = await db.query('SELECT COUNT(*) FROM users');
    const propCount = await db.query('SELECT COUNT(*) FROM properties');
    const adminCount = await db.query("SELECT COUNT(*) FROM users WHERE role = 'admin'");
    const ownerCount = await db.query("SELECT COUNT(*) FROM users WHERE role = 'owner'");

    logMsg(`  - Total users: ${userCount.rows[0].count}`);
    logMsg(`  - Admins: ${adminCount.rows[0].count}`);
    logMsg(`  - Owners: ${ownerCount.rows[0].count}`);
    logMsg(`  - Total properties: ${propCount.rows[0].count}`);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    logMsg('');
    logMsg(`=== Seed completed in ${elapsed}s ===`);

    // ── Write audit data to JSON for report generation ──
    const fs = require('fs');
    const auditData = {
      timestamp: new Date().toISOString(),
      academicUsers: academicUsers.map(u => ({
        ...u,
        password: u.email === ADMIN_EMAIL ? ADMIN_PASSWORD : ACADEMIC_PASSWORD
      })),
      owners: owners.map(o => ({ name: o.name, email: o.email, password: o.password })),
      properties: properties.map(p => ({ title: p.title, city: p.location_city, price: p.price_per_night, type: p.property_type, status: p.status })),
      stats: {
        totalUsers: userCount.rows[0].count,
        totalProperties: propCount.rows[0].count,
        admins: adminCount.rows[0].count,
        owners: ownerCount.rows[0].count,
      }
    };
    fs.writeFileSync(__dirname + '/audit_data.json', JSON.stringify(auditData, null, 2));
    logMsg('Audit data written to audit_data.json');

    process.exit(0);
  } catch (err) {
    console.error('SEED FAILED:', err);
    process.exit(1);
  }
}

seedDatabase();