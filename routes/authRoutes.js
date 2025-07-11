const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const passport = require('passport');

// Login Page
router.get('/login', (req, res) => {
  res.render('auth/login', {
    error: req.flash('error')
  });
});

// Register Page
router.get('/register', (req, res) => {
  res.render('auth/register', {
    errors: [],
    name: '',
    email: '',
    password: '',
    password2: ''
  });
});

// Register Handle
router.post('/register', authController.register);

// Login Handle
router.post('/login', authController.login);

// Logout Handle
router.get('/logout', authController.logout);

module.exports = router;
