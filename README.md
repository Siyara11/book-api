# Books API - RESTful Web Service

**Author:** Moratu Hewage Tharuki Siyara  
**Student ID:** 13536773  
**Course:** WEB601 - Dynamic Web Technology  
**Assignment:** A1 - Dynamic Web Technology

---

## Overview

This is a RESTful API built with Node.js and Express.js for managing books and their genres. The API supports full CRUD (Create, Read, Update, Delete) operations on both Books and Genres resources, with proper referential integrity between them.

---

## Features

- Full CRUD operations for Books resource
- Full CRUD operations for Genres resource
- One-to-many relationship between Genres and Books
- Referential integrity - prevents deleting genres that have books
- Proper HTTP status codes (200, 201, 400, 404, 409, 500)
- JSON data storage (file-based database)
- Modular code structure with separate route handlers
- Error handling middleware

---

## Technology Stack

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| Express.js 4.18 | Web framework for RESTful API |
| Nodemon | Development auto-restart tool |
| JSON | Data storage format |

---

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

### Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/book-api.git

# 2. Navigate to project folder
cd book-api

# 3. Install dependencies
npm install

# 4. Start the server
npm run dev