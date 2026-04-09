/**
 * Social & Intelligence Sprint - Seed Script
 * 1. Updates 4 academic users to admin with password 12345678
 * 2. Assigns properties to academic team
 * 3. Creates messages table & seeds 50+ realistic messages
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const fs = require('fs');

const TEAM_PASSWORD = '12345678';
const TEAM_EMAILS = [
  '120220622075@st.ahu.edu.jo', // Osaid
  '120220612162@st.ahu.edu.jo', // Yazan
  '120220632007@st.ahu.edu.jo', // Ala'a
  '120220612193@st.ahu.edu.jo', // Maya
];
const ADMIN_EMAIL = '120210622129@st.ahu.edu.jo'; // Ammar (already admin)

async function seed() {
  const startTime = Date.now();
  try {
    console.log('=== Social & Intelligence Sprint Seed ===\n');

    // ── Step 1: Update academic team to admins ──
    console.log('[1/4] Updating academic team to admin role...');
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(TEAM_PASSWORD, salt);

    for (const email of TEAM_EMAILS) {
      await db.query(
        "UPDATE users SET role = 'admin', password_hash = $1 WHERE email = $2",
        [hash, email]
      );
      const u = await db.query('SELECT id, name FROM users WHERE email = $1', [email]);
      if (u.rows.length > 0) {
        console.log(`  + ${u.rows[0].name} (${email}) -> admin, password: ${TEAM_PASSWORD}`);
      }
    }

    // Also update Ammar's password to 12345678 for consistency
    // Actually, keep Ammar as 20630915 per original spec. Only update the 4 others.
    console.log(`  (Ammar keeps password: 20630915)`);

    // ── Step 2: Assign properties to academic team ──
    console.log('\n[2/4] Assigning properties to academic team...');
    const teamResult = await db.query(
      "SELECT id, name FROM users WHERE email = ANY($1) ORDER BY id",
      [[ADMIN_EMAIL, ...TEAM_EMAILS]]
    );
    const teamMembers = teamResult.rows;
    console.log(`  Found ${teamMembers.length} team members`);

    // Assign first 25 properties evenly (5 each)
    for (let i = 0; i < 25; i++) {
      const member = teamMembers[i % teamMembers.length];
      await db.query('UPDATE properties SET owner_id = $1 WHERE id = $2', [member.id, i + 1]);
    }
    console.log('  - Assigned 25 properties (5 per team member)');

    // ── Step 3: Run messages migration ──
    console.log('\n[3/4] Creating messages table...');
    const migrationSQL = fs.readFileSync(__dirname + '/../migrations/002_messages.sql', 'utf8');
    await db.query(migrationSQL);
    await db.query('DELETE FROM messages');
    try { await db.query('ALTER SEQUENCE messages_id_seq RESTART WITH 1'); } catch(e) {}
    console.log('  - Messages table ready');

    // ── Step 4: Seed realistic messages ──
    console.log('\n[4/4] Seeding 50+ realistic messages...');

    // Get some owner users for guest conversations
    const ownersResult = await db.query("SELECT id, name FROM users WHERE role = 'owner' ORDER BY id LIMIT 10");
    const owners = ownersResult.rows;

    const conversations = [];

    // Helper
    const addMsg = (senderId, receiverId, content, minutesAgo, isRead = true) => {
      conversations.push({ senderId, receiverId, content, minutesAgo, isRead });
    };

    // Conversation 1: Guest asking about property (owner -> Ammar admin)
    const ammar = teamMembers.find(m => m.name.includes('Ammar'));
    const osaid = teamMembers.find(m => m.name.includes('Osaid'));
    const yazan = teamMembers.find(m => m.name.includes('Yazan'));
    const alaa = teamMembers.find(m => m.name.includes("Ala'a") || m.name.includes('Alaa'));
    const maya = teamMembers.find(m => m.name.includes('Maya'));

    if (ammar && owners[0]) {
      addMsg(owners[0].id, ammar.id, "Hi, I saw the listing for the Premium Cottage in Historic Quarter. Is it still available?", 1440, true);
      addMsg(ammar.id, owners[0].id, "Hello! Yes, it is currently available. Would you like to schedule a viewing?", 1430, true);
      addMsg(owners[0].id, ammar.id, "That would be great! Can I visit this Saturday around 2 PM?", 1420, true);
      addMsg(ammar.id, owners[0].id, "Saturday at 2 PM works perfectly. I'll send you the exact address.", 1410, true);
      addMsg(owners[0].id, ammar.id, "Thank you! Also, are pets allowed in the building?", 60, false);
      addMsg(owners[0].id, ammar.id, "I have a small cat and want to make sure before we proceed.", 55, false);
    }

    // Conversation 2: Owner requesting payout (owner -> Ammar)
    if (ammar && owners[1]) {
      addMsg(owners[1].id, ammar.id, "Good morning, I wanted to check on the status of my monthly payout.", 2880, true);
      addMsg(ammar.id, owners[1].id, "Hi! Your payout of $3,450 has been processed. You should see it in 2-3 business days.", 2870, true);
      addMsg(owners[1].id, ammar.id, "Received it, thank you. Could you also generate the quarterly summary?", 2860, true);
      addMsg(ammar.id, owners[1].id, "Absolutely, I'll have the Q1 summary ready by Monday morning.", 2850, true);
    }

    // Conversation 3: Admin-to-Admin coordination (Osaid -> Ammar)
    if (ammar && osaid) {
      addMsg(osaid.id, ammar.id, "Hey Ammar, have you reviewed the new property listings from last week?", 720, true);
      addMsg(ammar.id, osaid.id, "Yes, I approved 3 of them. Two need updated photos before we can list them.", 710, true);
      addMsg(osaid.id, ammar.id, "Got it. I'll reach out to the owners and request better quality images.", 700, true);
      addMsg(ammar.id, osaid.id, "Perfect. Also, the reservation system is showing 25 pending approvals. Can you handle some?", 690, true);
      addMsg(osaid.id, ammar.id, "On it! I'll clear the pending queue today.", 680, true);
      addMsg(ammar.id, osaid.id, "Thanks! Let me know if you find anything unusual in the booking patterns.", 670, true);
    }

    // Conversation 4: Yazan -> Ammar (technical discussion)
    if (ammar && yazan) {
      addMsg(yazan.id, ammar.id, "Ammar, I noticed the financial reports are showing a discrepancy in March.", 480, true);
      addMsg(ammar.id, yazan.id, "Which section? The commission calculations or the payout totals?", 475, true);
      addMsg(yazan.id, ammar.id, "The commission calculations. Some bookings seem to have 10% instead of 12.5%.", 470, true);
      addMsg(ammar.id, yazan.id, "Good catch! Those were created before we updated the rate. I'll fix the historical data.", 465, true);
      addMsg(yazan.id, ammar.id, "Should we also add a commission rate history log for audit purposes?", 460, true);
      addMsg(ammar.id, yazan.id, "Excellent idea. Let's add that to next sprint's backlog.", 455, true);
    }

    // Conversation 5: Ala'a -> Ammar (user management)
    if (ammar && alaa) {
      addMsg(alaa.id, ammar.id, "Hi Ammar, we received 3 new owner registration requests today.", 360, true);
      addMsg(ammar.id, alaa.id, "Thanks for flagging. Did you verify their property ownership documents?", 355, true);
      addMsg(alaa.id, ammar.id, "Two are verified. The third one submitted blurry documents.", 350, true);
      addMsg(ammar.id, alaa.id, "Request a re-upload from the third one. Approve the other two.", 345, true);
      addMsg(alaa.id, ammar.id, "Done! Both accounts are now active and their properties are listed.", 240, false);
    }

    // Conversation 6: Maya -> Ammar (maintenance)
    if (ammar && maya) {
      addMsg(maya.id, ammar.id, "Ammar, we have 18 properties in maintenance status. Should we send reminder emails to owners?", 180, true);
      addMsg(ammar.id, maya.id, "Yes, send automated reminders to properties that have been in maintenance for over 2 weeks.", 175, true);
      addMsg(maya.id, ammar.id, "I've drafted the email template. Can you review it before I send?", 170, true);
      addMsg(ammar.id, maya.id, "Looks great! Send it out. Also check if any maintenance issues need escalation.", 165, true);
      addMsg(maya.id, ammar.id, "Will do. I also prepared the weekly property status report for the team meeting.", 30, false);
      addMsg(maya.id, ammar.id, "I shared it in the shared drive. The link is in the platform notes.", 25, false);
    }

    // Conversation 7: Osaid -> Yazan (cross-admin chat)
    if (osaid && yazan) {
      addMsg(osaid.id, yazan.id, "Yazan, can you help me understand the new reservation flow?", 1200, true);
      addMsg(yazan.id, osaid.id, "Sure! When a booking comes in, it goes to Pending first. We can then Approve or Reject.", 1195, true);
      addMsg(osaid.id, yazan.id, "What happens to the transaction when we reject?", 1190, true);
      addMsg(yazan.id, osaid.id, "The associated transactions get marked as 'failed' automatically. No manual cleanup needed.", 1185, true);
      addMsg(osaid.id, yazan.id, "Nice! The system is well designed. Great work on the architecture.", 1180, true);
    }

    // Conversation 8: Guest inquiry (owner -> Osaid)
    if (osaid && owners[2]) {
      addMsg(owners[2].id, osaid.id, "Hello, I'm interested in the Grand Penthouse with Garden in Beirut.", 900, true);
      addMsg(osaid.id, owners[2].id, "Great choice! The penthouse has been recently renovated with all modern amenities.", 895, true);
      addMsg(owners[2].id, osaid.id, "What's the minimum stay period? I need it for about 3 weeks.", 890, true);
      addMsg(osaid.id, owners[2].id, "Minimum stay is 2 nights, so 3 weeks is perfect. I'll prepare a custom quote for you.", 885, true);
    }

    // Conversation 9: Maya -> Osaid
    if (maya && osaid) {
      addMsg(maya.id, osaid.id, "Osaid, can you check the property images for the new Istanbul listings?", 540, true);
      addMsg(osaid.id, maya.id, "Checking now. The Inviting Villa in Gated Community has really great photos!", 535, true);
      addMsg(maya.id, osaid.id, "Agreed! Make sure to feature it on the homepage carousel.", 530, true);
    }

    // Conversation 10: Ala'a -> Yazan
    if (alaa && yazan) {
      addMsg(alaa.id, yazan.id, "Yazan, the monthly analytics report shows a 15% increase in bookings!", 120, true);
      addMsg(yazan.id, alaa.id, "That's great news! Which cities are driving the growth?", 115, true);
      addMsg(alaa.id, yazan.id, "Dubai and Istanbul are the top performers. Amman is growing too.", 110, false);
      addMsg(alaa.id, yazan.id, "I think we should increase marketing for the Amman properties.", 105, false);
    }

    // Conversation 11: Owner payout query (owner -> Maya)
    if (maya && owners[3]) {
      addMsg(owners[3].id, maya.id, "Hi, my property has been rented for 2 months but I haven't received a payout yet.", 2000, true);
      addMsg(maya.id, owners[3].id, "Let me check your account. Could you provide your property ID?", 1995, true);
      addMsg(owners[3].id, maya.id, "It's the Elegant Townhouse with Garden in Muscat.", 1990, true);
      addMsg(maya.id, owners[3].id, "Found it! There was a banking detail issue. I've updated it and your payout is being processed now.", 1985, true);
      addMsg(owners[3].id, maya.id, "Thank you so much for the quick resolution!", 1980, true);
    }

    // Insert all messages
    let count = 0;
    for (const msg of conversations) {
      const timestamp = new Date(Date.now() - msg.minutesAgo * 60 * 1000);
      await db.query(
        'INSERT INTO messages (sender_id, receiver_id, content, is_read, created_at) VALUES ($1, $2, $3, $4, $5)',
        [msg.senderId, msg.receiverId, msg.content, msg.isRead, timestamp.toISOString()]
      );
      count++;
    }
    console.log(`  - Inserted ${count} messages across 11 conversations`);

    // Verification
    const msgCount = await db.query('SELECT COUNT(*) FROM messages');
    const adminCount = await db.query("SELECT COUNT(*) FROM users WHERE role = 'admin'");
    const teamProps = await db.query(
      "SELECT u.name, COUNT(p.id) AS props FROM users u JOIN properties p ON p.owner_id = u.id WHERE u.email = ANY($1) GROUP BY u.name",
      [[ADMIN_EMAIL, ...TEAM_EMAILS]]
    );

    console.log('\n=== Verification ===');
    console.log(`  Admin accounts: ${adminCount.rows[0].count}`);
    console.log(`  Total messages: ${msgCount.rows[0].count}`);
    console.log('  Team property ownership:');
    teamProps.rows.forEach(r => console.log(`    ${r.name}: ${r.props} properties`));

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n=== Seed completed in ${elapsed}s ===`);

    process.exit(0);
  } catch (err) {
    console.error('SEED FAILED:', err);
    process.exit(1);
  }
}

seed();
