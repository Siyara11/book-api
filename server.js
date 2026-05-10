// AI Assistance Disclosure:
// - Used ChatGPT to understand middleware registration order (https://chat.openai.com/share/xxxxx)
// - All implementation based on Express.js documentation


const express = require('express');
const booksRouter = require('./routes/books');
const genresRouter = require('./routes/genres');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware 1: JSON parsing (replaces body-parser)
app.use(express.json());

// Middleware 2: Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Middleware 3: Route handlers
app.use('/books', booksRouter);
app.use('/genres', genresRouter);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Books API',
    version: '1.0.0',
    author: 'Siyara Tharuki',
    endpoints: {
      books: {
        GET_all: 'GET /books',
        GET_one: 'GET /books/:id',
        POST: 'POST /books',
        PUT: 'PUT /books/:id',
        DELETE: 'DELETE /books/:id'
      },
      genres: {
        GET_all: 'GET /genres',
        GET_one: 'GET /genres/:id',
        POST: 'POST /genres',
        PUT: 'PUT /genres/:id',
        DELETE: 'DELETE /genres/:id'
      }
    }
  });
});

// Middleware 4: 404 handler for undefined routes
app.use(notFound);

// Middleware 5: Global error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});