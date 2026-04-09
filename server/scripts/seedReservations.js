/**
 * Seed Reservations & Transactions
 * Creates 150 reservations across the 100 properties + 100 owners
 * Then creates corresponding transaction records
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../config/db');
const fs = require('fs');

const COMMISSION_RATE = 0.125; // 12.5%

const statuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const statusWeights = [0.2, 0.35, 0.3, 0.15]; // weighted distribution
const paymentMethods = ['credit_card', 'bank_transfer', 'paypal'];

function weightedPick(items, weights) {
  const r = Math.random();
  let sum = 0;
  for (let i = 0; i < items.length; i++) {
    sum += weights[i];
    if (r <= sum) return items[i];
  }
  return items[items.length - 1];
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDate(d) {
  return d.toISOString().split('T')[0];
}

async function seed() {
  const startTime = Date.now();

  try {
    console.log('=== Seeding Reservations & Transactions ===\n');

    // Run migration first
    const migrationSQL = fs.readFileSync(__dirname + '/../migrations/001_reservations_transactions.sql', 'utf8');
    await db.query(migrationSQL);
    console.log('[1/4] Migration applied (reservations + transactions tables created)');

    // Clear existing data
    await db.query('DELETE FROM transactions');
    await db.query('DELETE FROM reservations');
    await db.query('ALTER SEQUENCE reservations_id_seq RESTART WITH 1');
    await db.query('ALTER SEQUENCE transactions_id_seq RESTART WITH 1');
    console.log('[2/4] Cleared existing reservations & transactions');

    // Get all properties with their prices
    const propsResult = await db.query('SELECT id, price_per_night, owner_id FROM properties ORDER BY id');
    const properties = propsResult.rows;

    // Get all non-admin users (tenants/owners who can also be guests)
    const usersResult = await db.query("SELECT id FROM users WHERE role != 'admin' ORDER BY id");
    const users = usersResult.rows;

    console.log(`[3/4] Generating 150 reservations across ${properties.length} properties...`);

    const reservations = [];
    const usedCombos = new Set();

    for (let i = 0; i < 150; i++) {
      // Pick a random property
      const prop = properties[i % properties.length];

      // Pick a random user that is NOT the owner of this property
      let user;
      let attempts = 0;
      do {
        user = users[Math.floor(Math.random() * users.length)];
        attempts++;
      } while (user.id === prop.owner_id && attempts < 20);

      // Generate dates: check-in within last 6 months, stay 2-14 nights
      const checkIn = randomDate(new Date('2025-10-01'), new Date('2026-04-05'));
      const nights = 2 + Math.floor(Math.random() * 13);
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + nights);

      const totalPrice = parseFloat((prop.price_per_night * nights).toFixed(2));
      const commissionFee = parseFloat((totalPrice * COMMISSION_RATE).toFixed(2));
      const status = weightedPick(statuses, statusWeights);

      const result = await db.query(
        `INSERT INTO reservations (property_id, user_id, check_in, check_out, total_price, commission_fee, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [prop.id, user.id, formatDate(checkIn), formatDate(checkOut), totalPrice, commissionFee, status]
      );

      reservations.push({
        id: result.rows[0].id,
        propertyId: prop.id,
        userId: user.id,
        ownerId: prop.owner_id,
        totalPrice,
        commissionFee,
        status,
        checkIn: formatDate(checkIn),
        checkOut: formatDate(checkOut)
      });
    }
    console.log('  - 150 reservations inserted');

    // Generate transactions for non-cancelled reservations
    console.log('[4/4] Generating transactions...');
    let txnCount = 0;

    // Get user names for transaction records
    const namesResult = await db.query('SELECT id, name FROM users');
    const nameMap = {};
    namesResult.rows.forEach(r => { nameMap[r.id] = r.name; });

    for (const res of reservations) {
      if (res.status === 'Cancelled') continue;

      const method = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const txnStatus = res.status === 'Pending' ? 'processing' : 'success';

      // 1. Booking payment (from guest)
      await db.query(
        `INSERT INTO transactions (reservation_id, type, amount, recipient_name, status, payment_method)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [res.id, 'booking_payment', res.totalPrice, nameMap[res.userId] || 'Guest', txnStatus, method]
      );
      txnCount++;

      // 2. Platform commission
      if (txnStatus === 'success') {
        await db.query(
          `INSERT INTO transactions (reservation_id, type, amount, recipient_name, status, payment_method)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [res.id, 'platform_commission', res.commissionFee, 'Rentify Platform', 'success', 'platform']
        );
        txnCount++;

        // 3. Owner payout
        const payout = parseFloat((res.totalPrice - res.commissionFee).toFixed(2));
        await db.query(
          `INSERT INTO transactions (reservation_id, type, amount, recipient_name, status, payment_method)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [res.id, 'owner_payout', payout, nameMap[res.ownerId] || 'Owner', 'success', 'bank_transfer']
        );
        txnCount++;
      }
    }
    console.log(`  - ${txnCount} transactions inserted`);

    // Final verification
    const resCount = await db.query('SELECT COUNT(*) FROM reservations');
    const txCount = await db.query('SELECT COUNT(*) FROM transactions');
    const revenue = await db.query("SELECT SUM(amount) FROM transactions WHERE type = 'booking_payment' AND status = 'success'");
    const commission = await db.query("SELECT SUM(amount) FROM transactions WHERE type = 'platform_commission'");

    console.log('\n=== Final Database Stats ===');
    console.log(`  Reservations: ${resCount.rows[0].count}`);
    console.log(`  Transactions: ${txCount.rows[0].count}`);
    console.log(`  Total Revenue: $${parseFloat(revenue.rows[0].sum || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}`);
    console.log(`  Platform Commission: $${parseFloat(commission.rows[0].sum || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}`);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n=== Seed completed in ${elapsed}s ===`);

    process.exit(0);
  } catch (err) {
    console.error('SEED FAILED:', err);
    process.exit(1);
  }
}

seed();
