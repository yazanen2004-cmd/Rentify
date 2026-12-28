const bcrypt = require('bcryptjs');
const db = require('../config/db');

// @desc    Get system settings
// @route   GET /api/settings
const getSettings = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM system_settings LIMIT 1');
    res.json({ success: true, data: result.rows[0] || {} });
  } catch (err) {
    console.error('Error in getSettings:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Update system settings
// @route   PATCH /api/settings
const updateSettings = async (req, res) => {
  try {
    const { platform_commission, auto_approve_bookings, maintenance_mode } = req.body;

    const result = await db.query(`
      UPDATE system_settings SET
        platform_commission = COALESCE($1, platform_commission),
        auto_approve_bookings = COALESCE($2, auto_approve_bookings),
        maintenance_mode = COALESCE($3, maintenance_mode),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
      RETURNING *
    `, [platform_commission, auto_approve_bookings, maintenance_mode]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Settings not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in updateSettings:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Update current user's profile
// @route   PATCH /api/settings/profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, phone, bio, avatar_url } = req.body;

    const result = await db.query(
      `UPDATE users SET
        name = COALESCE($1, name),
        email = COALESCE($2, email),
        phone = COALESCE($3, phone),
        bio = COALESCE($4, bio),
        avatar_url = COALESCE($5, avatar_url),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $6
      RETURNING id, name, email, phone, bio, avatar_url, role`,
      [name, email, phone || null, bio || null, avatar_url || null, userId]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in updateProfile:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Change password
// @route   PATCH /api/settings/password
const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current and new passwords are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'New password must be at least 6 characters' });
    }

    const userResult = await db.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(newPassword, salt);

    await db.query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [hash, userId]);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error('Error in changePassword:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Update user preferences (lang, dark_mode)
// @route   PATCH /api/settings/preferences
const updatePreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const { lang, dark_mode } = req.body;

    const result = await db.query(
      `UPDATE users SET
        lang = COALESCE($1, lang),
        dark_mode = COALESCE($2, dark_mode),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING lang, dark_mode`,
      [lang || null, dark_mode !== undefined ? dark_mode : null, userId]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in updatePreferences:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get user favorites
// @route   GET /api/favorites
const getFavorites = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        p.id, p.title, p.description, p.property_type, p.price_per_night,
        p.max_guests, p.bedrooms, p.bathrooms, p.area_sqm,
        p.location_city, p.status, p.image_url, p.latitude, p.longitude,
        p.rent_type, p.owner_id, p.created_at,
        COALESCE(
          (SELECT json_agg(pi.image_url ORDER BY pi.sort_order)
           FROM property_images pi WHERE pi.property_id = p.id),
          '[]'::json
        ) AS images,
        COALESCE(
          (SELECT ROUND(AVG(r.rating), 2) FROM reviews r WHERE r.property_id = p.id),
          0
        ) AS avg_rating,
        COALESCE(
          (SELECT COUNT(*) FROM reviews r WHERE r.property_id = p.id),
          0
        ) AS review_count
      FROM favorites f
      JOIN properties p ON p.id = f.property_id
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC
    `, [req.user.id]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error in getFavorites:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Toggle favorite (add/remove)
// @route   POST /api/favorites/:propertyId
const toggleFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const propertyId = parseInt(req.params.propertyId);

    if (isNaN(propertyId)) {
      return res.status(400).json({ success: false, error: 'Invalid property ID' });
    }

    // Check if exists
    const existing = await db.query(
      'SELECT id FROM favorites WHERE user_id = $1 AND property_id = $2',
      [userId, propertyId]
    );

    if (existing.rows.length > 0) {
      // Remove
      await db.query('DELETE FROM favorites WHERE user_id = $1 AND property_id = $2', [userId, propertyId]);
      res.json({ success: true, data: { action: 'removed', property_id: propertyId } });
    } else {
      // Add
      await db.query('INSERT INTO favorites (user_id, property_id) VALUES ($1, $2)', [userId, propertyId]);

      // Notify the property owner
      db.query(
        `SELECT p.owner_id, p.title, u.name FROM properties p, users u WHERE p.id = $1 AND u.id = $2 AND p.owner_id != $2`,
        [propertyId, userId]
      ).then(result => {
        if (result.rows.length > 0) {
          const { owner_id, title, name } = result.rows[0];
          db.query(
            'INSERT INTO notifications (user_id, type, title, title_ar, message, message_ar, link) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [owner_id, 'favorite', name + ' saved your listing', name + ' حفظ عقارك', 'Someone saved "' + title + '" to their favorites.', 'شخص حفظ "' + title + '" في المفضلة.', '/myown']
          );
        }
      }).catch(err => console.error('Failed to create favorite notification:', err));

      res.json({ success: true, data: { action: 'added', property_id: propertyId } });
    }
  } catch (err) {
    console.error('Error in toggleFavorite:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get user notifications
// @route   GET /api/settings/notifications
const getNotifications = async (req, res) => {
  try {
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 30));
    const [result, unreadResult] = await Promise.all([
      db.query(
        'SELECT id, type, title, title_ar, message, message_ar, is_read, link, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [req.user.id, limit]
      ),
      db.query(
        'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
        [req.user.id]
      ),
    ]);
    const unreadCount = parseInt(unreadResult.rows[0].count);
    res.json({ success: true, data: { notifications: result.rows, unread_count: unreadCount } });
  } catch (err) {
    console.error('Error in getNotifications:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Mark notification(s) as read
// @route   PATCH /api/settings/notifications/read
const markNotificationsRead = async (req, res) => {
  try {
    const ids = req.body?.ids; // array of IDs, or "all"
    if (!ids || (!Array.isArray(ids) && ids !== 'all')) {
      return res.status(400).json({ success: false, error: 'ids is required and must be an array of notification IDs or "all"' });
    }
    if (ids === 'all') {
      await db.query('UPDATE notifications SET is_read = true WHERE user_id = $1', [req.user.id]);
    } else if (Array.isArray(ids)) {
      await db.query('UPDATE notifications SET is_read = true WHERE user_id = $1 AND id = ANY($2)', [req.user.id, ids]);
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Error in markNotificationsRead:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM notifications WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Error in deleteNotification:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = { getSettings, updateSettings, updateProfile, changePassword, updatePreferences, getFavorites, toggleFavorite, getNotifications, markNotificationsRead, deleteNotification };
