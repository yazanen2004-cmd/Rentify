const db = require('../config/db');

// @desc    Get all reservations with joins (paginated)
// @route   GET /api/reservations?page=1&limit=50
const getReservations = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const offset = (page - 1) * limit;

    const [countResult, result] = await Promise.all([
      db.query('SELECT COUNT(*) FROM reservations'),
      db.query(`
        SELECT
          r.id, r.check_in, r.check_out, r.total_price, r.commission_fee,
          r.status, r.created_at,
          u.id AS user_id, u.name AS user_name, u.email AS user_email,
          p.id AS property_id, p.title AS property_title, p.image_url AS property_image,
          p.location_city
        FROM reservations r
        JOIN users u ON r.user_id = u.id
        JOIN properties p ON r.property_id = p.id
        ORDER BY r.created_at DESC
        LIMIT $1 OFFSET $2
      `, [limit, offset]),
    ]);

    const total = parseInt(countResult.rows[0].count);
    res.json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: result.rows,
    });
  } catch (err) {
    console.error('Error in getReservations:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Update reservation status
// @route   PATCH /api/reservations/:id
const updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const result = await db.query(
      'UPDATE reservations SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Reservation not found' });
    }

    // If confirming, ensure transaction exists
    if (status === 'Confirmed') {
      const existingTxn = await db.query(
        "SELECT id FROM transactions WHERE reservation_id = $1 AND type = 'booking_payment' AND status = 'success'",
        [id]
      );
      if (existingTxn.rows.length === 0) {
        // Update processing transaction to success
        await db.query(
          "UPDATE transactions SET status = 'success' WHERE reservation_id = $1 AND type = 'booking_payment'",
          [id]
        );
      }
    }

    // If cancelling, mark transactions as failed
    if (status === 'Cancelled') {
      await db.query(
        "UPDATE transactions SET status = 'failed' WHERE reservation_id = $1",
        [id]
      );
    }

    // Notify the guest about status change
    const reservation = result.rows[0];
    const notifTitle = {
      Confirmed: 'Booking confirmed!',
      Cancelled: 'Booking cancelled',
      Completed: 'Booking completed',
    };
    const notifTitleAr = {
      Confirmed: 'تم تأكيد الحجز!',
      Cancelled: 'تم إلغاء الحجز',
      Completed: 'تم إكمال الحجز',
    };
    if (notifTitle[status]) {
      const bookingMsg = 'Your reservation #' + id + ' has been ' + status.toLowerCase() + '.';
      db.query(
        'INSERT INTO notifications (user_id, type, title, title_ar, message, message_ar, link) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [reservation.user_id, 'booking', notifTitle[status], notifTitleAr[status], bookingMsg, bookingMsg, '/trips']
      ).catch(err => console.error('Failed to create booking notification:', err));
    }

    res.json({ success: true, data: reservation });
  } catch (err) {
    console.error('Error in updateReservationStatus:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = { getReservations, updateReservationStatus };
