const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  submitVerification,
  getVerificationStatus,
  getPendingVerifications,
  reviewVerification
} = require('../controllers/verificationController');

router.post('/', protect, submitVerification);
router.get('/status', protect, getVerificationStatus);
router.get('/pending', protect, getPendingVerifications);
router.patch('/:id', protect, reviewVerification);

module.exports = router;
