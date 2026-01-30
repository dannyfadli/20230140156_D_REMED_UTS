const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const { isAdmin } = require('../middleware/authMiddleware');

// Public: Get all books
router.get('/', async (req, res) => {
  try {
    const books = await Book.findAll();
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Public: Get book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Add new book
router.post('/', isAdmin, async (req, res) => {
  const { title, author, stock } = req.body;
  if (!title || !author) {
    return res.status(400).json({ message: 'Title and Author are required' });
  }

  try {
    const newBook = await Book.create({
      title,
      author,
      stock: stock || 0
    });
    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Update book
router.put('/:id', isAdmin, async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const { title, author, stock } = req.body;
    await book.update({
      title: title || book.title,
      author: author || book.author,
      stock: stock !== undefined ? stock : book.stock
    });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Delete book
router.delete('/:id', isAdmin, async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    await book.destroy();
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
