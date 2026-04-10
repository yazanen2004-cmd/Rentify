const db = require('../config/db');

// @desc    Get all properties for the public website (with images + host info)
// @route   GET /api/public/properties
const getPublicProperties = async (req, res) => {
  try {
    const { city, type, minPrice, maxPrice, limit: rawLimit } = req.query;
    const limit = Math.min(200, Math.max(1, parseInt(rawLimit) || 100));

    let query = `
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
          (SELECT ROUND(AVG(r.rating), 2)
           FROM reviews r WHERE r.property_id = p.id),
          0
        ) AS avg_rating,
        COALESCE(
          (SELECT COUNT(*)
           FROM reviews r WHERE r.property_id = p.id),
          0
        ) AS review_count
      FROM properties p
      WHERE p.status = 'Available'
    `;

    const params = [];
    let paramIndex = 1;

    if (city) {
      query += ` AND p.location_city ILIKE $${paramIndex}`;
      params.push(`%${city}%`);
      paramIndex++;
    }

    if (type) {
      query += ` AND p.property_type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    if (minPrice) {
      query += ` AND p.price_per_night >= $${paramIndex}`;
      params.push(minPrice);
      paramIndex++;
    }

    if (maxPrice) {
      query += ` AND p.price_per_night <= $${paramIndex}`;
      params.push(maxPrice);
      paramIndex++;
    }

    query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const result = await db.query(query, params);

    res.json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (err) {
    console.error('Error in getPublicProperties:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get a single property by ID with full details
// @route   GET /api/public/properties/:id
const getPublicPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT
        p.*,
        u.name AS owner_name,
        u.avatar_url AS owner_avatar,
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
        ) AS review_count,
        COALESCE(
          (SELECT json_agg(json_build_object(
            'id', r.id, 'rating', r.rating, 'comment', r.comment,
            'created_at', r.created_at, 'user_name', uu.name
          ) ORDER BY r.created_at DESC)
           FROM reviews r JOIN users uu ON r.user_id = uu.id
           WHERE r.property_id = p.id),
          '[]'::json
        ) AS reviews,
        COALESCE(
          (SELECT json_agg(a.name)
           FROM property_amenities pa JOIN amenities a ON pa.amenity_id = a.id
           WHERE pa.property_id = p.id),
          '[]'::json
        ) AS amenities
      FROM properties p
      LEFT JOIN users u ON p.owner_id = u.id
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in getPublicPropertyById:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get all cities with hero images and property counts
// @route   GET /api/public/cities
const getPublicCities = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        c.name, c.name_ar, c.hero_image, c.landmarks,
        COUNT(p.id) AS property_count
      FROM cities c
      LEFT JOIN properties p ON p.location_city ILIKE c.name AND p.status = 'Available'
      GROUP BY c.id
      ORDER BY property_count DESC, c.name
    `);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error in getPublicCities:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get a host (property owner) by user ID with their properties
// @route   GET /api/public/hosts/:id
const getPublicHost = async (req, res) => {
  try {
    const { id } = req.params;

    // Get user info
    const userResult = await db.query(`
      SELECT u.id, u.name, u.email, u.phone, u.avatar_url, u.is_verified, u.created_at,
             h.bio, h.bio_ar, h.response_rate, h.response_time, h.response_time_ar,
             h.languages, h.languages_ar, h.is_superhost, h.years_hosting
      FROM users u
      LEFT JOIN hosts h ON h.user_id = u.id
      WHERE u.id = $1
    `, [id]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Host not found' });
    }

    const host = userResult.rows[0];

    // Get their properties
    const propsResult = await db.query(`
      SELECT p.*,
        COALESCE((SELECT ROUND(AVG(r.rating), 2) FROM reviews r WHERE r.property_id = p.id), 0) AS avg_rating,
        COALESCE((SELECT COUNT(*) FROM reviews r WHERE r.property_id = p.id), 0) AS review_count
      FROM properties p
      WHERE p.owner_id = $1 AND p.status = 'Available'
      ORDER BY p.created_at DESC
    `, [id]);

    res.json({
      success: true,
      data: {
        host,
        properties: propsResult.rows,
      },
    });
  } catch (err) {
    console.error('Error in getPublicHost:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = { getPublicProperties, getPublicPropertyById, getPublicCities, getPublicHost };
