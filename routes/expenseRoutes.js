const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { ensureAuthenticated } = require('../middleware/auth');

// All expense routes
router.get('/', ensureAuthenticated, expenseController.getExpenses);
router.get('/add', ensureAuthenticated, expenseController.showAddForm);
router.post('/add', ensureAuthenticated, expenseController.addExpense);
router.get('/edit/:id', ensureAuthenticated, expenseController.editExpense);
router.put('/:id', ensureAuthenticated, expenseController.updateExpense);
router.delete('/:id', ensureAuthenticated, expenseController.deleteExpense);

module.exports = router;
