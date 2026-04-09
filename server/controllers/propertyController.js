const db = require('../config/db');

// @desc    Get all properties (paginated)
// @route   GET /api/properties?page=1&limit=50
const getProperties = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const offset = (page - 1) * limit;

    const [countResult, result] = await Promise.all([
      db.query('SELECT COUNT(*) FROM properties'),
      db.query(
        `SELECT id, title, description, property_type, price_per_night, max_guests,
                bedrooms, location_city, status, owner_id, image_url, created_at
         FROM properties ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
      ),
    ]);

    const total = parseInt(countResult.rows[0].count);
    res.status(200).json({
      success: true,
      count: result.rowCount,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: result.rows,
    });
  } catch (err) {
    console.error('Error in getProperties:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Create a new property
// @route   POST /api/properties
const createProperty = async (req, res) => {
  try {
    const { title, type, price, location } = req.body;

    if (!title || !type || !price || !location) {
      return res.status(400).json({ success: false, error: 'Title, type, price, and location are required' });
    }

    // Default values for fields not yet captured in the basic modal
    const max_guests = 2;
    const bedrooms = 1;
    const status = 'Available';
    const owner_id = req.user?.id || 1;
    const image_url = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=150&q=80';
    const description = 'Newly added property from dashboard.';

    const query = `
      INSERT INTO properties (title, description, property_type, price_per_night, max_guests, bedrooms, location_city, status, owner_id, image_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;
    
    const values = [title, description, type, price, max_guests, bedrooms, location, status, owner_id, image_url];
    const result = await db.query(query, values);
    
    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error in createProperty:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = {
  getProperties,
  createProperty
};
