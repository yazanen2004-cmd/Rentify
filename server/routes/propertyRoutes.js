const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getProperties, createProperty } = require('../controllers/propertyController');

router.route('/')
  .get(protect, getProperties)
  .post(protect, createProperty);

module.exports = router;
