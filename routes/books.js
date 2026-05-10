// AI Assistance Disclosure:
// - Used ChatGPT to understand Express Router syntax (https://chat.openai.com/share/xxxxx)
// - All validation logic and CRUD operations written independently
// - Learning resource: Express.js documentation

const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// File paths
const booksPath = path.join(__dirname, '../data/books.json');
const genresPath = path.join(__dirname, '../data/genres.json');

// Helper: Read books from JSON
const readBooks = () => {
  const data = fs.readFileSync(booksPath, 'utf8');
  return JSON.parse(data);
};

// Helper: Write books to JSON
const writeBooks = (books) => {
  fs.writeFileSync(booksPath, JSON.stringify(books, null, 2));
};

// Helper: Read genres
const readGenres = () => {
  const data = fs.readFileSync(genresPath, 'utf8');
  return JSON.parse(data);
};

// Helper: Enrich book with genre name
const enrichBookWithGenre = (book, genres) => {
  const genre = genres.find(g => g.id === book.genreId);
  return {
    ...book,
    genre: genre ? genre.name : null
  };
};

// ========== GET /books - Retrieve all books ==========
// HTTP Status: 200 OK
router.get('/', (req, res) => {
  try {
    const books = readBooks();
    const genres = readGenres();
    const enrichedBooks = books.map(book => enrichBookWithGenre(book, genres));
    res.status(200).json(enrichedBooks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve books' });
  }
});

// ========== GET /books/:id - Retrieve single book ==========
// HTTP Status: 200 OK (success), 404 Not Found (book doesn't exist)
router.get('/:id', (req, res) => {
  try {
    const books = readBooks();
    const genres = readGenres();
    const bookId = parseInt(req.params.id);
    const book = books.find(b => b.id === bookId);
    
    if (!book) {
      return res.status(404).json({ 
        error: 'Not Found',
        message: `Book with ID ${bookId} does not exist` 
      });
    }
    
    const enrichedBook = enrichBookWithGenre(book, genres);
    res.status(200).json(enrichedBook);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve book' });
  }
});

// ========== POST /books - Create new book ==========
// HTTP Status: 201 Created (success), 400 Bad Request (validation error)
router.post('/', (req, res) => {
  try {
    const { title, author, year, genreId } = req.body;
    
    // Validate required fields
    if (!title || !author || !year || !genreId) {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: 'Missing required fields',
        required: ['title', 'author', 'year', 'genreId']
      });
    }
    
    // Validate genre exists (referential integrity)
    const genres = readGenres();
    const genreExists = genres.some(g => g.id === genreId);
    
    if (!genreExists) {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: `Genre with ID ${genreId} does not exist` 
      });
    }
    
    const books = readBooks();
    
    // Generate new ID
    const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
    
    const newBook = {
      id: newId,
      title: title.trim(),
      author: author.trim(),
      year: parseInt(year),
      genreId: parseInt(genreId)
    };
    
    books.push(newBook);
    writeBooks(books);
    
    const enrichedBook = enrichBookWithGenre(newBook, genres);
    res.status(201).json(enrichedBook);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create book' });
  }
});

// ========== PUT /books/:id - Update book ==========
// HTTP Status: 200 OK (success), 404 Not Found, 400 Bad Request
router.put('/:id', (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    const { title, author, year, genreId } = req.body;
    
    const books = readBooks();
    const bookIndex = books.findIndex(b => b.id === bookId);
    
    if (bookIndex === -1) {
      return res.status(404).json({ 
        error: 'Not Found',
        message: `Book with ID ${bookId} does not exist` 
      });
    }
    
    // Validate genre if being updated
    if (genreId) {
      const genres = readGenres();
      const genreExists = genres.some(g => g.id === genreId);
      if (!genreExists) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: `Genre with ID ${genreId} does not exist` 
        });
      }
    }
    
    // Update only provided fields
    const updatedBook = { ...books[bookIndex] };
    if (title) updatedBook.title = title.trim();
    if (author) updatedBook.author = author.trim();
    if (year) updatedBook.year = parseInt(year);
    if (genreId) updatedBook.genreId = parseInt(genreId);
    
    books[bookIndex] = updatedBook;
    writeBooks(books);
    
    const genres = readGenres();
    const enrichedBook = enrichBookWithGenre(updatedBook, genres);
    res.status(200).json(enrichedBook);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update book' });
  }
});

// ========== DELETE /books/:id - Delete book ==========
// HTTP Status: 200 OK (success), 404 Not Found
router.delete('/:id', (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    const books = readBooks();
    const bookIndex = books.findIndex(b => b.id === bookId);
    
    if (bookIndex === -1) {
      return res.status(404).json({ 
        error: 'Not Found',
        message: `Book with ID ${bookId} does not exist` 
      });
    }
    
    const deletedBook = books[bookIndex];
    books.splice(bookIndex, 1);
    writeBooks(books);
    
    res.status(200).json({ 
      message: 'Book deleted successfully',
      deletedBook: deletedBook
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete book' });
  }
});

module.exports = router;