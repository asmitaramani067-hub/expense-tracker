const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const auth = require('../middleware/auth');

router.use(auth);

function som() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

// helper — always use ObjectId in aggregation $match
function uid(req) {
  return new mongoose.Types.ObjectId(req.userId);
}

// GET /api/summary/weekly
router.get('/weekly', async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const data = await Expense.aggregate([
      { $match: { userId: uid(req), date: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, total: { $sum: '$amount' } } },
      { $sort: { _id: 1 } },
    ]);

    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const found = data.find((x) => x._id === key);
      result.push({ date: key, day: d.toLocaleDateString('en-US', { weekday: 'short' }), total: found ? found.total : 0 });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/summary/monthly
router.get('/monthly', async (req, res) => {
  try {
    const result = await Expense.aggregate([
      { $match: { userId: uid(req), date: { $gte: som() } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    res.json({ total: result[0]?.total || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/summary/category
router.get('/category', async (req, res) => {
  try {
    const data = await Expense.aggregate([
      { $match: { userId: uid(req), date: { $gte: som() } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);
    res.json(data.map((d) => ({ category: d._id, total: d.total })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/summary/insights
router.get('/insights', async (req, res) => {
  try {
    const startOfMonth = som();
    const startOfLastMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() - 1, 1);
    const endOfLastMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth(), 0);

    const u = uid(req);
    const [categoryData, dayData, thisMonthTotal, lastMonthTotal] = await Promise.all([
      Expense.aggregate([
        { $match: { userId: u, date: { $gte: startOfMonth } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }, { $limit: 1 },
      ]),
      Expense.aggregate([
        { $match: { userId: u, date: { $gte: startOfMonth } } },
        { $group: { _id: { $dayOfWeek: '$date' }, total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }, { $limit: 1 },
      ]),
      Expense.aggregate([
        { $match: { userId: u, date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate([
        { $match: { userId: u, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    const days = ['', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const insights = [];
    if (categoryData[0]) insights.push(`You spent most on ${categoryData[0]._id} this month`);
    if (dayData[0]) insights.push(`${days[dayData[0]._id]} is your highest spending day`);
    const thisTotal = thisMonthTotal[0]?.total || 0;
    const lastTotal = lastMonthTotal[0]?.total || 0;
    if (lastTotal > 0) {
      if (thisTotal > lastTotal) {
        insights.push(`You are spending ${Math.round(((thisTotal - lastTotal) / lastTotal) * 100)}% more than last month`);
      } else {
        insights.push(`Great! You are spending ${Math.round(((lastTotal - thisTotal) / lastTotal) * 100)}% less than last month`);
      }
    }
    res.json({ insights });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/summary/budget
router.get('/budget', async (req, res) => {
  try {
    const budget = await Budget.findOne({ userId: uid(req), month: som() });
    const result = await Expense.aggregate([
      { $match: { userId: uid(req), date: { $gte: som() } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    res.json({ limit: budget?.limit || 0, spent: result[0]?.total || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/summary/budget
router.post('/budget', async (req, res) => {
  try {
    const { limit } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { userId: uid(req), month: som() },
      { limit: parseFloat(limit) },
      { upsert: true, new: true }
    );
    res.json(budget);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
