const Budget = require('../models/budgetModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.getMyBudget = catchAsync(async (req, res, next) => {
  const budget = await Budget.findOne({ user: req.user._id });

  if (!budget) {
    return next(new AppError('No budget set for this user', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { budget },
  });
});

exports.updateMyBudget = catchAsync(async (req, res, next) => {
  if (
    (req.body.amount && typeof req.body.amount !== 'number') ||
    (req.body.openingBalance && typeof req.body.openingBalance !== 'number')
  ) {
    return next(
      new AppError('Budget and opening balance must be numbers', 400)
    );
  }

  const budget = await Budget.findOneAndUpdate(
    { user: req.user._id },
    { amount: req.body.amount, openingBalance: req.body.openingBalance },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json({
    status: 'success',
    data: { budget },
  });
});
