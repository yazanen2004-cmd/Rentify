const db = require('../config/db');

// @desc    Get user profile with managed properties and reservations
// @route   GET /api/users/:id
const getUserProfile = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const [userResult, propertiesResult, reservationsResult] = await Promise.all([
      db.query('SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = $1', [userId]),
      db.query(`
        SELECT id, title, location_city, property_type, price_per_night, status, image_url
        FROM properties WHERE owner_id = $1 ORDER BY id
      `, [userId]),
      db.query(`
        SELECT r.id, r.check_in, r.check_out, r.total_price, r.status, r.created_at,
               p.title AS property_title, p.location_city
        FROM reservations r
        JOIN properties p ON r.property_id = p.id
        WHERE r.user_id = $1 OR p.owner_id = $1
        ORDER BY r.created_at DESC LIMIT 20
      `, [userId])
    ]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({
      success: true,
      data: {
        user: userResult.rows[0],
        properties: propertiesResult.rows,
        reservations: reservationsResult.rows
      }
    });
  } catch (err) {
    console.error('Error in getUserProfile:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    List all users with search, pagination, role filter, ban filter
// @route   GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 15));
    const offset = (page - 1) * limit;
    const search = (req.query.search || '').trim();
    const role = (req.query.role || '').trim();
    const status = (req.query.status || '').trim();

    const conditions = [];
    const params = [];
    let paramIdx = 1;

    if (search) {
      conditions.push(`(u.name ILIKE $${paramIdx} OR u.email ILIKE $${paramIdx})`);
      params.push('%' + search + '%');
      paramIdx++;
    }

    if (role) {
      conditions.push(`u.role = $${paramIdx}`);
      params.push(role);
      paramIdx++;
    }

    if (status === 'banned') {
      conditions.push('u.is_banned = true');
    } else if (status === 'active') {
      conditions.push('u.is_banned = false');
    } else if (status === 'verified') {
      conditions.push('u.is_verified = true');
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const countQuery = `SELECT COUNT(*) FROM users u ${where}`;
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(total / limit);

    // Also get aggregate stats (unfiltered)
    const statsResult = await db.query(`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE is_banned = false) AS active,
        COUNT(*) FILTER (WHERE is_banned = true) AS banned,
        COUNT(*) FILTER (WHERE is_verified = true) AS verified
      FROM users
    `);

    const dataQuery = `
      SELECT u.id, u.name, u.email, u.role, u.phone, u.bio, u.avatar_url,
             u.is_banned, u.ban_reason, u.banned_at, u.is_verified, u.is_host, u.created_at,
             (SELECT COUNT(*) FROM properties WHERE owner_id = u.id) AS properties_count,
             (SELECT COUNT(*) FROM reservations WHERE user_id = u.id) AS reservations_count
      FROM users u
      ${where}
      ORDER BY u.created_at DESC
      LIMIT $${paramIdx} OFFSET $${paramIdx + 1}
    `;

    const dataResult = await db.query(dataQuery, [...params, limit, offset]);

    res.json({
      success: true,
      data: dataResult.rows,
      stats: statsResult.rows[0],
      total,
      totalPages,
      page,
      limit
    });
  } catch (err) {
    console.error('Error in getAllUsers:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Ban a user
// @route   PATCH /api/users/:id/ban
const banUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { reason } = req.body;

    if (userId === req.user.id) {
      return res.status(400).json({ success: false, error: 'You cannot ban yourself' });
    }

    const result = await db.query(
      `UPDATE users SET is_banned = true, ban_reason = $1, banned_at = NOW()
       WHERE id = $2 RETURNING id, name, email`,
      [reason || 'Banned by admin', userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'User banned successfully' });
  } catch (err) {
    console.error('Error in banUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Unban a user
// @route   PATCH /api/users/:id/unban
const unbanUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const result = await db.query(
      `UPDATE users SET is_banned = false, ban_reason = NULL, banned_at = NULL
       WHERE id = $1 RETURNING id, name, email`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'User unbanned successfully' });
  } catch (err) {
    console.error('Error in unbanUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Verify a user
// @route   PATCH /api/users/:id/verify
const verifyUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const result = await db.query(
      `UPDATE users SET is_verified = true WHERE id = $1 RETURNING id, name, email`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'User verified successfully' });
  } catch (err) {
    console.error('Error in verifyUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Unverify a user
// @route   PATCH /api/users/:id/unverify
const unverifyUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const result = await db.query(
      `UPDATE users SET is_verified = false WHERE id = $1 RETURNING id, name, email`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'User unverified successfully' });
  } catch (err) {
    console.error('Error in unverifyUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Change user role
// @route   PATCH /api/users/:id/role
const changeUserRole = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { role } = req.body;

    if (!['user', 'owner', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role. Must be user, owner, or admin' });
    }

    if (userId === req.user.id) {
      return res.status(400).json({ success: false, error: 'You cannot change your own role' });
    }

    const result = await db.query(
      `UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role`,
      [role, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'Role updated successfully' });
  } catch (err) {
    console.error('Error in changeUserRole:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    if (userId === req.user.id) {
      return res.status(400).json({ success: false, error: 'You cannot delete yourself' });
    }

    const result = await db.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, name, email',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error in deleteUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Admin: update a user's avatar
// @route   PATCH /api/users/:id/avatar
const updateUserAvatar = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { avatar_url } = req.body;
    if (!avatar_url) {
      return res.status(400).json({ success: false, error: 'avatar_url is required' });
    }
    const result = await db.query(
      'UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING id, name, email, avatar_url',
      [avatar_url, userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in updateUserAvatar:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = {
  getUserProfile,
  getAllUsers,
  banUser,
  unbanUser,
  verifyUser,
  changeUserRole,
  deleteUser,
  updateUserAvatar,
  unverifyUser
};
