const express = require('express');
const router = express.Router();
const { register, login, dashboard } = require('./admin.controller');
const adminOnly = require('../../../middleware/adminMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/dashboard', adminOnly, dashboard);

module.exports = router;
