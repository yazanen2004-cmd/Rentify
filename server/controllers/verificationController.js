const db = require('../config/db');

// @desc    Submit a verification request
// @route   POST /api/verification
const submitVerification = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id_type, id_number, document_url } = req.body;

    if (!id_type || !id_number || !document_url) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    // Validate ID type
    const validTypes = ['national_id', 'passport', 'other'];
    if (!validTypes.includes(id_type)) {
      return res.status(400).json({ success: false, error: 'Invalid ID type' });
    }

    // Validate Jordanian national ID (10 digits)
    if (id_type === 'national_id' && !/^\d{10}$/.test(id_number)) {
      return res.status(400).json({ success: false, error: 'Jordanian national ID must be exactly 10 digits' });
    }

    // Validate passport (6-20 alphanumeric characters)
    if (id_type === 'passport' && !/^[A-Za-z0-9]{6,20}$/.test(id_number)) {
      return res.status(400).json({ success: false, error: 'Passport number must be 6-20 alphanumeric characters' });
    }

    // Check user has avatar
    const userResult = await db.query('SELECT avatar_url FROM users WHERE id = $1', [userId]);
    if (!userResult.rows[0]?.avatar_url) {
      return res.status(400).json({ success: false, error: 'Please upload a profile photo first' });
    }

    // Check if user already has a pending request
    const existing = await db.query(
      "SELECT id FROM verification_requests WHERE user_id = $1 AND status = 'pending'",
      [userId]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'You already have a pending verification request' });
    }

    // Check if already verified
    const verifiedCheck = await db.query('SELECT is_verified FROM users WHERE id = $1', [userId]);
    if (verifiedCheck.rows[0]?.is_verified) {
      return res.status(400).json({ success: false, error: 'Your account is already verified' });
    }

    const result = await db.query(
      `INSERT INTO verification_requests (user_id, id_type, id_number, document_url)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, id_type, id_number, document_url]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in submitVerification:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get current user's verification status
// @route   GET /api/verification/status
const getVerificationStatus = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if user is already verified (e.g. by admin directly)
    const userResult = await db.query('SELECT is_verified FROM users WHERE id = $1', [userId]);
    const isVerified = userResult.rows[0]?.is_verified || false;

    const result = await db.query(
      `SELECT id, id_type, id_number, status, reject_reason, created_at
       FROM verification_requests WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );
    res.json({ success: true, data: result.rows[0] || null, is_verified: isVerified });
  } catch (err) {
    console.error('Error in getVerificationStatus:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Admin: get all pending verification requests
// @route   GET /api/verification/pending
const getPendingVerifications = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT vr.*, u.name, u.email, u.avatar_url, u.phone
      FROM verification_requests vr
      JOIN users u ON vr.user_id = u.id
      WHERE vr.status = 'pending'
      ORDER BY vr.created_at ASC
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error in getPendingVerifications:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Admin: approve or reject a verification request
// @route   PATCH /api/verification/:id
const reviewVerification = async (req, res) => {
  try {
    const requestId = parseInt(req.params.id);
    const adminId = req.user.id;
    const { action, reject_reason } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Action must be approve or reject' });
    }

    const status = action === 'approve' ? 'approved' : 'rejected';

    const result = await db.query(
      `UPDATE verification_requests
       SET status = $1, reject_reason = $2, reviewed_by = $3, reviewed_at = NOW()
       WHERE id = $4 AND status = 'pending'
       RETURNING *`,
      [status, reject_reason || null, adminId, requestId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Request not found or already reviewed' });
    }

    // If approved, update user's is_verified status
    if (action === 'approve') {
      await db.query('UPDATE users SET is_verified = true WHERE id = $1', [result.rows[0].user_id]);
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in reviewVerification:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = {
  submitVerification,
  getVerificationStatus,
  getPendingVerifications,
  reviewVerification
};
