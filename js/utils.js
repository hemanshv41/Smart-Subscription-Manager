/**
 * Utility functions for Subscription Manager
 */

/**
 * Formats a numeric value into INR currency format (₹XX.XX)
 * @param {number} value - The numeric cost to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value);
}

/**
 * Formats a YYYY-MM-DD date string into a beautiful readable format (e.g. Aug 12, 2026)
 * @param {string} dateStr - YYYY-MM-DD formatted date string
 * @param {string} plan - Billing cycle type
 * @returns {string} Formatted date string or 'Lifetime'
 */
export function formatDate(dateStr, plan) {
  if (plan === 'lifetime') return 'Lifetime Access';
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Calculates the number of days remaining until the renewal date
 * @param {string} dateStr - YYYY-MM-DD renewal date
 * @returns {number} Days remaining (can be negative if date has passed)
 */
export function getDaysRemaining(dateStr) {
  if (!dateStr) return 0;
  const [year, month, day] = dateStr.split('-').map(Number);
  const renewalDate = new Date(year, month - 1, day);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  renewalDate.setHours(0, 0, 0, 0);
  
  const diffTime = renewalDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Checks if a subscription is renewing within the next 7 days
 * @param {string} dateStr - YYYY-MM-DD renewal date
 * @returns {boolean} True if renewal is in 0 to 7 days
 */
export function isRenewingSoon(dateStr) {
  const days = getDaysRemaining(dateStr);
  return days >= 0 && days <= 7;
}

/**
 * Classifies plan validity status based on plan cycle and renewal date
 * @param {string} dateStr - YYYY-MM-DD renewal date
 * @param {string} plan - 'monthly', 'yearly', or 'lifetime'
 * @returns {string} 'active', 'expiring-soon', 'expired', or 'lifetime'
 */
export function getPlanStatus(dateStr, plan) {
  if (plan === 'lifetime') return 'lifetime';
  const days = getDaysRemaining(dateStr);
  if (days < 0) return 'expired';
  if (days <= 7) return 'expiring-soon';
  return 'active';
}

/**
 * Calculates monthly equivalent cost of a plan
 * @param {number} cost - Cost of subscription
 * @param {string} plan - 'monthly', 'yearly', or 'lifetime'
 * @returns {number} Monthly equivalent cost (0 for lifetime as it is a one-time charge)
 */
export function getMonthlyEquivalent(cost, plan) {
  if (plan === 'lifetime') return 0;
  return plan === 'yearly' ? cost / 12 : cost;
}

/**
 * Calculates yearly equivalent cost of a plan
 * @param {number} cost - Cost of subscription
 * @param {string} plan - 'monthly', 'yearly', or 'lifetime'
 * @returns {number} Yearly equivalent cost (0 for lifetime)
 */
export function getYearlyEquivalent(cost, plan) {
  if (plan === 'lifetime') return 0;
  return plan === 'monthly' ? cost * 12 : cost;
}

/**
 * Sorts an array of subscriptions based on key and direction
 * @param {Array} subscriptions - Array of subscription objects
 * @param {string} sortBy - Sort key (e.g. name-asc, price-desc, etc.)
 * @returns {Array} Sorted copy of subscriptions
 */
export function sortSubscriptions(subscriptions, sortBy) {
  const sorted = [...subscriptions];
  
  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'price-asc':
        return a.cost - b.cost;
      case 'price-desc':
        return b.cost - a.cost;
      case 'date-asc': {
        const timeA = a.plan === 'lifetime' ? Infinity : new Date(a.date).getTime();
        const timeB = b.plan === 'lifetime' ? Infinity : new Date(b.date).getTime();
        return timeA - timeB;
      }
      case 'date-desc': {
        const timeA = a.plan === 'lifetime' ? -Infinity : new Date(a.date).getTime();
        const timeB = b.plan === 'lifetime' ? -Infinity : new Date(b.date).getTime();
        return timeB - timeA;
      }
      default:
        return 0;
    }
  });
  
  return sorted;
}
