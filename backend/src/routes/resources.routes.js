const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const resourceController = require('../controllers/resource.controller');

const router = express.Router();

router.get('/', authenticate, resourceController.getResources);
router.post('/', authenticate, resourceController.createResource);

module.exports = router;
