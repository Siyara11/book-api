// AI Assistance Disclosure:
// - Used for understanding referential integrity patterns
// - Conversation URL: https://chat.openai.com/share/xxxxx
// - All code written independently

const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const genresPath = path.join(__dirname, '../data/genres.json');
const booksPath = path.join(__dirname, '../data/books.json');

const readGenres = () => {
  const data = fs.readFileSync(genresPath, 'utf8');
  return JSON.parse(data);
};

const writeGenres = (genres) => {
  fs.writeFileSync(genresPath, JSON.stringify(genres, null, 2));
};

const readBooks = () => {
  const data = fs.readFileSync(booksPath, 'utf8');
  return JSON.parse(data);
};

// ========== GET /genres - Retrieve all genres ==========
// HTTP Status: 200 OK
router.get('/', (req, res) => {
  try {
    const genres = readGenres();
    res.status(200).json(genres);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve genres' });
  }
});

// ========== GET /genres/:id - Retrieve single genre ==========
// HTTP Status: 200 OK, 404 Not Found
router.get('/:id', (req, res) => {
  try {
    const genres = readGenres();
    const genreId = parseInt(req.params.id);
    const genre = genres.find(g => g.id === genreId);
    
    if (!genre) {
      return res.status(404).json({ 
        error: 'Not Found',
        message: `Genre with ID ${genreId} does not exist` 
      });
    }
    
    res.status(200).json(genre);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve genre' });
  }
});

// ========== POST /genres - Create new genre ==========
// HTTP Status: 201 Created, 400 Bad Request, 409 Conflict (duplicate)
router.post('/', (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: 'Genre name is required' 
      });
    }
    
    const genres = readGenres();
    
    // Check for duplicate (case-insensitive)
    const duplicate = genres.some(g => g.name.toLowerCase() === name.toLowerCase());
    if (duplicate) {
      return res.status(409).json({ 
        error: 'Conflict',
        message: `Genre '${name}' already exists` 
      });
    }
    
    const newId = genres.length > 0 ? Math.max(...genres.map(g => g.id)) + 1 : 1;
    
    const newGenre = {
      id: newId,
      name: name.trim()
    };
    
    genres.push(newGenre);
    writeGenres(genres);
    
    res.status(201).json(newGenre);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create genre' });
  }
});

// ========== PUT /genres/:id - Update genre ==========
// HTTP Status: 200 OK, 404 Not Found, 409 Conflict
router.put('/:id', (req, res) => {
  try {
    const genreId = parseInt(req.params.id);
    const { name } = req.body;
    
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: 'Genre name is required' 
      });
    }
    
    const genres = readGenres();
    const genreIndex = genres.findIndex(g => g.id === genreId);
    
    if (genreIndex === -1) {
      return res.status(404).json({ 
        error: 'Not Found',
        message: `Genre with ID ${genreId} does not exist` 
      });
    }
    
    // Check duplicate (excluding current)
    const duplicate = genres.some(g => g.id !== genreId && g.name.toLowerCase() === name.toLowerCase());
    if (duplicate) {
      return res.status(409).json({ 
        error: 'Conflict',
        message: `Genre '${name}' already exists` 
      });
    }
    
    genres[genreIndex].name = name.trim();
    writeGenres(genres);
    
    res.status(200).json(genres[genreIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update genre' });
  }
});

// ========== DELETE /genres/:id - Delete genre ==========
// HTTP Status: 200 OK, 404 Not Found, 409 Conflict (genre has books)
// REFERENTIAL INTEGRITY: Prevents deletion if books reference this genre
router.delete('/:id', (req, res) => {
  try {
    const genreId = parseInt(req.params.id);
    const genres = readGenres();
    const books = readBooks();
    
    const genreIndex = genres.findIndex(g => g.id === genreId);
    
    if (genreIndex === -1) {
      return res.status(404).json({ 
        error: 'Not Found',
        message: `Genre with ID ${genreId} does not exist` 
      });
    }
    
    // CRITICAL: Referential integrity check
    // Check if any books reference this genre
    const associatedBooks = books.filter(b => b.genreId === genreId);
    
    if (associatedBooks.length > 0) {
      return res.status(409).json({ 
        error: 'Conflict',
        message: 'Cannot delete genre with associated books',
        details: `Genre is used by ${associatedBooks.length} book(s)`,
        books: associatedBooks.map(b => ({ id: b.id, title: b.title }))
      });
    }
    
    const deletedGenre = genres[genreIndex];
    genres.splice(genreIndex, 1);
    writeGenres(genres);
    
    res.status(200).json({ 
      message: 'Genre deleted successfully',
      deletedGenre: deletedGenre
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete genre' });
  }
});

module.exports = router;