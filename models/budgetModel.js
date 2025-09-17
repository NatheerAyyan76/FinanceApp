const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Budget must belong to a user"],
      unique: true
    },
    amount: {
      type: Number,
      required: [true, "Budget amount is required"],
      min: [0, "Budget amount must be >= 0"],
      default: 0
    },
    openingBalance: {
      type: Number,
      min: [0, "Opening balance must be >= 0"],
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const Budget = mongoose.model("Budget", budgetSchema);

module.exports = Budget;
