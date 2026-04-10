const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { moderateDescription } = require('../middleware/textModeration');
const { getProperties, getProperty, createProperty, updateProperty, getMyProperties, deleteProperty } = require('../controllers/propertyController');

router.get('/mine', protect, getMyProperties);

router.route('/')
  .get(protect, getProperties)
  .post(protect, moderateDescription, createProperty);

router.route('/:id')
  .get(protect, getProperty)
  .patch(protect, updateProperty)
  .delete(protect, deleteProperty);

module.exports = router;
