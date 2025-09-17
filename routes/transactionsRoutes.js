const express = require("express");
const transactionController = require("../controllers/transactionsController");
const authController = require("../controllers/authController");

const router = express.Router();

router.use(authController.protect);

router.post(
  "/",
  authController.restrictTo("user", "admin"),
  transactionController.createTransaction
);

router.get("/", transactionController.getAllTransactions);
router.get("/stats", transactionController.getStats);
router.get("/grouped", transactionController.getGroupedByPeriod);
router.get("/last-week", transactionController.getLastWeekSummary);

router.get("/:id", transactionController.getTransaction);

router.patch(
  "/:id",
  authController.restrictTo("user", "admin"),
  transactionController.updateTransaction
);

router.delete(
  "/:id",
  authController.restrictTo("user", "admin"),
  transactionController.deleteTransaction
);

router.patch(
  "/:id/restore",
  authController.restrictTo("user", "admin"),
  transactionController.restoreTransaction
);

module.exports = router;
