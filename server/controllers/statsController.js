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

    // Combine aggregation queries to reduce round-trips (9 → 4)
    const [aggregates, monthlyRevenue, recentReservations, recentProperties] = await Promise.all([
      db.query(`
        SELECT
          (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'booking_payment' AND status = 'success') AS total_revenue,
          (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'platform_commission') AS platform_earnings,
          (SELECT COUNT(*) FROM reservations WHERE status IN ('Confirmed', 'Pending')) AS active_bookings,
          (SELECT COUNT(*) FROM properties) AS total_properties,
          (SELECT COUNT(*) FROM reservations WHERE status = 'Pending') AS pending_approvals,
          (SELECT COUNT(*) FILTER (WHERE status = 'Rented') FROM properties) AS status_rented,
          (SELECT COUNT(*) FILTER (WHERE status = 'Available') FROM properties) AS status_available,
          (SELECT COUNT(*) FILTER (WHERE status = 'Maintenance') FROM properties) AS status_maintenance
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
        SELECT id, title, location_city, price_per_night, status, created_at
        FROM properties ORDER BY created_at DESC LIMIT 5
      `),
    ]);

    const agg = aggregates.rows[0];

    const data = {
      totalRevenue: parseFloat(agg.total_revenue),
      platformEarnings: parseFloat(agg.platform_earnings),
      activeBookings: parseInt(agg.active_bookings),
      totalProperties: parseInt(agg.total_properties),
      pendingApprovals: parseInt(agg.pending_approvals),
      propertyStatus: {
        Rented: parseInt(agg.status_rented),
        Available: parseInt(agg.status_available),
        Maintenance: parseInt(agg.status_maintenance),
      },
      monthlyRevenue: monthlyRevenue.rows.map(r => ({
        name: r.month,
        revenue: parseFloat(r.revenue),
      })),
      recentReservations: recentReservations.rows,
      recentProperties: recentProperties.rows,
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
