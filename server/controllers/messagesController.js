const db = require('../config/db');

// @desc    Get conversations for the logged-in user
// @route   GET /api/messages
const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get conversations with latest message + unread count in a single pass
    const result = await db.query(`
      WITH latest_messages AS (
        SELECT DISTINCT ON (
          LEAST(m.sender_id, m.receiver_id),
          GREATEST(m.sender_id, m.receiver_id)
        )
          m.id, m.sender_id, m.receiver_id, m.content, m.is_read, m.created_at,
          CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END AS partner_id
        FROM messages m
        WHERE m.sender_id = $1 OR m.receiver_id = $1
        ORDER BY LEAST(m.sender_id, m.receiver_id),
                 GREATEST(m.sender_id, m.receiver_id),
                 m.created_at DESC
      ),
      unread_counts AS (
        SELECT sender_id, COUNT(*) AS cnt
        FROM messages
        WHERE receiver_id = $1 AND is_read = false
        GROUP BY sender_id
      )
      SELECT
        lm.id AS last_message_id,
        lm.content AS last_message,
        lm.sender_id AS last_sender_id,
        lm.created_at AS last_message_at,
        lm.is_read AS last_is_read,
        u.id AS partner_id,
        u.name AS partner_name,
        u.email AS partner_email,
        u.role AS partner_role,
        COALESCE(uc.cnt, 0) AS unread_count
      FROM latest_messages lm
      JOIN users u ON u.id = lm.partner_id
      LEFT JOIN unread_counts uc ON uc.sender_id = u.id
      ORDER BY lm.created_at DESC
    `, [userId]);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error in getConversations:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get messages between current user and a partner
// @route   GET /api/messages/:partnerId
const getThread = async (req, res) => {
  try {
    const userId = req.user.id;
    const partnerId = parseInt(req.params.partnerId);

    const result = await db.query(`
      SELECT m.id, m.sender_id, m.receiver_id, m.content, m.is_read, m.created_at,
             s.name AS sender_name
      FROM messages m
      JOIN users u ON u.id = $2
      JOIN users s ON s.id = m.sender_id
      WHERE (m.sender_id = $1 AND m.receiver_id = $2)
         OR (m.sender_id = $2 AND m.receiver_id = $1)
      ORDER BY m.created_at ASC
    `, [userId, partnerId]);

    // Mark received messages as read
    await db.query(
      'UPDATE messages SET is_read = true WHERE sender_id = $1 AND receiver_id = $2 AND is_read = false',
      [partnerId, userId]
    );

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error in getThread:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Send a message
// @route   POST /api/messages
const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !content?.trim()) {
      return res.status(400).json({ success: false, error: 'receiverId and content are required' });
    }

    const result = await db.query(
      'INSERT INTO messages (sender_id, receiver_id, content) VALUES ($1, $2, $3) RETURNING *',
      [senderId, receiverId, content.trim()]
    );

    // Create notification for the receiver
    const senderName = req.user.name || 'Someone';
    const preview = content.trim().length > 60 ? content.trim().substring(0, 60) + '...' : content.trim();
    db.query(
      'INSERT INTO notifications (user_id, type, title, title_ar, message, message_ar, link) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [receiverId, 'message', 'New message from ' + senderName, 'رسالة جديدة من ' + senderName, preview, preview, '/inbox']
    ).catch(err => console.error('Failed to create message notification:', err));

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in sendMessage:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Mark messages as read
// @route   PATCH /api/messages/read/:partnerId
const markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const partnerId = parseInt(req.params.partnerId);

    await db.query(
      'UPDATE messages SET is_read = true WHERE sender_id = $1 AND receiver_id = $2 AND is_read = false',
      [partnerId, userId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Error in markAsRead:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Report a message
// @route   POST /api/messages/report
const reportMessage = async (req, res) => {
  try {
    const { messageId, reason, details } = req.body;
    const reporterId = req.user.id;

    if (!messageId || !reason) {
      return res.status(400).json({ success: false, error: 'messageId and reason are required' });
    }

    const validReasons = ['spam', 'harassment', 'scam', 'inappropriate', 'other'];
    if (!validReasons.includes(reason)) {
      return res.status(400).json({ success: false, error: `Invalid reason. Must be one of: ${validReasons.join(', ')}` });
    }

    // Check message exists and user is part of the conversation
    const msgCheck = await db.query(
      'SELECT id FROM messages WHERE id = $1 AND (sender_id = $2 OR receiver_id = $2)',
      [messageId, reporterId]
    );
    if (msgCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    const result = await db.query(
      'INSERT INTO message_reports (reporter_id, message_id, reason, details) VALUES ($1, $2, $3, $4) ON CONFLICT (reporter_id, message_id) DO UPDATE SET reason = $3, details = $4 RETURNING id',
      [reporterId, messageId, reason, details || null]
    );

    res.status(201).json({ success: true, data: { report_id: result.rows[0].id } });
  } catch (err) {
    console.error('Error in reportMessage:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get all message reports (admin)
// @route   GET /api/messages/reports
const getReports = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
    const status = req.query.status; // pending, reviewed, dismissed
    const offset = (page - 1) * limit;

    let countQuery = 'SELECT COUNT(*) FROM message_reports';
    let query = `
      SELECT mr.id, mr.reason, mr.details, mr.status, mr.created_at,
             m.content AS message_content, m.created_at AS message_date,
             reporter.id AS reporter_id, reporter.name AS reporter_name, reporter.email AS reporter_email,
             sender.id AS sender_id, sender.name AS sender_name, sender.email AS sender_email
      FROM message_reports mr
      JOIN messages m ON m.id = mr.message_id
      JOIN users reporter ON reporter.id = mr.reporter_id
      JOIN users sender ON sender.id = m.sender_id
    `;

    const params = [];
    if (status) {
      query += ' WHERE mr.status = $1';
      countQuery += ' WHERE status = $1';
      params.push(status);
    }

    const countParams = [...params];
    query += ` ORDER BY mr.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [countResult, result] = await Promise.all([
      db.query(countQuery, countParams),
      db.query(query, params),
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
    console.error('Error in getReports:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Update report status (admin)
// @route   PATCH /api/messages/reports/:id
const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ['pending', 'reviewed', 'dismissed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Must be: ${validStatuses.join(', ')}` });
    }
    const result = await db.query(
      'UPDATE message_reports SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error in updateReportStatus:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Delete a reported message (admin)
// @route   DELETE /api/messages/reports/:id/message
const deleteReportedMessage = async (req, res) => {
  try {
    const { id } = req.params;
    // Get the message ID from the report
    const report = await db.query('SELECT message_id FROM message_reports WHERE id = $1', [id]);
    if (report.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    const messageId = report.rows[0].message_id;
    // Delete the message
    await db.query('DELETE FROM messages WHERE id = $1', [messageId]);
    // Mark report as reviewed
    await db.query("UPDATE message_reports SET status = 'reviewed' WHERE id = $1", [id]);
    res.json({ success: true, data: { action: 'message_deleted', message_id: messageId } });
  } catch (err) {
    console.error('Error in deleteReportedMessage:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Ban the sender of a reported message (admin)
// @route   POST /api/messages/reports/:id/ban
const banReportedUser = async (req, res) => {
  try {
    const { id } = req.params;
    const reason = req.body?.reason;
    // Get sender from report
    const report = await db.query(
      `SELECT mr.message_id, m.sender_id, u.name, u.email, u.is_banned
       FROM message_reports mr
       JOIN messages m ON m.id = mr.message_id
       JOIN users u ON u.id = m.sender_id
       WHERE mr.id = $1`, [id]
    );
    if (report.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    const sender = report.rows[0];
    if (sender.is_banned) {
      return res.json({ success: true, data: { action: 'already_banned', user_id: sender.sender_id, name: sender.name } });
    }
    // Ban the user
    await db.query(
      'UPDATE users SET is_banned = true, ban_reason = $1, banned_at = NOW() WHERE id = $2',
      [reason || 'Violated Terms of Service', sender.sender_id]
    );
    // Mark report as reviewed
    await db.query("UPDATE message_reports SET status = 'reviewed' WHERE id = $1", [id]);
    res.json({ success: true, data: { action: 'user_banned', user_id: sender.sender_id, name: sender.name, email: sender.email } });
  } catch (err) {
    console.error('Error in banReportedUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Warn user (send system notification)
// @route   POST /api/messages/reports/:id/warn
const warnReportedUser = async (req, res) => {
  try {
    const { id } = req.params;
    const message = req.body?.message;
    // Get sender from report
    const report = await db.query(
      `SELECT m.sender_id, u.name FROM message_reports mr
       JOIN messages m ON m.id = mr.message_id
       JOIN users u ON u.id = m.sender_id
       WHERE mr.id = $1`, [id]
    );
    if (report.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    const senderId = report.rows[0].sender_id;
    const warningMsg = message || 'Your message has been flagged for violating our community guidelines. Repeated violations may result in account suspension.';
    // Create notification for the user
    await db.query(
      'INSERT INTO notifications (user_id, type, title, title_ar, message, message_ar, link) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [senderId, 'system', 'Warning from Rentify', 'تحذير من رنتيفاي', warningMsg, warningMsg, '/inbox']
    );
    // Mark report as reviewed
    await db.query("UPDATE message_reports SET status = 'reviewed' WHERE id = $1", [id]);
    res.json({ success: true, data: { action: 'user_warned', user_id: senderId, name: report.rows[0].name } });
  } catch (err) {
    console.error('Error in warnReportedUser:', err.message, err.stack);
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Delete a conversation (all messages between user and partner)
// @route   DELETE /api/messages/:partnerId
const deleteConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const partnerId = parseInt(req.params.partnerId);
    if (isNaN(partnerId)) {
      return res.status(400).json({ success: false, error: 'Invalid partner ID' });
    }
    await db.query(
      'DELETE FROM messages WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)',
      [userId, partnerId]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Error in deleteConversation:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = { getConversations, getThread, sendMessage, markAsRead, reportMessage, getReports, updateReportStatus, deleteReportedMessage, banReportedUser, warnReportedUser, deleteConversation };
