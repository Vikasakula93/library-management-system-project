const { body, validationResult } = require("express-validator");

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
};

const registerRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("role").optional().isIn(["member", "librarian"]).withMessage("Role must be member or librarian")
];

const loginRules = [
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required")
];

const bookRules = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("author").trim().notEmpty().withMessage("Author is required"),
  body("isbn").trim().notEmpty().withMessage("ISBN is required"),
  body("category").optional().trim(),
  body("quantity")
    .isInt({ min: 0 })
    .withMessage("Quantity cannot be negative")
    .toInt(),
  body("availableQuantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Available quantity cannot be negative")
    .toInt()
];

const updateBookRules = [
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  body("author").optional().trim().notEmpty().withMessage("Author cannot be empty"),
  body("isbn").optional().trim().notEmpty().withMessage("ISBN cannot be empty"),
  body("category").optional().trim(),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Quantity cannot be negative")
    .toInt(),
  body("availableQuantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Available quantity cannot be negative")
    .toInt()
];

module.exports = {
  handleValidationErrors,
  registerRules,
  loginRules,
  bookRules,
  updateBookRules
};
