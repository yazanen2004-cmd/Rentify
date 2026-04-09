const db = require('../config/db');

// Simple in-memory cache for financials
let financialsCache = null;
let financialsCacheTime = 0;
const FINANCIALS_CACHE_TTL = 60_000; // 1 minute

// @desc    Get financial overview data
// @route   GET /api/financials
const getFinancials = async (req, res) => {
  try {
    const now = Date.now();
    if (financialsCache && (now - financialsCacheTime) < FINANCIALS_CACHE_TTL) {
      return res.json({ success: true, data: financialsCache });
    }

    // Combine 3 aggregation queries into 1
    const [aggregates, monthlyRevenue, recentTransactions, commissionRate] = await Promise.all([
      db.query(`
        SELECT
          COALESCE(SUM(CASE WHEN type = 'booking_payment' AND status = 'success' THEN amount ELSE 0 END), 0) AS gross_volume,
          COALESCE(SUM(CASE WHEN type = 'platform_commission' AND status = 'success' THEN amount ELSE 0 END), 0) AS platform_commission,
          COALESCE(SUM(CASE WHEN type = 'owner_payout' AND status = 'success' THEN amount ELSE 0 END), 0) AS owner_payouts
        FROM transactions
      `),
      db.query(`
        SELECT
          TO_CHAR(t.created_at, 'Mon') AS month,
          EXTRACT(MONTH FROM t.created_at) AS month_num,
          COALESCE(SUM(CASE WHEN t.type = 'booking_payment' AND t.status = 'success' THEN t.amount ELSE 0 END), 0) AS revenue,
          COALESCE(SUM(CASE WHEN t.type = 'platform_commission' THEN t.amount ELSE 0 END), 0) AS commission
        FROM transactions t
        GROUP BY TO_CHAR(t.created_at, 'Mon'), EXTRACT(MONTH FROM t.created_at)
        ORDER BY month_num
      `),
      db.query(`
        SELECT t.id, t.type, t.amount, t.recipient_name, t.status, t.payment_method, t.created_at,
               t.reservation_id
        FROM transactions t
        ORDER BY t.created_at DESC
        LIMIT 50
      `),
      db.query('SELECT platform_commission FROM system_settings LIMIT 1'),
    ]);

    const agg = aggregates.rows[0];

    const data = {
      grossVolume: parseFloat(agg.gross_volume),
      platformCommission: parseFloat(agg.platform_commission),
      ownerPayouts: parseFloat(agg.owner_payouts),
      commissionRate: commissionRate.rows[0]?.platform_commission || 12.50,
      monthlyRevenue: monthlyRevenue.rows.map(r => ({
        name: r.month,
        revenue: parseFloat(r.revenue),
        commission: parseFloat(r.commission),
      })),
      recentTransactions: recentTransactions.rows,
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
