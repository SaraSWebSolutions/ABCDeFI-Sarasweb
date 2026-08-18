const express = require('express');
const router = express.Router();
const adminOnly = require('../../../middleware/adminMiddleware');
const controller = require('./system.controller');
router.use(adminOnly);
router.get('/settings', controller.getSettings);
router.patch('/settings', controller.updateSettings);
router.post('/broadcast', controller.broadcast);
module.exports = router;
