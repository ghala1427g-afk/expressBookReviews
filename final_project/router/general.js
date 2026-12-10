const express = require('express');
const axios = require('axios');
const books = require('./booksdb.js');
const { isValid, users } = require('./auth_users.js');
const public_users = express.Router();

public_users.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username and password are required' });
  if (users.some(user => user.username === username)) return res.status(409).json({ message: 'User already exists' });
  users.push({ username, password });
  return res.status(201).json({ message: 'User successfully registered' });
});

public_users.get('/', (req, res) => res.json(books));

public_users.get('/isbn/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  return book ? res.json(book) : res.status(404).json({ message: 'Book not found' });
});

public_users.get('/author/:author', (req, res) => {
  const matches = Object.values(books).filter(book => book.author.toLowerCase() === req.params.author.toLowerCase());
  return matches.length ? res.json(matches) : res.status(404).json({ message: 'No books found' });
});

public_users.get('/title/:title', (req, res) => {
  const matches = Object.values(books).filter(book => book.title.toLowerCase() === req.params.title.toLowerCase());
  return matches.length ? res.json(matches) : res.status(404).json({ message: 'No books found' });
});

public_users.get('/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  return book ? res.json(book.reviews) : res.status(404).json({ message: 'Book not found' });
});

const api = axios.create({ baseURL: process.env.BOOK_API_URL || 'http://localhost:5000', timeout: 10000 });

async function getAllBooks() {
  try {
    const response = await api.get('/');
    return response.data;
  } catch (error) {
    throw new Error('Unable to retrieve books: ' + error.message);
  }
}

function getBooksByISBN(isbn) {
  return api.get('/isbn/' + encodeURIComponent(isbn))
    .then(response => response.data)
    .catch(error => { throw new Error('ISBN lookup failed: ' + error.message); });
}

async function getBooksByAuthor(author) {
  try {
    const response = await api.get('/author/' + encodeURIComponent(author));
    return response.data;
  } catch (error) {
    throw new Error('Author lookup failed: ' + error.message);
  }
}

function getBooksByTitle(title) {
  return api.get('/title/' + encodeURIComponent(title))
    .then(response => response.data)
    .catch(error => { throw new Error('Title lookup failed: ' + error.message); });
}

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBooksByISBN = getBooksByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
