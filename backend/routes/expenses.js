const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');
const { parseExpenseText } = require('../utils/parseExpense');
const { detectCategory } = require('../utils/categorize');

router.use(auth);

function uid(req) {
  return new mongoose.Types.ObjectId(req.userId);
}

// POST /api/expense
router.post('/expense', async (req, res) => {
  try {
    const { text, amount, category, note, date } = req.body;
    let expenseData;
    if (text) {
      const parsed = parseExpenseText(text);
      if (!parsed) return res.status(400).json({ error: 'Could not parse. Try "50 tea" format.' });
      expenseData = parsed;
    } else {
      if (!amount) return res.status(400).json({ error: 'Amount is required' });
      expenseData = { amount: parseFloat(amount), note: note || '', category: category || detectCategory(note) };
    }
    if (date) expenseData.date = new Date(date);
    expenseData.userId = uid(req);
    const expense = await Expense.create(expenseData);
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/expenses
router.get('/expenses', async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const filter = { userId: uid(req) };
    const expenses = await Expense.find(filter)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Expense.countDocuments(filter);
    res.json({ expenses, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/expenses/search
router.get('/expenses/search', async (req, res) => {
  try {
    const { q, category } = req.query;
    const filter = { userId: uid(req) };
    if (q) filter.note = { $regex: q, $options: 'i' };
    if (category && category !== 'All') filter.category = category;
    const expenses = await Expense.find(filter).sort({ date: -1 }).limit(100);
    res.json({ expenses });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/expense/:id
router.put('/expense/:id', async (req, res) => {
  try {
    const { amount, category, note, date } = req.body;
    const updated = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: uid(req) },
      { amount: parseFloat(amount), category, note, ...(date && { date: new Date(date) }) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/expense/:id
router.delete('/expense/:id', async (req, res) => {
  try {
    await Expense.findOneAndDelete({ _id: req.params.id, userId: uid(req) });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
