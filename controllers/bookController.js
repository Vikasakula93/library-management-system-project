const Book = require("../models/Book");
const Borrow = require("../models/Borrow");

const addBook = async (req, res, next) => {
  try {
    const bookData = {
      ...req.body,
      availableQuantity: req.body.availableQuantity ?? req.body.quantity
    };

    if (bookData.availableQuantity > bookData.quantity) {
      res.status(400);
      throw new Error("Available quantity cannot exceed total quantity");
    }

    const book = await Book.create(bookData);

    res.status(201).json({
      success: true,
      message: "Book added successfully",
      data: book
    });
  } catch (error) {
    next(error);
  }
};

const getBooks = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const filter = {};

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { author: { $regex: req.query.search, $options: "i" } },
        { isbn: { $regex: req.query.search, $options: "i" } }
      ];
    }

    if (req.query.category) {
      filter.category = { $regex: `^${req.query.category}$`, $options: "i" };
    }

    const [books, total] = await Promise.all([
      Book.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Book.countDocuments(filter)
    ]);

    res.json({
      success: true,
      page,
      pages: Math.ceil(total / limit) || 1,
      total,
      data: books
    });
  } catch (error) {
    next(error);
  }
};

const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404);
      throw new Error("Book not found");
    }

    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const existingBook = await Book.findById(req.params.id);

    if (!existingBook) {
      res.status(404);
      throw new Error("Book not found");
    }

    const nextQuantity = req.body.quantity ?? existingBook.quantity;
    const nextAvailableQuantity = req.body.availableQuantity ?? existingBook.availableQuantity;

    if (nextAvailableQuantity > nextQuantity) {
      res.status(400);
      throw new Error("Available quantity cannot exceed total quantity");
    }

    Object.assign(existingBook, req.body);
    const updatedBook = await existingBook.save();

    res.json({
      success: true,
      message: "Book updated successfully",
      data: updatedBook
    });
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    const activeBorrow = await Borrow.findOne({
      bookId: req.params.id,
      status: "borrowed"
    });

    if (activeBorrow) {
      res.status(400);
      throw new Error("Cannot delete a book that is currently borrowed");
    }

    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      res.status(404);
      throw new Error("Book not found");
    }

    res.json({
      success: true,
      message: "Book deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

const borrowBook = async (req, res, next) => {
  try {
    if (req.user.role !== "member") {
      res.status(403);
      throw new Error("Only members can borrow books");
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      res.status(404);
      throw new Error("Book not found");
    }

    if (book.availableQuantity <= 0) {
      res.status(400);
      throw new Error("Book is currently unavailable");
    }

    const existingBorrow = await Borrow.findOne({
      memberId: req.user._id,
      bookId: book._id,
      status: "borrowed"
    });

    if (existingBorrow) {
      res.status(400);
      throw new Error("You have already borrowed this book");
    }

    const borrow = await Borrow.create({
      memberId: req.user._id,
      bookId: book._id
    });

    book.availableQuantity -= 1;
    await book.save();

    res.status(201).json({
      success: true,
      message: "Book borrowed successfully",
      data: borrow
    });
  } catch (error) {
    next(error);
  }
};

const returnBook = async (req, res, next) => {
  try {
    if (req.user.role !== "member") {
      res.status(403);
      throw new Error("Only members can return borrowed books");
    }

    const borrow = await Borrow.findOne({
      memberId: req.user._id,
      bookId: req.params.id,
      status: "borrowed"
    });

    if (!borrow) {
      res.status(404);
      throw new Error("Active borrow record not found");
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      res.status(404);
      throw new Error("Book not found");
    }

    borrow.status = "returned";
    borrow.returnDate = new Date();
    await borrow.save();

    book.availableQuantity += 1;
    await book.save();

    res.json({
      success: true,
      message: "Book returned successfully",
      data: borrow
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook
};
