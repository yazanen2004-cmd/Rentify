require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const seedAdmin = async () => {
  try {
    const email = 'admin@rentify.com';
    const password = 'password123';
    const name = 'Super Admin';

    // Check if exists
    const checkUser = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (checkUser.rows.length > 0) {
      console.log('Admin user already exists!');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
      [name, email, hashedPassword, 'admin']
    );

    console.log('Admin user seeded successfully. Login: admin@rentify.com / password123');
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admin', err);
    process.exit(1);
  }
};

seedAdmin();
