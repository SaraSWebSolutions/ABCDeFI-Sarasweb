const express = require('express');
const router = express.Router();
const adminOnly = require('../../../middleware/adminMiddleware');
const controller = require('./userManagement.controller');

router.use(adminOnly);
router.get('/', controller.listUsers);
router.patch('/:id', controller.updateUser);
router.post('/:id/reset-password', controller.resetPassword);
router.delete('/:id', controller.deleteUser);

module.exports = router;
