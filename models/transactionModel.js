const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Transaction must belong to a user"],
    },

    account: {
      type: String,
      required: [true, "Transaction must belong to an account"],
      trim: true,
    },

    type: {
      type: String,
      enum: ["income", "expense"],
      required: [true, "Transaction must have a type"],
    },

    amount: {
      type: Number,
      required: [true, "Transaction must have an amount"],
      min: [0, "Amount must be positive"],
    },

    currency: {
      type: String,
      enum: ["USD", "EUR", "SAR", "EGP"],
      default: "USD",
    },

    category: {
      type: String,
      enum: [
        "Salary",
        "Groceries",
        "Rent",
        "Transport",
        "Food",
        "Shopping",
        "Utilities",
        "Healthcare",
        "Entertainment",
        "Savings",
        "Freelance"
      ],
      required: [true, "Transaction must have a category"],
      trim: true,
    },

    subCategory: {
      type: String,
      enum: [
        "Monthly",
        "Pantry",
        "Dinner",
        "Fuel",
        "Electricity",
        "Water",
        "Internet",
        "Medicine",
        "Subscription",
        "Project",
        "Doctor Visit",
        "Groceries",
        "Clothes",
        "Shoes",
        "Games"
      ],
      trim: true,
    },

    goal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal",
    },

    date: {
      type: Date,
      default: Date.now,
    },

    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurrence: {
      type: String,
      enum: ["daily", "weekly", "monthly"],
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

transactionSchema.virtual("signedAmount").get(function () {
  return this.type === "expense" ? -this.amount : this.amount;
});

transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, category: 1 });
transactionSchema.index({ account: 1 });

const Transaction = mongoose.model("Transaction", transactionSchema);
module.exports = Transaction;
