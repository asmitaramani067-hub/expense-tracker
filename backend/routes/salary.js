const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Salary = require('../models/Salary');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');

router.use(auth);

function som() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function uid(req) {
  return new mongoose.Types.ObjectId(req.userId);
}

// GET /api/salary
router.get('/', async (req, res) => {
  try {
    const salary = await Salary.findOne({ userId: uid(req), month: som() });
    const result = await Expense.aggregate([
      { $match: { userId: uid(req), date: { $gte: som() } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalExpenses = result[0]?.total || 0;
    const totalEMI = (salary?.emis || []).reduce((s, e) => s + e.amount, 0);
    const salaryAmount = salary?.amount || 0;
    res.json({ salary: salaryAmount, emis: salary?.emis || [], totalEMI, totalExpenses, balance: salaryAmount - totalEMI - totalExpenses });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/salary
router.post('/', async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });
    const salary = await Salary.findOneAndUpdate(
      { userId: uid(req), month: som() },
      { amount: parseFloat(amount) },
      { upsert: true, new: true }
    );
    res.json(salary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/salary/emi
router.post('/emi', async (req, res) => {
  try {
    const { name, amount } = req.body;
    if (!name || !amount) return res.status(400).json({ error: 'Name and amount required' });
    const salary = await Salary.findOneAndUpdate(
      { userId: uid(req), month: som() },
      { $push: { emis: { name, amount: parseFloat(amount) } } },
      { upsert: true, new: true }
    );
    res.json(salary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/salary/emi/:emiId
router.delete('/emi/:emiId', async (req, res) => {
  try {
    const salary = await Salary.findOneAndUpdate(
      { userId: uid(req), month: som() },
      { $pull: { emis: { _id: req.params.emiId } } },
      { new: true }
    );
    res.json(salary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
