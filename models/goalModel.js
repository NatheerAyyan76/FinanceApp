const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Goal must belong to a user"],
    },

    title: {
      type: String,
      required: [true, "Goal must have a title"],
      trim: true,
      unique: true,
    },

    targetAmount: {
      type: Number,
      required: [true, "Goal must have a target amount"],
      min: [1, "Target amount must be greater than 0"],
    },

    savedAmount: {
      type: Number,
      default: 0,
      min: [0, "Saved amount cannot be negative"],
    },

    deadline: {
      type: Date,
      required: [true, "Goal must have a deadline"],
    },

    description: {
      type: String,
      trim: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

goalSchema.virtual("progress").get(function () {
  if (!this.targetAmount || this.targetAmount === 0) return "0%";
  const percent = (this.savedAmount / this.targetAmount) * 100;
  return percent.toFixed(2) + "%";
});

goalSchema.index({ user: 1, deadline: 1 });

const Goal = mongoose.model("Goal", goalSchema);
module.exports = Goal;
