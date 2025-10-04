import express from 'express';
import pg from 'pg';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;
const app = express();
const port = process.env.PORT || 3001;

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 6432,
  database: process.env.DB_NAME || 'mydatabase',
  user: process.env.DB_USER || 'user',
  password: process.env.DB_PASSWORD || 'password'
});

// Log database connection details (for debugging)
console.log(`Connecting to database at ${process.env.DB_HOST}:${process.env.DB_PORT}`);

app.use(cors());
app.use(express.json());

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'dist')));

// Get all items
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

// Create a new item
app.post('/api/items', async (req, res) => {
  try {
    const { item_name, purchase_date, vendor, cost } = req.body;
    const result = await pool.query(
      'INSERT INTO items (item_name, purchase_date, vendor, cost) VALUES ($1, $2, $3, $4) RETURNING *',
      [item_name, purchase_date, vendor, cost]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// Update an item
app.put('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { item_name, purchase_date, vendor, cost } = req.body;
    const result = await pool.query(
      'UPDATE items SET item_name = $1, purchase_date = $2, vendor = $3, cost = $4 WHERE id = $5 RETURNING *',
      [item_name, purchase_date, vendor, cost, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// Delete an item
app.delete('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM items WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ message: 'Item deleted successfully', item: result.rows[0] });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// Place this AFTER all other app.get(), app.post(), etc. definitions
app.use((req, res, next) => {
  res.status(404).send("Sorry, that route doesn't exist.");
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
