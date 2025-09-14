// Test setup file
require('dotenv').config();

// Set test environment
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/movie-review-platform-test';

// Increase timeout for database operations
jest.setTimeout(30000);
