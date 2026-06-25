const User = require("../models/User");
const Borrow = require("../models/Borrow");

const getMembers = async (req, res, next) => {
  try {
    const members = await User.find({ role: "member" }).select("-password").sort({ createdAt: -1 });

    res.json({
      success: true,
      total: members.length,
      data: members
    });
  } catch (error) {
    next(error);
  }
};

const deleteMember = async (req, res, next) => {
  try {
    const activeBorrow = await Borrow.findOne({
      memberId: req.params.id,
      status: "borrowed"
    });

    if (activeBorrow) {
      res.status(400);
      throw new Error("Cannot delete a member with active borrowed books");
    }

    const member = await User.findOneAndDelete({
      _id: req.params.id,
      role: "member"
    });

    if (!member) {
      res.status(404);
      throw new Error("Member not found");
    }

    res.json({
      success: true,
      message: "Member deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

const getMyBorrowedBooks = async (req, res, next) => {
  try {
    const borrowedBooks = await Borrow.find({
      memberId: req.user._id,
      status: "borrowed"
    })
      .populate("bookId", "title author isbn category")
      .sort({ borrowDate: -1 });

    res.json({
      success: true,
      total: borrowedBooks.length,
      data: borrowedBooks
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMembers,
  deleteMember,
  getMyBorrowedBooks
};
