const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const dbPath = path.resolve(__dirname, 'reviews.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err);
    } else {
        console.log('Connected to SQLite database at', dbPath);
        // Create table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            movie_title TEXT NOT NULL,
            review_text TEXT NOT NULL,
            sentiment TEXT NOT NULL,
            confidence TEXT,
            language TEXT,
            structure TEXT,
            keywords TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }
});

// GET all reviews
app.get('/api/reviews', (req, res) => {
    db.all(`SELECT * FROM reviews ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// GET reviews for a specific movie
app.get('/api/reviews/:movie', (req, res) => {
    const movie = req.params.movie;
    db.all(`SELECT * FROM reviews WHERE movie_title = ? ORDER BY created_at DESC`, [movie], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// POST a new review
app.post('/api/reviews', (req, res) => {
    const { movie_title, review_text, sentiment, confidence, language, structure, keywords } = req.body;
    const kwString = Array.isArray(keywords) ? keywords.join(', ') : keywords;

    const query = `INSERT INTO reviews (movie_title, review_text, sentiment, confidence, language, structure, keywords) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    db.run(query, [movie_title, review_text, sentiment, confidence, language, structure, kwString], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.status(201).json({
            id: this.lastID,
            movie_title,
            review_text,
            sentiment,
            confidence,
            language,
            structure,
            keywords: kwString
        });
    });
});

app.listen(port, () => {
    console.log(`Review API Server listening at http://localhost:${port}`);
});
