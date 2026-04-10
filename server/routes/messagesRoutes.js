const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getConversations, getThread, sendMessage, markAsRead, reportMessage, getReports, updateReportStatus, deleteReportedMessage, banReportedUser, warnReportedUser, deleteConversation } = require('../controllers/messagesController');

router.get('/', protect, getConversations);
router.post('/', protect, sendMessage);
router.post('/report', protect, reportMessage);
router.get('/reports', protect, getReports);
router.patch('/reports/:id', protect, updateReportStatus);
router.delete('/reports/:id/message', protect, deleteReportedMessage);
router.post('/reports/:id/ban', protect, banReportedUser);
router.post('/reports/:id/warn', protect, warnReportedUser);
router.get('/:partnerId', protect, getThread);
router.delete('/:partnerId', protect, deleteConversation);
router.patch('/read/:partnerId', protect, markAsRead);

module.exports = router;
