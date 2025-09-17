const Transaction = require('../models/transactionModel');
const Budget = require('../models/budgetModel');
const factory = require('./handlerFactory');
const catchAsync = require('../utils/catchAsync');
const moment = require('moment');

const allowedUpdateFields = [
  'account',
  'amount',
  'currency',
  'category',
  'subCategory',
  'date',
  'isRecurring',
  'recurrence',
];

exports.getStats = catchAsync(async (req, res, next) => {
  const stats = await Transaction.aggregate([
    { $match: { user: req.user._id, isDeleted: false } },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
        },
        totalExpense: {
          $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
        },
      },
    },
  ]);

  const totalIncome = stats[0]?.totalIncome || 0;
  const totalExpense = stats[0]?.totalExpense || 0;

  const budgetDoc = await Budget.findOne({ user: req.user._id });
  const budget = budgetDoc ? budgetDoc.amount : 0;
  const openingBalance = budgetDoc ? budgetDoc.openingBalance : 0;

  const totalBalance = openingBalance + totalIncome - totalExpense;

  let progress = 0;
  if (budget > 0) {
    progress = ((totalExpense / budget) * 100).toFixed(2);
  }

  const overBudget = budget > 0 && totalExpense > budget;

  res.status(200).json({
    status: 'success',
    data: {
      totalBalance: Number(totalBalance.toFixed(2)),
      totalIncome: Number(totalIncome.toFixed(2)),
      totalExpense: Number(totalExpense.toFixed(2)),
      budget,
      openingBalance,
      progress: `${progress}%`,
      overBudget,
    },
  });
});

exports.getGroupedByPeriod = async (req, res, next) => {
  try {
    const { period, type } = req.query;

    let matchStage = { user: req.user._id, isDeleted: false };
    if (type && ['income', 'expense'].includes(type)) {
      matchStage.type = type;
    }

    let grouped;

    if (period === 'weekly') {
      grouped = await Transaction.aggregate([
        { $match: matchStage },
        {
          $addFields: {
            year: { $year: '$date' },
            isoWeek: { $isoWeek: '$date' },
          },
        },
        {
          $group: {
            _id: { year: '$year', week: '$isoWeek' },
            minDate: { $min: '$date' },
            totalIncome: {
              $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
            },
            totalExpense: {
              $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
            },
            transactions: { $push: '$$ROOT' },
          },
        },
        { $sort: { '_id.year': -1, '_id.week': 1 } },
      ]);
    } else {
      let dateFormat = period === 'daily' ? '%Y-%m-%d' : '%B %Y';
      grouped = await Transaction.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$date' } },
            minDate: { $min: '$date' },
            totalIncome: {
              $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
            },
            totalExpense: {
              $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
            },
            transactions: { $push: '$$ROOT' },
          },
        },
        { $sort: { minDate: -1 } },
      ]);
    }

    const formatted = grouped.map((g) => {
      let label;
      if (period === 'daily') {
        label = g._id;
      } else if (period === 'weekly') {
        const monthName = moment(g.minDate).format('MMMM YYYY');
        label = `Week ${g._id.week} of ${monthName}`;
      } else {
        label = moment(g.minDate).format('MMMM YYYY');
      }

      return {
        label,
        totalIncome: g.totalIncome,
        totalExpense: -Math.abs(g.totalExpense),
        totalBalance: g.totalIncome - g.totalExpense,
        transactions: g.transactions.map((t) => ({
          ...t,
          amount: t.type === 'expense' ? -Math.abs(t.amount) : t.amount,
          label: `${t.category} - ${moment(t.date).format('HH:mm - MMMM DD')}`,
          subCategory: t.subCategory || 'General',
        })),
      };
    });

    res.status(200).json({
      status: 'success',
      results: formatted.length,
      data: { grouped: formatted },
    });
  } catch (err) {
    next(err);
  }
};
exports.getLastWeekSummary = async (req, res, next) => {
  try {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const summary = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          isDeleted: false,
          date: { $gte: oneWeekAgo },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          type: { $first: '$type' },
        },
      },
    ]);

    let result = { revenueLastWeek: 0 };

    summary.forEach((s) => {
      if (s.type === 'income') {
        result.revenueLastWeek += s.total;
      } else if (s.type === 'expense') {
        const key = `${s._id.toLowerCase()}LastWeek`;
        result[key] = -Math.abs(s.total);
      }
    });

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

exports.createTransaction = factory.createOne(Transaction);
exports.getAllTransactions = factory.getAll(Transaction);
exports.getTransaction = factory.getOne(Transaction);
exports.updateTransaction = factory.updateOne(Transaction, allowedUpdateFields);
exports.deleteTransaction = factory.deleteOne(Transaction);
exports.restoreTransaction = factory.restoreOne(Transaction);
