const express = require("express");
const { register, login } = require("../controllers/authController");
const {
  handleValidationErrors,
  registerRules,
  loginRules
} = require("../validators/validationRules");

const router = express.Router();

router.post("/register", registerRules, handleValidationErrors, register);
router.post("/login", loginRules, handleValidationErrors, login);

module.exports = router;
