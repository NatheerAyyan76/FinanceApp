const Goal = require("../models/goalModel");
const factory = require("./handlerFactory");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");


exports.getGoalProgress = catchAsync(async (req, res, next) => {
  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.user.id,
    isDeleted: false,
  });

  if (!goal) {
    return next(new AppError("No goal found with that ID", 404));
  }

  const progress = goal.savedAmount / goal.targetAmount * 100;

  res.status(200).json({
    status: "success",
    data: {
      goal,
      progress: progress.toFixed(2) + "%",
    },
  });
});

exports.getAllGoalsWithProgress = catchAsync(async (req, res, next) => {
  const goals = await Goal.find({ user: req.user.id, isDeleted: false });

  const data = goals.map((g) => ({
    _id: g._id,
    title: g.title,
    targetAmount: g.targetAmount,
    savedAmount: g.savedAmount,
    progress: ((g.savedAmount / g.targetAmount) * 100).toFixed(2) + "%",
    deadline: g.deadline,
  }));

  res.status(200).json({
    status: "success",
    results: data.length,
    data,
  });
});
exports.createGoal = factory.createOne(Goal);
exports.getAllGoals = factory.getAll(Goal);
exports.getGoal = factory.getOne(Goal);
exports.updateGoal = factory.updateOne(Goal);
exports.deleteGoal = factory.deleteOne(Goal);
exports.restoreGoal = factory.restoreOne(Goal);
