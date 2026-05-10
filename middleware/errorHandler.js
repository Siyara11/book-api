// AI Assistance: Used for understanding Express error handling patterns
// Reference: https://expressjs.com/en/guide/error-handling.html

// 404 Not Found middleware - handles undefined routes
const notFound = (req, res, next) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.url}`
  });
};

// Global error handler - catches all unhandled errors
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  
  // Send consistent error response
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'Something went wrong on the server'
  });
};

module.exports = { notFound, errorHandler };