const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getFinancials } = require('../controllers/financialsController');

router.get('/', protect, getFinancials);

module.exports = router;
