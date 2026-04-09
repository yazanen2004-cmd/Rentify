const db = require('../config/db');

// @desc    Global search across properties and users
// @route   GET /api/search?q=term
const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ success: true, data: { properties: [], users: [] } });
    }

    const term = `%${q.trim()}%`;

    const [properties, users] = await Promise.all([
      db.query(`
        SELECT id, title, location_city, property_type, price_per_night, status, image_url
        FROM properties
        WHERE title ILIKE $1 OR location_city ILIKE $1 OR CAST(id AS TEXT) = $2
        ORDER BY title ASC
        LIMIT 10
      `, [term, q.trim()]),
      db.query(`
        SELECT id, name, email, role
        FROM users
        WHERE name ILIKE $1 OR email ILIKE $1 OR CAST(id AS TEXT) = $2
        ORDER BY role DESC, name ASC
        LIMIT 10
      `, [term, q.trim()])
    ]);

    res.json({
      success: true,
      data: {
        properties: properties.rows,
        users: users.rows
      }
    });
  } catch (err) {
    console.error('Error in globalSearch:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = { globalSearch };
