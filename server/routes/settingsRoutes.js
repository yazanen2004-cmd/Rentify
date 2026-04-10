const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getSettings, updateSettings, updateProfile, changePassword, updatePreferences, getFavorites, toggleFavorite, getNotifications, markNotificationsRead, deleteNotification } = require('../controllers/settingsController');

router.get('/', protect, getSettings);
router.patch('/', protect, updateSettings);
router.patch('/profile', protect, updateProfile);
router.patch('/password', protect, changePassword);
router.patch('/preferences', protect, updatePreferences);
router.get('/favorites', protect, getFavorites);
router.post('/favorites/:propertyId', protect, toggleFavorite);
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/read', protect, markNotificationsRead);
router.delete('/notifications/:id', protect, deleteNotification);

module.exports = router;
