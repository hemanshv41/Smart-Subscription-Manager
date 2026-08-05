/**
 * Backend Express Server for Smart Subscription Manager
 * Connected to MongoDB
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/subscription_manager';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB database.');
    seedDatabaseIfNeeded();
  })
  .catch(err => {
    console.error('MongoDB database connection error:', err);
  });

// Schema definition
const subscriptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  tier: { type: String, required: true },
  plan: { type: String, required: true },
  cost: { type: Number, required: true },
  date: { type: String, default: '' }
});

// Transform _id to virtual string id when converting to JSON
subscriptionSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  }
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

// Autoseed Data based on August 5, 2026 (Rupee pricing)
const MOCK_SEED_DATA = [
  {
    name: 'Netflix Premium',
    category: 'entertainment',
    plan: 'monthly',
    cost: 649.00,
    date: '2026-08-08',
    tier: 'pro'
  },
  {
    name: 'Spotify Family',
    category: 'entertainment',
    plan: 'monthly',
    cost: 179.00,
    date: '2026-08-20',
    tier: 'basic'
  },
  {
    name: 'AWS Cloud Hosting',
    category: 'saas',
    plan: 'monthly',
    cost: 4500.00,
    date: '2026-08-06',
    tier: 'business'
  },
  {
    name: 'GitHub Copilot',
    category: 'work',
    plan: 'monthly',
    cost: 850.00,
    date: '2026-09-01',
    tier: 'basic'
  },
  {
    name: 'FitLife Gym',
    category: 'health',
    plan: 'monthly',
    cost: 2500.00,
    date: '2026-08-11',
    tier: 'basic'
  },
  {
    name: 'Adobe Creative Cloud',
    category: 'work',
    plan: 'yearly',
    cost: 42200.00,
    date: '2026-12-15',
    tier: 'pro'
  },
  {
    name: 'City Water Utility',
    category: 'utilities',
    plan: 'monthly',
    cost: 450.00,
    date: '2026-07-28',
    tier: 'basic'
  },
  {
    name: 'ChatGPT Plus',
    category: 'saas',
    plan: 'monthly',
    cost: 1999.00,
    date: '2026-08-09',
    tier: 'pro'
  },
  {
    name: 'Zoom Pro',
    category: 'saas',
    plan: 'yearly',
    cost: 12500.00,
    date: '2026-08-10',
    tier: 'business'
  },
  {
    name: 'Framer Unlimited',
    category: 'work',
    plan: 'lifetime',
    cost: 15000.00,
    date: '',
    tier: 'enterprise'
  },
  {
    name: 'Notion Personal',
    category: 'work',
    plan: 'monthly',
    cost: 0.00,
    date: '',
    tier: 'free'
  }
];

/**
 * Seeds the database if it is empty
 */
async function seedDatabaseIfNeeded() {
  try {
    const count = await Subscription.countDocuments();
    if (count === 0) {
      console.log('Database is empty. Seeding initial Rupee mock subscriptions...');
      await Subscription.insertMany(MOCK_SEED_DATA);
      console.log('Autoseed completed successfully.');
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

// REST API Endpoints

// Helper: fetch all documents and return them
async function getSortedSubscriptions() {
  return await Subscription.find({});
}

// GET - Retrieve all subscriptions
app.get('/api/subscriptions', async (req, res) => {
  try {
    const list = await getSortedSubscriptions();
    res.json(list);
  } catch (err) {
    console.error('GET error:', err);
    res.status(500).json({ error: 'Failed to retrieve subscriptions' });
  }
});

// POST - Add a new subscription
app.post('/api/subscriptions', async (req, res) => {
  try {
    const { name, category, tier, plan, cost, date } = req.body;
    const newSub = new Subscription({ name, category, tier, plan, cost, date });
    await newSub.save();
    
    // Return updated list
    const updatedList = await getSortedSubscriptions();
    res.status(201).json(updatedList);
  } catch (err) {
    console.error('POST error:', err);
    res.status(400).json({ error: 'Failed to create subscription' });
  }
});

// PUT - Update an existing subscription
app.put('/api/subscriptions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, tier, plan, cost, date } = req.body;
    
    await Subscription.findByIdAndUpdate(id, { name, category, tier, plan, cost, date });
    
    // Return updated list
    const updatedList = await getSortedSubscriptions();
    res.json(updatedList);
  } catch (err) {
    console.error('PUT error:', err);
    res.status(400).json({ error: 'Failed to update subscription' });
  }
});

// DELETE - Remove a subscription
app.delete('/api/subscriptions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Subscription.findByIdAndDelete(id);
    
    // Return updated list
    const updatedList = await getSortedSubscriptions();
    res.json(updatedList);
  } catch (err) {
    console.error('DELETE error:', err);
    res.status(400).json({ error: 'Failed to delete subscription' });
  }
});

// Base Route
app.get('/', (req, res) => {
  res.send('Smart Subscription Manager API Server is Active.');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running in active mode on port ${PORT}`);
});
