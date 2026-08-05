/**
 * REST API Integration Layer for Smart Subscription Manager
 * Connects to Node/Express/MongoDB Backend
 */

const API_URL = 'http://localhost:5000/api/subscriptions';

/**
 * Retrieves all subscriptions from the database via REST API.
 * @returns {Promise<Array>} List of subscriptions
 */
export async function getSubscriptions() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    return await response.json();
  } catch (e) {
    console.error('Error fetching subscriptions from database, returning empty array', e);
    return [];
  }
}

/**
 * Saves a new subscription
 * @param {Object} sub - The subscription object to add
 * @returns {Promise<Array>} Updated subscriptions list
 */
export async function addSubscription(sub) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(sub)
    });
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    return await response.json();
  } catch (e) {
    console.error('Error saving subscription to database', e);
    throw e;
  }
}

/**
 * Updates an existing subscription
 * @param {Object} updatedSub - The updated subscription object
 * @returns {Promise<Array>} Updated subscriptions list
 */
export async function updateSubscription(updatedSub) {
  try {
    const response = await fetch(`${API_URL}/${updatedSub.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedSub)
    });
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    return await response.json();
  } catch (e) {
    console.error('Error updating subscription in database', e);
    throw e;
  }
}

/**
 * Deletes a subscription by ID
 * @param {string} id - The ID of the subscription to delete
 * @returns {Promise<Array>} Updated subscriptions list
 */
export async function deleteSubscription(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    return await response.json();
  } catch (e) {
    console.error('Error deleting subscription from database', e);
    throw e;
  }
}
