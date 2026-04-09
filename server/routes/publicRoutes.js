const express = require('express');
const router = express.Router();
const { getPublicProperties, getPublicPropertyById, getPublicCities, getPublicHost } = require('../controllers/publicController');

router.get('/properties', getPublicProperties);
router.get('/properties/:id', getPublicPropertyById);
router.get('/cities', getPublicCities);
router.get('/hosts/:id', getPublicHost);

module.exports = router;
