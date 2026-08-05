/**
 * Local Storage Persistence Layer for Subscription Manager
 */

const STORAGE_KEY = 'sub_manager_subscriptions_v3';

// Seed data based on August 5, 2026 (Rupee Values)
const MOCK_DATA = [
  {
    id: 'mock-netflix',
    name: 'Netflix Premium',
    category: 'entertainment',
    plan: 'monthly',
    cost: 649.00,
    date: '2026-08-08', // Renewing in 3 days -> Expiring Soon
    tier: 'pro' // Purple + Cyan glow
  },
  {
    id: 'mock-spotify',
    name: 'Spotify Family',
    category: 'entertainment',
    plan: 'monthly',
    cost: 179.00,
    date: '2026-08-20', // Renewing in 15 days -> Active
    tier: 'basic' // Cool blue glow
  },
  {
    id: 'mock-aws',
    name: 'AWS Cloud Hosting',
    category: 'saas',
    plan: 'monthly',
    cost: 4500.00,
    date: '2026-08-06', // Renewing tomorrow (1 day) -> Expiring Soon
    tier: 'business' // Emerald green glow
  },
  {
    id: 'mock-copilot',
    name: 'GitHub Copilot',
    category: 'work',
    plan: 'monthly',
    cost: 850.00,
    date: '2026-09-01', // Active
    tier: 'basic'
  },
  {
    id: 'mock-gym',
    name: 'FitLife Gym',
    category: 'health',
    plan: 'monthly',
    cost: 2500.00,
    date: '2026-08-11', // Renewing in 6 days -> Expiring Soon
    tier: 'basic'
  },
  {
    id: 'mock-adobe',
    name: 'Adobe Creative Cloud',
    category: 'work',
    plan: 'yearly',
    cost: 42200.00,
    date: '2026-12-15', // Active
    tier: 'pro'
  },
  {
    id: 'mock-water',
    name: 'City Water Utility',
    category: 'utilities',
    plan: 'monthly',
    cost: 450.00,
    date: '2026-07-28', // Expired
    tier: 'basic'
  },
  {
    id: 'mock-chatgpt',
    name: 'ChatGPT Plus',
    category: 'saas',
    plan: 'monthly',
    cost: 1999.00,
    date: '2026-08-09', // Renewing in 4 days -> Expiring soon
    tier: 'pro'
  },
  {
    id: 'mock-zoom',
    name: 'Zoom Pro',
    category: 'saas',
    plan: 'yearly',
    cost: 12500.00,
    date: '2026-08-10', // Renewing in 5 days -> Expiring soon
    tier: 'business'
  },
  {
    id: 'mock-framer',
    name: 'Framer Unlimited',
    category: 'work',
    plan: 'lifetime',
    cost: 15000.00,
    date: '', // Lifetime -> Rainbow border
    tier: 'enterprise' // Gold + Violet luxury glow
  },
  {
    id: 'mock-notion',
    name: 'Notion Personal',
    category: 'work',
    plan: 'monthly',
    cost: 0.00,
    date: '', // Active
    tier: 'free' // Soft grey
  }
];

/**
 * Retrieves all subscriptions from local storage.
 * Seeds with mock data if local storage is empty.
 * @returns {Array} List of subscriptions
 */
export function getSubscriptions() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    saveSubscriptions(MOCK_DATA);
    return MOCK_DATA;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error('Error parsing stored subscriptions, resetting to mock data', e);
    saveSubscriptions(MOCK_DATA);
    return MOCK_DATA;
  }
}

/**
 * Saves subscriptions list to local storage
 * @param {Array} list - List of subscription objects
 */
export function saveSubscriptions(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/**
 * Adds a new subscription
 * @param {Object} sub - The subscription object to add
 * @returns {Array} Updated subscriptions list
 */
export function addSubscription(sub) {
  const list = getSubscriptions();
  const newSub = {
    ...sub,
    id: 'sub-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
  };
  list.push(newSub);
  saveSubscriptions(list);
  return list;
}

/**
 * Updates an existing subscription
 * @param {Object} updatedSub - The updated subscription object
 * @returns {Array} Updated subscriptions list
 */
export function updateSubscription(updatedSub) {
  let list = getSubscriptions();
  list = list.map(sub => sub.id === updatedSub.id ? { ...sub, ...updatedSub } : sub);
  saveSubscriptions(list);
  return list;
}

/**
 * Deletes a subscription by ID
 * @param {string} id - The ID of the subscription to delete
 * @returns {Array} Updated subscriptions list
 */
export function deleteSubscription(id) {
  let list = getSubscriptions();
  list = list.filter(sub => sub.id !== id);
  saveSubscriptions(list);
  return list;
}
