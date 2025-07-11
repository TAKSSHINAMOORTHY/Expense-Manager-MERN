const passport = require('passport');
const User = require('../models/User.js');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
  const { name, email, password, password2 } = req.body;
  let errors = [];

  if (!name || !email || !password || !password2) {
    errors.push({ msg: 'Please fill in all fields' });
  }

  if (password !== password2) {
    errors.push({ msg: 'Passwords do not match' });
  }

  if (password.length < 6) {
    errors.push({ msg: 'Password should be at least 6 characters' });
  }

  if (errors.length > 0) {
    return res.render('auth/register', {
      errors,
      name,
      email,
      password,
      password2
    });
  }

  try {
    const user = await User.findOne({ email });
    if (user) {
      errors.push({ msg: 'Email is already registered' });
      return res.render('auth/register', {
        errors,
        name,
        email,
        password,
        password2
      });
    }

    const newUser = new User({
      name,
      email,
      password
    });

    await newUser.save();
    req.flash('success_msg', 'You are now registered and can log in');
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.login = (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
  })(req, res, next);
};

exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      console.error('Logout error:', err);
      req.flash('error_msg', 'Error occurred during logout');
      return next(err);
    }
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destruction error:', err);
        return next(err);
      }
      res.clearCookie('connect.sid');
      req.flash('success_msg', 'You are successfully logged out');
      res.redirect('/login');
    });
  });
};
