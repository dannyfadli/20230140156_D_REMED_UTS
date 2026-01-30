const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const BorrowLog = require('../models/BorrowLog');
const { isUser } = require('../middleware/authMiddleware');
const sequelize = require('../config/database');

// User: Borrow a book
router.post('/', isUser, async (req, res) => {
  const { bookId, latitude, longitude } = req.body;
  const userId = req.userId; // Set by middleware

  if (!bookId || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ message: 'bookId, latitude, and longitude are required' });
  }

  const t = await sequelize.transaction();

  try {
    const book = await Book.findByPk(bookId, { transaction: t });
    if (!book) {
      await t.rollback();
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.stock <= 0) {
      await t.rollback();
      return res.status(400).json({ message: 'Book is out of stock' });
    }

    // Decrement stock
    await book.decrement('stock', { transaction: t });

    // Create Borrow Log
    const log = await BorrowLog.create({
      userId,
      bookId,
      latitude,
      longitude,
      borrowDate: new Date()
    }, { transaction: t });

    await t.commit();
    res.status(200).json({ message: 'Book borrowed successfully', log });

  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
//tes