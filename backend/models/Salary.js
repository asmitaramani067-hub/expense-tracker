const mongoose = require('mongoose');

const emiSchema = new mongoose.Schema({
  name: { type: String, required: true },
  amount: { type: Number, required: true },
});

const salarySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  month: { type: Date, required: true },
  amount: { type: Number, required: true },
  emis: { type: [emiSchema], default: [] },
}, { timestamps: true });

salarySchema.index({ userId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Salary', salarySchema);
