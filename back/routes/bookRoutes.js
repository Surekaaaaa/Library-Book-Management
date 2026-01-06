const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// CREATE – Insert multiple books
router.post('/', async (req, res) => {
    try {
        const books = req.body;
        const savedBooks = await Book.insertMany(books);

        res.status(201).json({
            message: "Books added successfully",
            data: savedBooks
        });
    } catch (error) {
        res.status(400).json({
            message: "Error adding books",
            error: error.message
        });
    }
});

// READ - All books
router.get('/', async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: "Error fetching books", error: error.message });
    }
});

// READ - By category
router.get('/category/:category', async (req, res) => {
    try {
        const category = req.params.category;
        const books = await Book.find({ category: category });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: "Error fetching books by category", error: error.message });
    }
});

// READ - Books after a certain year
router.get('/after/:year', async (req, res) => {
    try {
        const year = parseInt(req.params.year);
        const books = await Book.find({ publishedYear: { $gt: year } });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: "Error fetching books after year", error: error.message });
    }
});
// UPDATE - Increase / Decrease copies
router.put('/:id/copies', async (req, res) => {
    try {
        const bookId = req.params.id;
        const { change } = req.body; // number to add or subtract

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        const newCopies = book.availableCopies + change;
        if (newCopies < 0) {
            return res.status(400).json({ message: "Invalid update: copies cannot be negative" });
        }

        book.availableCopies = newCopies;
        await book.save();
        res.json({ message: "Book copies updated successfully", book });
    } catch (error) {
        res.status(500).json({ message: "Error updating copies", error: error.message });
    }
});

// UPDATE - Change category
router.put('/:id/category', async (req, res) => {
    try {
        const bookId = req.params.id;
        const { category } = req.body;

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        book.category = category;
        await book.save();
        res.json({ message: "Book category updated successfully", book });
    } catch (error) {
        res.status(500).json({ message: "Error updating category", error: error.message });
    }
});

// UPDATE - General update (title, author, category, publishedYear, availableCopies)
router.put('/:id', async (req, res) => {
  try {
    const bookId = req.params.id;
    const updates = req.body; // e.g., { title: "...", author: "...", publishedYear: 2022 }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    // Apply updates dynamically
    Object.keys(updates).forEach(key => {
      book[key] = updates[key];
    });

    await book.save();

    res.json({ message: "Book updated successfully", book });
  } catch (error) {
    res.status(500).json({ message: "Error updating book", error: error.message });
  }
});

// UPDATE - Full book
router.put('/:id', async (req, res) => {
  try {
    const bookId = req.params.id;
    const updatedData = req.body;

    const book = await Book.findByIdAndUpdate(bookId, updatedData, { new: true });
    if (!book) return res.status(404).json({ message: "Book not found" });

    res.json({ message: "Book updated successfully", book });
  } catch (error) {
    res.status(500).json({ message: "Error updating book", error: error.message });
  }
});

// DELETE - Remove book if copies = 0
router.delete('/:id', async (req, res) => {
    try {
        const bookId = req.params.id;

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        if (book.availableCopies > 0) {
            return res.status(400).json({ message: "Cannot delete book: copies available" });
        }

        await Book.findByIdAndDelete(bookId);
        res.json({ message: "Book deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting book", error: error.message });
    }
});


module.exports = router;
