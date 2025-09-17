const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const budgetController = require("../controllers/budgetController");

router.use(authController.protect);

router.get("/myBudget", budgetController.getMyBudget);
router.patch("/myBudget", budgetController.updateMyBudget);

module.exports = router;
