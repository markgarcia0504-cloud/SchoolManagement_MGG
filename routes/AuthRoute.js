const express = require('express');
const { register, login, me, logout, listUsers, authenticate } = require('../controllers/authController');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/users', authenticate, listUsers);
router.get('/me', authenticate, me);
router.post('/logout', logout);

module.exports = router;
