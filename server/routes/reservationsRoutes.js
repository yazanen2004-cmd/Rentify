const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getReservations, updateReservationStatus } = require('../controllers/reservationsController');

router.get('/', protect, getReservations);
router.patch('/:id', protect, updateReservationStatus);

module.exports = router;
