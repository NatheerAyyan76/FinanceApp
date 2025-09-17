const express = require("express");
const goalController = require("../controllers/goalsController");
const authController = require("../controllers/authController");

const router = express.Router();

router.use(authController.protect);

router.get("/:id/progress", goalController.getGoalProgress);
router.get("/with-progress/all", goalController.getAllGoalsWithProgress);
router.get("/", goalController.getAllGoals);
router.post("/", authController.restrictTo("user", "admin"), goalController.createGoal);
router.get("/:id", goalController.getGoal);
router.patch("/:id", authController.restrictTo("user", "admin"), goalController.updateGoal);
router.delete("/:id", authController.restrictTo("user", "admin"), goalController.deleteGoal);
router.patch("/:id/restore", authController.restrictTo("user", "admin"), goalController.restoreGoal);

module.exports = router;
