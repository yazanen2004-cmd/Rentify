const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { moderateDescription } = require('../middleware/textModeration');
const { getProperties, createProperty, getMyProperties, deleteProperty } = require('../controllers/propertyController');

router.get('/mine', protect, getMyProperties);
router.delete('/:id', protect, deleteProperty);

router.route('/')
  .get(protect, getProperties)
  .post(protect, moderateDescription, createProperty);

module.exports = router;
