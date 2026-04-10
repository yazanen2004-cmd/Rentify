const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadSingle, uploadMultiple, uploadPropertyImages, uploadAvatar } = require('../controllers/uploadController');

router.post('/', protect, uploadSingle);
router.post('/avatar', protect, uploadAvatar);
router.post('/multiple', protect, uploadMultiple);
router.post('/property/:propertyId', protect, uploadPropertyImages);

module.exports = router;
