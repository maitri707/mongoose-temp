require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mydb';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple Mongoose schema and model for testing
const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Item = mongoose.model('Item', itemSchema);

// Health / test routes
app.get('/api/ping', (req, res) => {
  res.json({ message: 'pong' });
});

app.get('/api/items', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 }).limit(50);
    res.json(items);
  } catch (err) {
    console.error('Error fetching items', err);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

app.post('/api/items', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });

    const item = new Item({ name });
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    console.error('Error creating item', err);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// Connect to MongoDB and start server
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connected to MongoDB');
  app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
}).catch(err => {
  console.error('Failed to connect to MongoDB:', err.message || err);
});
