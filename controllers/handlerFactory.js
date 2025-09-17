const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const APIFeatures = require('../utils/apiFeatures');
const Goal = require('../models/goalModel');

exports.createOne = (Model) =>
  catchAsync(async (req, res, next) => {
    if (!req.body.user && req.user) req.body.user = req.user.id;

    if (
      Model.modelName === 'Transaction' &&
      !['income', 'expense'].includes(req.body.type)
    ) {
      return next(
        new AppError(
          "Transaction type must be either income or expense",
          400
        )
      );
    }

    const doc = await Model.create(req.body);

    if (
      Model.modelName === 'Transaction' &&
      doc.goal &&
      doc.type === 'expense'
    ) {
      await Goal.findByIdAndUpdate(doc.goal, {
        $inc: { savedAmount: doc.amount },
      });
    }

    res.status(201).json({
      status: 'success',
      data: { doc },
    });
  });

exports.updateOne = (Model, allowedFields = null) =>
  catchAsync(async (req, res, next) => {


    let filteredBody = req.body;
    if (allowedFields) {
      filteredBody = {};
      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          filteredBody[field] = req.body[field];
        }
      });
    }

    let filter = { _id: req.params.id };
    if (Model.modelName !== 'User') {
      filter.user = req.user.id;
      filter.isDeleted = false;
    }

    const oldDoc = await Model.findOne(filter);
    if (!oldDoc) {
      return next(new AppError('No document found with that ID', 404));
    }

    if (
      Model.modelName === 'Transaction' &&
      filteredBody.type &&
      !['income', 'expense'].includes(filteredBody.type)
    ) {
      return next(
        new AppError(
          "Transaction type must be either income or expense",
          400
        )
      );
    }

    const doc = await Model.findOneAndUpdate(filter, filteredBody, {
      new: true,
      runValidators: true,
    });

    if (Model.modelName === 'Transaction' && doc.goal) {
      if (oldDoc.type === 'expense') {
        await Goal.findByIdAndUpdate(doc.goal, {
          $inc: { savedAmount: -oldDoc.amount },
        });
      }
      if (doc.type === 'expense') {
        await Goal.findByIdAndUpdate(doc.goal, {
          $inc: { savedAmount: doc.amount },
        });
      }
    }

    res.status(200).json({
      status: 'success',
      data: { doc },
    });
  });

exports.deleteOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.findOneAndUpdate(
      {
        _id: req.params.id,
        ...(Model.modelName !== 'User' && { user: req.user.id }),
        isDeleted: false,
      },
      { isDeleted: true, deletedAt: Date.now() },
      { new: true }
    );

    if (!doc) return next(new AppError('No document found with that ID', 404));

    if (
      Model.modelName === 'Transaction' &&
      doc.goal &&
      doc.type === 'expense'
    ) {
      await Goal.findByIdAndUpdate(doc.goal, {
        $inc: { savedAmount: -doc.amount },
      });
    }

    res.status(204).json({
      status: 'success',
      data: null,
    });
  });

exports.restoreOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.findOneAndUpdate(
      {
        _id: req.params.id,
        ...(Model.modelName !== 'User' && { user: req.user.id }),
        isDeleted: true,
      },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );

    if (!doc) return next(new AppError('No document found with that ID', 404));

    if (
      Model.modelName === 'Transaction' &&
      doc.goal &&
      doc.type === 'expense'
    ) {
      await Goal.findByIdAndUpdate(doc.goal, {
        $inc: { savedAmount: doc.amount },
      });
    }

    res.status(200).json({
      status: 'success',
      data: { doc },
    });
  });

exports.getOne = (Model, popOptions) =>
  catchAsync(async (req, res, next) => {
    let query;

    if (Model.modelName === 'User') {
      query = Model.findById(req.params.id);
    } else {
      query = Model.findOne({
        _id: req.params.id,
        user: req.user.id,
        isDeleted: false,
      });
    }
    if (Model.schema.path('user')) {
      query = query.populate('user', 'name email');
    }
    if (popOptions) query = query.populate(popOptions);
    const doc = await query;

    if (!doc) return next(new AppError('No document found with that ID', 404));

    res.status(200).json({
      status: 'success',
      data: { doc },
    });
  });
//68b9e9e2d53924967a89bace
exports.getAll = (Model) =>
  catchAsync(async (req, res, next) => {
    let filter = {};

    if (Model.modelName !== "User") {
      filter.user = req.user.id;
      filter.isDeleted = false;
    }

    let query = Model.find(filter);

    if (Model.schema.path("user")) {
      query = query.populate("user", "name email");
    }
    console.log(filter);
    const features = new APIFeatures(query, req.query)
      .filtering()
      .sorting()
      .Limiting()
      .pagination();

    const docs = await features.query;

    res.status(200).json({
      status: "success",
      results: docs.length,
      data: { docs },
    });
  });
