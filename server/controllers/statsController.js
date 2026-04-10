const db = require('../config/db');

// Simple in-memory cache for dashboard stats
let statsCache = null;
let statsCacheTime = 0;
const STATS_CACHE_TTL = 60_000; // 1 minute

// @desc    Get dashboard overview stats
// @route   GET /api/stats/overview
const getOverview = async (req, res) => {
  try {
    const now = Date.now();
    if (statsCache && (now - statsCacheTime) < STATS_CACHE_TTL) {
      return res.json({ success: true, data: statsCache });
    }

    const [aggregates, monthlyRevenue, recentReservations, recentProperties, topProperties] = await Promise.all([
      db.query(`
        SELECT
          (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'booking_payment' AND status = 'success') AS total_revenue,
          (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'platform_commission') AS platform_earnings,
          (SELECT COUNT(*) FROM reservations WHERE status IN ('Confirmed', 'Pending')) AS active_bookings,
          (SELECT COUNT(*) FROM properties) AS total_properties,
          (SELECT COUNT(*) FROM users) AS total_users,
          (SELECT COUNT(*) FROM reservations WHERE status = 'Pending') AS pending_approvals,
          (SELECT COUNT(*) FILTER (WHERE status = 'Rented') FROM properties) AS status_rented,
          (SELECT COUNT(*) FILTER (WHERE status = 'Available') FROM properties) AS status_available,
          (SELECT COUNT(*) FILTER (WHERE status = 'Maintenance') FROM properties) AS status_maintenance,
          (SELECT COALESCE(SUM(price_per_night), 0) FROM properties) AS total_listing_value,
          (SELECT ROUND(AVG(price_per_night), 2) FROM properties) AS avg_price
      `),
      db.query(`
        SELECT
          TO_CHAR(r.check_in, 'Mon') AS month,
          EXTRACT(MONTH FROM r.check_in) AS month_num,
          COALESCE(SUM(r.total_price), 0) AS revenue
        FROM reservations r
        WHERE r.status != 'Cancelled'
        GROUP BY TO_CHAR(r.check_in, 'Mon'), EXTRACT(MONTH FROM r.check_in)
        ORDER BY month_num
      `),
      db.query(`
        SELECT r.id, r.status, r.total_price, r.created_at, r.check_in, r.check_out,
               u.name AS user_name, p.title AS property_title
        FROM reservations r
        JOIN users u ON r.user_id = u.id
        JOIN properties p ON r.property_id = p.id
        ORDER BY r.created_at DESC LIMIT 5
      `),
      db.query(`
        SELECT p.id, p.title, p.location_city, p.price_per_night, p.status, p.property_type,
               p.image_url, p.owner_id, p.created_at, u.name AS owner_name
        FROM properties p
        LEFT JOIN users u ON u.id = p.owner_id
        ORDER BY p.created_at DESC LIMIT 8
      `),
      db.query(`
        SELECT p.id, p.title, p.location_city, p.price_per_night, p.status, p.property_type,
               p.image_url, p.owner_id, u.name AS owner_name
        FROM properties p
        LEFT JOIN users u ON u.id = p.owner_id
        ORDER BY p.price_per_night DESC LIMIT 5
      `),
    ]);

    const agg = aggregates.rows[0];

    // Generate monthly listing value chart if no revenue data
    let chartData = monthlyRevenue.rows.map(r => ({
      name: r.month,
      revenue: parseFloat(r.revenue),
    }));
    if (chartData.length === 0) {
      // Show property listing value distribution by type
      const typeResult = await db.query(`
        SELECT property_type AS name, COUNT(*) AS count, COALESCE(SUM(price_per_night), 0) AS revenue
        FROM properties GROUP BY property_type ORDER BY revenue DESC
      `);
      chartData = typeResult.rows.map(r => ({ name: r.name, revenue: parseFloat(r.revenue), count: parseInt(r.count) }));
    }

    const data = {
      totalRevenue: parseFloat(agg.total_listing_value),
      platformEarnings: parseFloat(agg.avg_price),
      activeBookings: parseInt(agg.active_bookings),
      totalProperties: parseInt(agg.total_properties),
      totalUsers: parseInt(agg.total_users),
      pendingApprovals: parseInt(agg.pending_approvals),
      propertyStatus: {
        Rented: parseInt(agg.status_rented),
        Available: parseInt(agg.status_available),
        Maintenance: parseInt(agg.status_maintenance),
      },
      monthlyRevenue: chartData,
      recentReservations: recentReservations.rows,
      recentProperties: recentProperties.rows,
      topProperties: topProperties.rows,
    };

    statsCache = data;
    statsCacheTime = now;

    res.json({ success: true, data });
  } catch (err) {
    console.error('Error in getOverview:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = { getOverview };
