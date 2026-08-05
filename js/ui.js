/**
 * UI Rendering and DOM manipulation for Futuristic Subscription Manager
 */

import {
  formatCurrency,
  formatDate,
  getDaysRemaining,
  isRenewingSoon,
  getMonthlyEquivalent,
  getYearlyEquivalent,
  getPlanStatus
} from './utils.js';

// Category details
const CATEGORY_DETAILS = {
  entertainment: { label: 'Entertainment', color: '#a855f7', class: 'badge-entertainment' },
  utilities: { label: 'Utilities', color: '#10b981', class: 'badge-utilities' },
  saas: { label: 'SaaS', color: '#0ea5e9', class: 'badge-saas' },
  work: { label: 'Work', color: '#f59e0b', class: 'badge-work' },
  health: { label: 'Health', color: '#ec4899', class: 'badge-health' },
  other: { label: 'Other', color: '#64748b', class: 'badge-other' }
};

// Tier labels
const TIER_LABELS = {
  free: 'Free Plan',
  basic: 'Basic Plan',
  pro: 'Pro Plan',
  business: 'Business Plan',
  enterprise: 'Enterprise Plan'
};

/**
 * Update bento statistics cards and alerts list
 * @param {Array} subscriptions - Full list of subscriptions
 */
export function renderDashboard(subscriptions) {
  const totalCount = subscriptions.length;
  let totalMonthly = 0;
  let totalYearly = 0;
  let upcomingCount = 0;

  subscriptions.forEach(sub => {
    totalMonthly += getMonthlyEquivalent(sub.cost, sub.plan);
    totalYearly += getYearlyEquivalent(sub.cost, sub.plan);
    // Exclude lifetime plans from upcoming count
    if (sub.plan !== 'lifetime' && isRenewingSoon(sub.date)) {
      upcomingCount++;
    }
  });

  // Write basic numbers to bento cards
  document.getElementById('stat-total-count').textContent = totalCount;
  document.getElementById('stat-monthly-spend').textContent = formatCurrency(totalMonthly);
  document.getElementById('stat-yearly-spend').textContent = formatCurrency(totalYearly);
  document.getElementById('stat-upcoming-renewals').textContent = upcomingCount;

  // Render bento alert list
  renderBentoAlerts(subscriptions);

  // Render category allocations
  renderCategoryChart(subscriptions, totalMonthly);
}

/**
 * Render list of alerts inside the Bento Alerts Card
 * @param {Array} subscriptions - Full list of subscriptions
 */
function renderBentoAlerts(subscriptions) {
  const alertsList = document.getElementById('bento-alerts-list');
  
  // Filter for expired and expiring soon plans
  const flagged = subscriptions
    .map(sub => ({
      ...sub,
      status: getPlanStatus(sub.date, sub.plan),
      days: sub.plan === 'lifetime' ? null : getDaysRemaining(sub.date)
    }))
    .filter(sub => sub.status === 'expired' || sub.status === 'expiring-soon');

  if (flagged.length === 0) {
    alertsList.innerHTML = `
      <div style="color: var(--text-muted); font-size: 0.85rem; padding: var(--spacing-md) 0; display: flex; align-items: center; gap: 8px;">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" width="16" height="16" style="color: var(--status-active);">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        All subscriptions are active and up to date.
      </div>
    `;
    return;
  }

  // Render up to 3 alerts
  alertsList.innerHTML = flagged.slice(0, 3).map(sub => {
    const isExpired = sub.status === 'expired';
    const brandLogo = getBrandLogo(sub.name).replace('width="28"', 'width="20"').replace('height="28"', 'height="20"');

    let timeLabel = '';
    if (isExpired) {
      timeLabel = 'Expired';
    } else {
      timeLabel = sub.days === 0 ? 'Today' : (sub.days === 1 ? 'Tomorrow' : `In ${sub.days}d`);
    }

    return `
      <div class="bento-alert-item ${isExpired ? 'expired' : ''}">
        <div class="bento-alert-title">
          ${brandLogo}
          <span>${sub.name}</span>
        </div>
        <span class="bento-alert-time">${timeLabel}</span>
      </div>
    `;
  }).join('');
}

/**
 * Helper to inject floating particles for Pro/Enterprise cards
 * @returns {string} HTML content representing floating particle nodes
 */
function generateParticles() {
  let particlesHtml = '';
  // Generate 6 particles with randomized locations and offsets
  for (let i = 0; i < 6; i++) {
    const left = Math.floor(Math.random() * 90) + 5; // 5% - 95%
    const size = Math.floor(Math.random() * 4) + 2; // 2px - 6px
    const duration = (Math.random() * 3 + 3).toFixed(1); // 3s - 6s
    const delay = (Math.random() * 4).toFixed(1); // 0s - 4s
    particlesHtml += `
      <span class="particle" style="
        left: ${left}%; 
        width: ${size}px; 
        height: ${size}px; 
        animation-duration: ${duration}s; 
        animation-delay: ${delay}s;
      "></span>
    `;
  }
  return `<div class="particles-container">${particlesHtml}</div>`;
}

/**
 * Resolves a high-quality inline SVG logo/graphic for popular brands
 * @param {string} name - Subscription name
 * @returns {string} Inline SVG markup
 */
function getBrandLogo(name) {
  const normName = name.toLowerCase();
  
  if (normName.includes('netflix')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#E50914" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(229, 9, 20, 0.4)); flex-shrink: 0;">
      <path d="M5.998 2v20h4.283V11.23L13.722 22h4.28V2h-4.28v10.77L9.584 2H5.998z"/>
    </svg>`;
  }
  
  if (normName.includes('spotify')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1DB954" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(29, 185, 84, 0.4)); flex-shrink: 0;">
      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.563.387-.857.207-2.377-1.454-5.37-1.783-8.893-1.022-.336.073-.668-.138-.74-.474-.072-.336.138-.668.474-.74 3.85-.88 7.15-.506 9.81 1.17.295.18.387.563.206.86zm1.223-2.72c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.076-1.183-.413.125-.85-.107-.975-.52-.125-.413.107-.85.52-.975 3.67-1.114 8.24-.57 11.346 1.34.367.227.487.708.26 1.075zm.105-2.82c-3.26-1.937-8.644-2.115-11.758-1.17-.5.152-1.025-.133-1.177-.633-.15-.5.133-1.025.633-1.177 3.6-1.093 9.54-.888 13.296 1.342.45.267.6.845.333 1.295-.267.45-.845.6-1.295.333zm-4.914 1.116z"/>
    </svg>`;
  }
  
  if (normName.includes('aws') || normName.includes('amazon')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FF9900" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(255, 153, 0, 0.4)); flex-shrink: 0;">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.2 12.3c-.6.4-1.2.6-1.8.6-.7 0-1.2-.3-1.5-.9-.2-.4-.3-.9-.3-1.6 0-1.4.6-2.2 1.8-2.2.5 0 1 .1 1.4.3v2.8c.2.4.3.7.4 1zm.6-4.5c-.5-.3-1.1-.4-1.8-.4-1.8 0-2.9 1.1-2.9 3.2 0 1 .2 1.8.6 2.3.4.6 1.1.9 2 .9.8 0 1.5-.3 2.1-.9v.7c0 .6-.2 1-.5 1.3-.4.3-.9.5-1.7.5-.7 0-1.4-.2-2-.5l-.3.9c.7.4 1.6.6 2.4.6 1.2 0 2-.3 2.5-1s.8-1.7.8-3.1v-5.2h-1.2v.9zm4.2 5.5l-1.9-5.1h-1.3l2.6 6.3-1.1 2.6c-.2.5-.5.8-.9.8-.2 0-.4 0-.6-.1l-.2.9c.3.1.6.1.9.1.8 0 1.4-.4 1.8-1.3l3.2-9.3h-1.3l-1.3 5.1zM7 9.5h1.2v5H7z"/>
    </svg>`;
  }
  
  if (normName.includes('github')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#f8fafc" width="28" height="28" style="flex-shrink: 0;">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z"/>
    </svg>`;
  }
  
  if (normName.includes('adobe')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FF0000" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(255, 0, 0, 0.4)); flex-shrink: 0;">
      <path d="M14.6 2h9.4v20l-9.4-20zm-5.2 0h-9.4v20l9.4-20zm2.6 5.8l6 14.2h-3.6l-1.9-4.7h-5.2l4.7-9.5z"/>
    </svg>`;
  }
  
  if (normName.includes('gym') || normName.includes('fitlife') || normName.includes('health')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#ec4899" stroke-width="2.5" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(236, 72, 153, 0.4)); flex-shrink: 0;">
      <path stroke-linecap="round" stroke-linejoin="round" d="M6.5 7.5h11m-13 3h15m-15 3h15m-13 3h11M4 5v14m16-14v14m-14-9V8m12 3V8" />
    </svg>`;
  }
  
  if (normName.includes('water') || normName.includes('utility') || normName.includes('bill')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#0ea5e9" stroke-width="2.5" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(14, 165, 233, 0.4)); flex-shrink: 0;">
      <path stroke-linecap="round" stroke-linejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L3.05 14.83a2 2 0 00-1.022.547l-.293.293a1 1 0 000 1.414l5.586 5.586a2 2 0 002.828 0l8.986-8.986a1 1 0 000-1.414l-.293-.293z" />
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 2.25l-7.5 7.5a7.5 7.5 0 1015 0L12 2.25z" />
    </svg>`;
  }
  
  if (normName.includes('chatgpt') || normName.includes('openai')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#0ea5e9" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(14, 165, 233, 0.4)); flex-shrink: 0;">
      <path d="M21.743 12.53a3.867 3.867 0 00.435-2.28 3.822 3.822 0 00-1.282-2.732l-1.054-.69a.44.44 0 00-.573.064.444.444 0 00-.064.57l.635 1.096c.642 1.11.758 2.457.309 3.655a4.015 4.015 0 01-2.287 2.301.442 4.01 0 00-.184.542l.373 1.22c.41 1.22.155 2.583-.692 3.583a3.832 3.832 0 01-3.567 1.345.441.441 0 00-.472.399l-.155 1.258a3.86 3.86 0 01-2.317 3.03 3.82 3.82 0 01-3.838-.426.438.438 0 00-.54-.038l-1.096.635a3.856 3.856 0 01-3.666-.31a3.822 3.822 0 01-1.344-3.568.441.441 0 00-.399-.472L.4 12.875A3.864 3.864 0 010 10.558a3.823 3.823 0 012.308-3.513.44.44 0 00.26-.513L2.2 5.3a3.854 3.854 0 011.347-3.567A3.82 3.82 0 017.385.39a.439.439 0 00.513-.26L9.127.13A3.86 3.86 0 0111.443 0a3.823 3.823 0 013.513 2.308c.11.23.366.36.608.286l1.226-.372a3.855 3.855 0 013.566 1.347 3.82 3.82 0 011.346 3.567.439.439 0 00.286.513l1.22.373c1.22.41 2.164 1.354 2.573 2.574a3.857 3.857 0 01-.437 2.28 3.825 3.825 0 01-1.282 2.732l-1.054.69a.44.44 0 00.126.864l1.258.155a3.86 3.86 0 013.03 2.317 3.82 3.82 0 01-.426 3.838.438.438 0 00-.038.54l.635 1.096a3.856 3.856 0 01-.31 3.666 3.822 3.822 0 01-3.568 1.344.441.441 0 00-.472.399l-.155 1.258A3.862 3.862 0 0121.743 12.53z" />
    </svg>`;
  }
  
  if (normName.includes('zoom')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#2D8CFF" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(45, 140, 255, 0.4)); flex-shrink: 0;">
      <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm4 11.5v2c0 .276-.224.5-.5.5h-7a.5.5 0 0 1-.5-.5v-7c0-.276.224-.5.5-.5h7c.276 0 .5.224.5.5v2l2.5-2.5v8l-2.5-2.5z"/>
    </svg>`;
  }
  
  if (normName.includes('notion')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffffff" width="28" height="28" style="flex-shrink: 0;">
      <path d="M4 2h16c1.1 0 2 .9 2 2v16c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2zm2.25 4v12h1.5v-8.25L13.25 18h1.5V6h-1.5v8.25L7.75 6h-1.5z"/>
    </svg>`;
  }
  
  if (normName.includes('framer')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#a855f7" width="28" height="28" style="filter: drop-shadow(0 0 6px rgba(168, 85, 247, 0.4)); flex-shrink: 0;">
      <path d="M5 2h14v7h-7l7 7H5v-7h7l-7-7z"/>
    </svg>`;
  }
  
  // Default fallback: A premium visual category icon
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="var(--text-secondary)" stroke-width="2" width="28" height="28" style="flex-shrink: 0;">
    <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21V9.75M2.25 9.75A9.75 9.75 0 0112 0v9.75m0 0h9.75A9.75 9.75 0 0112 19.5v-9.75z" />
  </svg>`;
}

/**
 * Render cards list in bento or grid form
 * @param {Array} subscriptions - Filtered/Sorted list of subscriptions to display
 * @param {Function} onEdit - Callback when edit clicked
 * @param {Function} onDelete - Callback when delete clicked
 */
export function renderTable(subscriptions, onEdit, onDelete) {
  const gridContainer = document.getElementById('subscriptions-card-grid');

  if (subscriptions.length === 0) {
    gridContainer.innerHTML = `
      <div class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.008 1.24l.885 1.77a2.25 2.25 0 0 0 2.007 1.24h1.98a2.25 2.25 0 0 0 2.007-1.24l.885-1.77a2.25 2.25 0 0 1 2.007-1.24h3.86m-18 0h18" />
        </svg>
        <h3>No Active Subscriptions</h3>
        <p>Adjust your search filters or click Add Subscription to expand your dashboard.</p>
      </div>
    `;
    return;
  }

  gridContainer.innerHTML = subscriptions.map(sub => {
    const status = getPlanStatus(sub.date, sub.plan);
    
    // Status classification classes
    let validityClass = 'validity-active';
    let statusLabel = 'Active';
    let dotClass = 'dot-active';

    if (status === 'expired') {
      validityClass = 'validity-expired';
      statusLabel = 'Expired';
      dotClass = 'dot-expired';
    } else if (status === 'expiring-soon') {
      validityClass = 'validity-expiring-soon';
      const days = getDaysRemaining(sub.date);
      statusLabel = days === 0 ? 'Today' : (days === 1 ? 'Tomorrow' : `In ${days}d`);
      dotClass = 'dot-expiring-soon';
    } else if (status === 'lifetime') {
      validityClass = 'validity-lifetime';
      statusLabel = 'Lifetime';
      dotClass = 'dot-lifetime';
    }

    // Tier configuration classes
    const tier = sub.tier || 'basic';
    const tierClass = `tier-${tier}`;
    const badgeClass = `tier-badge-${tier}`;
    const tierLabel = TIER_LABELS[tier];

    // Category tags
    const catInfo = CATEGORY_DETAILS[sub.category] || CATEGORY_DETAILS.other;

    // Cycle text
    let cycleText = '/mo';
    if (sub.plan === 'yearly') cycleText = '/yr';
    if (sub.plan === 'lifetime') cycleText = 'one-time';

    // Particle injector for Pro tier
    const particleInjector = (tier === 'pro' || tier === 'enterprise') ? generateParticles() : '';

    return `
      <article class="card sub-card ${tierClass} ${validityClass}" data-id="${sub.id}">
        ${particleInjector}
        
        <!-- Top Section -->
        <div class="sub-card-header">
          <div class="sub-card-brand-wrapper" style="display: flex; align-items: center; gap: var(--spacing-sm);">
            ${getBrandLogo(sub.name)}
            <div class="sub-card-brand">
              <span class="sub-card-name">${sub.name}</span>
              <span class="sub-card-category">${catInfo.label}</span>
            </div>
          </div>
          <span class="tier-badge ${badgeClass}">${tierLabel}</span>
        </div>

        <!-- Middle Cost Section -->
        <div class="sub-card-price-section">
          <span class="sub-card-price">${formatCurrency(sub.cost)}</span>
          <span class="sub-card-cycle">${cycleText}</span>
        </div>

        <!-- Bottom Footer -->
        <div class="sub-card-footer">
          <div class="sub-card-renewal">
            <span class="sub-status-dot ${dotClass}"></span>
            <span>${sub.plan === 'lifetime' ? 'Lifetime Access' : `${formatDate(sub.date)} (${statusLabel})`}</span>
          </div>
          
          <div class="sub-card-actions">
            <button class="btn-icon btn-icon-edit" data-id="${sub.id}" title="Edit Subscription">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button class="btn-icon btn-icon-delete" data-id="${sub.id}" title="Delete Subscription">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Attach button triggers
  gridContainer.querySelectorAll('.btn-icon-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onEdit(btn.getAttribute('data-id'));
    });
  });

  gridContainer.querySelectorAll('.btn-icon-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onDelete(btn.getAttribute('data-id'));
    });
  });

  // Attach card spotlight mouse listeners
  gridContainer.querySelectorAll('.sub-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/**
 * Render dynamic category allocations chart using SVG Donut Chart
 * @param {Array} subscriptions - List of subscriptions
 * @param {number} totalMonthlyCost - Pre-calculated total monthly equivalent spending
 */
function renderCategoryChart(subscriptions, totalMonthlyCost) {
  const chartPanel = document.getElementById('category-chart-panel');
  
  if (subscriptions.length === 0 || totalMonthlyCost === 0) {
    chartPanel.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: var(--spacing-xl) 0;">
        Add subscriptions to see breakdown.
      </div>
    `;
    return;
  }

  // Calculate monthly spending per category
  const categoriesCost = {
    entertainment: 0,
    utilities: 0,
    saas: 0,
    work: 0,
    health: 0,
    other: 0
  };

  subscriptions.forEach(sub => {
    const monthlyCost = getMonthlyEquivalent(sub.cost, sub.plan);
    categoriesCost[sub.category] = (categoriesCost[sub.category] || 0) + monthlyCost;
  });

  // Calculate percentages and setup colors
  const radius = 70;
  const circumference = 2 * Math.PI * radius; // Approx 439.82
  let currentAngle = 0;
  let segmentsSvg = '';

  Object.entries(CATEGORY_DETAILS).forEach(([key, info]) => {
    const cost = categoriesCost[key] || 0;
    if (cost > 0) {
      const percentage = cost / totalMonthlyCost;
      const strokeLength = percentage * circumference;
      
      segmentsSvg += `
        <circle class="donut-segment" 
          cx="100" 
          cy="100" 
          r="${radius}" 
          stroke="${info.color}" 
          stroke-dasharray="${strokeLength} ${circumference}"
          stroke-dashoffset="0"
          transform="rotate(${currentAngle}, 100, 100)"
          style="filter: drop-shadow(0 0 4px ${info.color}40);">
        </circle>
      `;
      currentAngle += percentage * 360;
    }
  });

  // Generate HTML for chart + legends
  let legendsHtml = '';
  Object.entries(CATEGORY_DETAILS).forEach(([key, info]) => {
    const cost = categoriesCost[key] || 0;
    if (cost > 0) {
      const pct = Math.round((cost / totalMonthlyCost) * 100);
      legendsHtml += `
        <div class="legend-item">
          <div class="legend-left">
            <span class="legend-dot" style="background-color: ${info.color};"></span>
            <span>${info.label}</span>
          </div>
          <span class="legend-val">${formatCurrency(cost)} (${pct}%)</span>
        </div>
      `;
    }
  });

  chartPanel.innerHTML = `
    <div class="visual-panel">
      <div class="chart-container">
        <svg width="200" height="200" viewBox="0 0 200 200" class="donut-svg">
          <circle class="donut-ring" cx="100" cy="100" r="${radius}"></circle>
          ${segmentsSvg}
        </svg>
        <div class="donut-text">
          <div class="donut-text-val">${formatCurrency(totalMonthlyCost)}</div>
          <div class="donut-text-lbl">Monthly</div>
        </div>
      </div>
      <div class="chart-legend">
        ${legendsHtml}
      </div>
    </div>
  `;
}
