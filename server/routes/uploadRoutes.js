const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadSingle, uploadMultiple, uploadPropertyImages } = require('../controllers/uploadController');

router.post('/', protect, uploadSingle);
router.post('/multiple', protect, uploadMultiple);
router.post('/property/:propertyId', protect, uploadPropertyImages);

module.exports = router;
