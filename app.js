require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const methodOverride = require('method-override');
const path = require('path');
const Expense = require('./models/Expense');
const { ensureAuthenticated } = require('./middleware/auth');

// Initialize app
const app = express();

// Database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Passport config
require('./config/passport')(passport);

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false
  })
);
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

// Global variables
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.user || null;
  next();
});

// Routes
app.use('/', require('./routes/authRoutes'));
app.use('/expenses', require('./routes/expenseRoutes'));

// Dashboard route
app.get('/dashboard', ensureAuthenticated, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(5);
    const totalExpenses = await Expense.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const categoryStats = await Expense.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } }
    ]);

    res.render('dashboard', {
      user: req.user,
      expenses,
      total: totalExpenses[0]?.total || 0,
      categoryStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Download expenses
app.get('/download-expenses', ensureAuthenticated, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ date: -1 });
    const totalExpenses = await Expense.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const categoryStats = await Expense.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } }
    ]);

    let csvContent = "Description,Amount,Category,Date\n";
    expenses.forEach(expense => {
      csvContent += `${expense.description},${expense.amount},${expense.category},${expense.date.toISOString().split('T')[0]}\n`;
    });

    csvContent += "\n\nStatistics\n";
    csvContent += `Total Expenses,${totalExpenses[0]?.total || 0}\n\n`;
    csvContent += "Category,Total\n";
    categoryStats.forEach(stat => {
      csvContent += `${stat._id},${stat.total}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
    res.status(200).end(csvContent);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Server startup
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';
const PROTOCOL = process.env.PROTOCOL || 'http';

app.listen(PORT, HOST, () => {
  const fullUrl = `${PROTOCOL}://${HOST}:${PORT}`;
  console.log(`
  ========================================
   Expense Manager Server Running!
  ========================================
  Local: ${fullUrl}
  Dashboard: ${fullUrl}/dashboard
  API Docs: ${fullUrl}/api-docs

  MongoDB: ${process.env.MONGODB_URI || 'Not configured'}
  ========================================
  `);
});

// Error handling
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
