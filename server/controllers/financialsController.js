const db = require('../config/db');

let financialsCache = null;
let financialsCacheTime = 0;
const FINANCIALS_CACHE_TTL = 60_000;

// @desc    Get financial overview data (property-based)
// @route   GET /api/financials
const getFinancials = async (req, res) => {
  try {
    const now = Date.now();
    if (financialsCache && (now - financialsCacheTime) < FINANCIALS_CACHE_TTL) {
      return res.json({ success: true, data: financialsCache });
    }

    const [aggregates, byType, byStatus, byCity, topProperties, propertyList, commissionRate] = await Promise.all([
      db.query(`
        SELECT
          COUNT(*) AS total_properties,
          COALESCE(SUM(price_per_night), 0) AS total_listing_value,
          COALESCE(ROUND(AVG(price_per_night), 2), 0) AS avg_price,
          COALESCE(MAX(price_per_night), 0) AS max_price,
          COALESCE(MIN(price_per_night), 0) AS min_price,
          COUNT(*) FILTER (WHERE status = 'Rented') AS rented_count,
          COALESCE(SUM(price_per_night) FILTER (WHERE status = 'Rented'), 0) AS rented_value
        FROM properties
      `),
      db.query(`
        SELECT property_type AS name,
               COUNT(*) AS count,
               COALESCE(SUM(price_per_night), 0) AS total_value,
               COALESCE(ROUND(AVG(price_per_night), 2), 0) AS avg_value
        FROM properties
        GROUP BY property_type
        ORDER BY total_value DESC
      `),
      db.query(`
        SELECT status,
               COUNT(*) AS count,
               COALESCE(SUM(price_per_night), 0) AS total_value
        FROM properties
        GROUP BY status
        ORDER BY total_value DESC
      `),
      db.query(`
        SELECT location_city AS city,
               COUNT(*) AS count,
               COALESCE(SUM(price_per_night), 0) AS total_value,
               COALESCE(ROUND(AVG(price_per_night), 2), 0) AS avg_value
        FROM properties
        GROUP BY location_city
        ORDER BY total_value DESC
        LIMIT 10
      `),
      db.query(`
        SELECT p.id, p.title, p.location_city, p.price_per_night, p.property_type,
               p.status, p.image_url, p.owner_id, p.created_at, u.name AS owner_name
        FROM properties p
        LEFT JOIN users u ON u.id = p.owner_id
        ORDER BY p.price_per_night DESC
        LIMIT 20
      `),
      db.query(`
        SELECT p.id, p.title, p.location_city, p.price_per_night, p.property_type,
               p.status, p.image_url, p.owner_id, p.created_at, u.name AS owner_name
        FROM properties p
        LEFT JOIN users u ON u.id = p.owner_id
        ORDER BY p.created_at DESC
      `),
      db.query('SELECT platform_commission FROM system_settings LIMIT 1'),
    ]);

    const agg = aggregates.rows[0];
    const rate = commissionRate.rows[0]?.platform_commission || 12.50;

    const data = {
      totalListingValue: parseFloat(agg.total_listing_value),
      avgPrice: parseFloat(agg.avg_price),
      maxPrice: parseFloat(agg.max_price),
      minPrice: parseFloat(agg.min_price),
      totalProperties: parseInt(agg.total_properties),
      rentedCount: parseInt(agg.rented_count),
      rentedValue: parseFloat(agg.rented_value),
      estimatedRevenue: parseFloat(agg.rented_value) * 30,
      commissionRate: rate,
      estimatedCommission: parseFloat(agg.rented_value) * 30 * (rate / 100),
      byType: byType.rows.map(r => ({
        name: r.name,
        count: parseInt(r.count),
        value: parseFloat(r.total_value),
        avg: parseFloat(r.avg_value),
      })),
      byStatus: byStatus.rows.map(r => ({
        name: r.status,
        count: parseInt(r.count),
        value: parseFloat(r.total_value),
      })),
      byCity: byCity.rows.map(r => ({
        name: r.city,
        count: parseInt(r.count),
        value: parseFloat(r.total_value),
        avg: parseFloat(r.avg_value),
      })),
      topProperties: topProperties.rows,
      propertyList: propertyList.rows,
    };

    financialsCache = data;
    financialsCacheTime = now;

    res.json({ success: true, data });
  } catch (err) {
    console.error('Error in getFinancials:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = { getFinancials };
