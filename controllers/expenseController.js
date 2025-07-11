const Expense = require('../models/Expense');

// Get all expenses
exports.getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ date: -1 });
    res.render('expenses/list', { expenses });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server Error');
    res.redirect('/dashboard');
  }
};

// Show add form
exports.showAddForm = (req, res) => {
  res.render('expenses/add', {
    categories: ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping', 'Other']
  });
};

// Add new expense
exports.addExpense = async (req, res) => {
  try {
    const { description, amount, category } = req.body;
    const newExpense = new Expense({
      description,
      amount,
      category,
      user: req.user.id
    });
    await newExpense.save();
    req.flash('success_msg', 'Expense added successfully');
    res.redirect('/expenses');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server Error');
    res.redirect('/expenses/add');
  }
};

// Show edit form
exports.editExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      req.flash('error_msg', 'Expense not found');
      return res.redirect('/expenses');
    }

    res.render('expenses/edit', {
      expense,
      categories: ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping', 'Other']
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server Error');
    res.redirect('/expenses');
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  try {
    const { description, amount, category } = req.body;

    await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { description, amount, category },
      { new: true, runValidators: true }
    );

    req.flash('success_msg', 'Expense updated successfully');
    res.redirect('/expenses');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server Error');
    res.redirect(`/expenses/edit/${req.params.id}`);
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    req.flash('success_msg', 'Expense deleted successfully');
    res.redirect('/expenses');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server Error');
    res.redirect('/expenses');
  }
};
