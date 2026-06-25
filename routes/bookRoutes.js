const express = require("express");
const {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook
} = require("../controllers/bookController");
const { protect } = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const {
  handleValidationErrors,
  bookRules,
  updateBookRules
} = require("../validators/validationRules");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(getBooks)
  .post(authorize("librarian"), bookRules, handleValidationErrors, addBook);

router
  .route("/:id")
  .get(getBookById)
  .put(authorize("librarian"), updateBookRules, handleValidationErrors, updateBook)
  .delete(authorize("librarian"), deleteBook);

router.post("/:id/borrow", borrowBook);
router.post("/:id/return", returnBook);

module.exports = router;
