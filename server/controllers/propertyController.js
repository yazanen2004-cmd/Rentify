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
        `SELECT p.id, p.title, p.description, p.property_type, p.price_per_night, p.max_guests,
                p.bedrooms, p.location_city, p.status, p.owner_id, p.image_url, p.created_at,
                u.name AS owner_name
         FROM properties p
         LEFT JOIN users u ON u.id = p.owner_id
         ORDER BY p.created_at DESC LIMIT $1 OFFSET $2`,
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
    const {
      title, type, price, location, description,
      bedrooms, bathrooms, area, rent_type,
      amenities, available_from, available_to, instant_booking,
      latitude, longitude,
      living_rooms, kitchens, balconies, floor_number, total_floors, furnished,
    } = req.body;

    if (!type || !price || !location) {
      return res.status(400).json({ success: false, error: 'Type, price, and location are required' });
    }

    const owner_id = req.user?.id || 1;

    // Check auto-approval setting
    let status = 'Available';
    try {
      const settingsResult = await db.query('SELECT auto_approve_bookings FROM system_settings LIMIT 1');
      const autoApprove = settingsResult.rows[0]?.auto_approve_bookings ?? true;
      status = autoApprove ? 'Available' : 'Pending Review';
    } catch {
      // system_settings table may not exist yet
    }

    const query = `
      INSERT INTO properties (
        title, description, property_type, price_per_night,
        bedrooms, bathrooms, area_sqm, location_city,
        rent_type, status, owner_id, image_url, latitude, longitude,
        living_rooms, kitchens, balconies, floor_number, total_floors, furnished
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
      RETURNING *;
    `;

    const values = [
      title || location,
      description || '',
      type,
      price,
      bedrooms || 1,
      bathrooms || 1,
      area || null,
      location,
      rent_type || 'monthly',
      status,
      owner_id,
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=150&q=80',
      latitude || null,
      longitude || null,
      living_rooms ?? 1,
      kitchens ?? 1,
      balconies ?? 0,
      floor_number || null,
      total_floors || null,
      furnished || null,
    ];

    const result = await db.query(query, values);
    const property = result.rows[0];

    // Link amenities if provided
    if (amenities && amenities.length > 0) {
      for (const name of amenities) {
        await db.query(
          `INSERT INTO property_amenities (property_id, amenity_id)
           SELECT $1, id FROM amenities WHERE LOWER(name) = LOWER($2)
           ON CONFLICT DO NOTHING`,
          [property.id, name]
        );
      }
    }

    res.status(201).json({
      success: true,
      data: property
    });
  } catch (err) {
    console.error('Error in createProperty:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get current user's properties
// @route   GET /api/properties/mine
const getMyProperties = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, json_agg(pi.image_url) FILTER (WHERE pi.image_url IS NOT NULL) AS images
       FROM properties p
       LEFT JOIN property_images pi ON pi.property_id = p.id
       WHERE p.owner_id = $1
       GROUP BY p.id
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error in getMyProperties:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Delete a property (admin can delete any, owner can delete own)
// @route   DELETE /api/properties/:id
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    let result;
    if (req.user.role === 'admin') {
      result = await db.query('DELETE FROM properties WHERE id = $1 RETURNING id', [id]);
    } else {
      result = await db.query(
        'DELETE FROM properties WHERE id = $1 AND owner_id = $2 RETURNING id',
        [id, req.user.id]
      );
    }
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, error: 'Property not found or not authorized' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Error in deleteProperty:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get a single property by ID
// @route   GET /api/properties/:id
const getProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT p.*, u.name AS owner_name,
              json_agg(pi.image_url) FILTER (WHERE pi.image_url IS NOT NULL) AS images
       FROM properties p
       LEFT JOIN users u ON u.id = p.owner_id
       LEFT JOIN property_images pi ON pi.property_id = p.id
       WHERE p.id = $1
       GROUP BY p.id, u.name`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in getProperty:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Update a property (admin can update any)
// @route   PATCH /api/properties/:id
const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, property_type, price_per_night, max_guests, bedrooms, location_city, status, image_url } = req.body;

    // Check ownership or admin
    const check = await db.query('SELECT owner_id FROM properties WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }
    if (req.user.role !== 'admin' && check.rows[0].owner_id !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    const result = await db.query(
      `UPDATE properties SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        property_type = COALESCE($3, property_type),
        price_per_night = COALESCE($4, price_per_night),
        max_guests = COALESCE($5, max_guests),
        bedrooms = COALESCE($6, bedrooms),
        location_city = COALESCE($7, location_city),
        status = COALESCE($8, status),
        image_url = COALESCE($9, image_url),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $10
      RETURNING *`,
      [title, description, property_type, price_per_night, max_guests, bedrooms, location_city, status, image_url || null, id]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in updateProperty:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  getMyProperties,
  deleteProperty
};
