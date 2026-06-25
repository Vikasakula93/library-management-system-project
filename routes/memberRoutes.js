const express = require("express");
const {
  getMembers,
  deleteMember,
  getMyBorrowedBooks
} = require("../controllers/memberController");
const { protect } = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.get("/me/books", authorize("member"), getMyBorrowedBooks);
router.get("/", authorize("librarian"), getMembers);
router.delete("/:id", authorize("librarian"), deleteMember);

module.exports = router;
