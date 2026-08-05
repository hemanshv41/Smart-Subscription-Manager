/**
 * Main Application Orchestrator for Futuristic Subscription Manager
 */

import {
  getSubscriptions,
  addSubscription,
  updateSubscription,
  deleteSubscription
} from './storage.js';
import {
  renderDashboard,
  renderTable
} from './ui.js';
import {
  sortSubscriptions
} from './utils.js';

// Application State
let state = {
  subscriptions: [],
  filters: {
    searchQuery: '',
    category: 'all',
    sortBy: 'date-asc'
  },
  editingSubId: null
};

// DOM Elements cache
const DOM = {
  themeToggle: document.getElementById('theme-toggle'),
  btnAddSub: document.getElementById('btn-add-sub'),
  modalOverlay: document.getElementById('modal-overlay'),
  modalClose: document.getElementById('modal-close'),
  modalTitle: document.getElementById('modal-title'),
  modalForm: document.getElementById('modal-form'),
  btnCancel: document.getElementById('btn-cancel'),
  
  // Form fields
  formId: document.getElementById('form-sub-id'),
  formName: document.getElementById('form-name'),
  formCategory: document.getElementById('form-category'),
  formTier: document.getElementById('form-tier'),
  formPlan: document.getElementById('form-plan'),
  formCost: document.getElementById('form-cost'),
  formDate: document.getElementById('form-date'),
  
  // Search & Filter controls
  searchInput: document.getElementById('search-input'),
  filterCategory: document.getElementById('filter-category'),
  sortSelect: document.getElementById('sort-select')
};

/**
 * Initialize the application
 */
async function init() {
  // 1. Set up Theme (default to dark mode if not specified)
  const savedTheme = localStorage.getItem('sub_manager_theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }

  // 2. Load initial data
  state.subscriptions = await getSubscriptions();

  // 3. Register all global event listeners
  registerEventListeners();

  // 4. Perform initial render
  render();

  // 5. Connect static cards spotlight movement
  initSpotlights();
}

/**
 * Filter, sort, and render UI based on current state
 */
function render() {
  // Render high-level statistics based on all subscriptions (unfiltered)
  renderDashboard(state.subscriptions);

  // Filter subscriptions for card grid
  let filtered = state.subscriptions.filter(sub => {
    const matchesSearch = sub.name.toLowerCase().includes(state.filters.searchQuery.toLowerCase());
    const matchesCategory = state.filters.category === 'all' || sub.category === state.filters.category;
    return matchesSearch && matchesCategory;
  });

  // Sort filtered subscriptions
  const sorted = sortSubscriptions(filtered, state.filters.sortBy);

  // Render the list inside the grid cards container
  renderTable(sorted, handleEdit, handleDelete);
}

/**
 * Capture spotlight coordinates on static cards (Bento cards, etc.)
 */
function initSpotlights() {
  // Page-wide background spotlight tracking
  document.addEventListener('mousemove', (e) => {
    document.body.style.setProperty('--bg-mouse-x', `${e.clientX}px`);
    document.body.style.setProperty('--bg-mouse-y', `${e.clientY}px`);
  });

  document.querySelectorAll('.card').forEach(card => {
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
 * Handle subscription deletion
 * @param {string} id - Subscription ID to delete
 */
async function handleDelete(id) {
  const subToDelete = state.subscriptions.find(sub => sub.id === id);
  if (!subToDelete) return;

  const confirmed = confirm(`Are you sure you want to delete ${subToDelete.name}?`);
  if (confirmed) {
    state.subscriptions = await deleteSubscription(id);
    render();
  }
}

/**
 * Open modal in Edit mode and load values
 * @param {string} id - Subscription ID to edit
 */
function handleEdit(id) {
  const subToEdit = state.subscriptions.find(sub => sub.id === id);
  if (!subToEdit) return;

  state.editingSubId = id;
  
  // Populate form fields
  DOM.formId.value = subToEdit.id;
  DOM.formName.value = subToEdit.name;
  DOM.formCategory.value = subToEdit.category;
  DOM.formTier.value = subToEdit.tier || 'basic';
  DOM.formPlan.value = subToEdit.plan;
  DOM.formCost.value = subToEdit.cost;
  DOM.formDate.value = subToEdit.date || '';

  // Trigger billing cycle check to disable/enable renewal input
  handlePlanCycleChange();

  DOM.modalTitle.textContent = 'Edit Subscription';
  openModal();
}

/**
 * Open Modal Dialog
 */
function openModal() {
  DOM.modalOverlay.classList.add('active');
  DOM.formName.focus();
}

/**
 * Close Modal Dialog & reset forms
 */
function closeModal() {
  DOM.modalOverlay.classList.remove('active');
  DOM.modalForm.reset();
  state.editingSubId = null;
  DOM.formId.value = '';
  // Force reset fields status
  DOM.formDate.disabled = false;
  DOM.formDate.required = true;
}

/**
 * Handle input adjustments when billing cycle changes (e.g. disabling date for lifetime plans)
 */
function handlePlanCycleChange() {
  const planType = DOM.formPlan.value;
  if (planType === 'lifetime') {
    DOM.formDate.disabled = true;
    DOM.formDate.required = false;
    DOM.formDate.value = '';
  } else {
    DOM.formDate.disabled = false;
    DOM.formDate.required = true;
  }
}

/**
 * Register event listeners for interactive items
 */
function registerEventListeners() {
  // Theme Toggle click handler
  DOM.themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const theme = document.body.classList.contains('light-theme') ? 'light' : 'dark';
    localStorage.setItem('sub_manager_theme', theme);
  });

  // Search input change handler (real-time query filtering)
  DOM.searchInput.addEventListener('input', (e) => {
    state.filters.searchQuery = e.target.value.trim();
    render();
  });

  // Category filter dropdown change handler
  DOM.filterCategory.addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    render();
  });

  // Sort dropdown change handler
  DOM.sortSelect.addEventListener('change', (e) => {
    state.filters.sortBy = e.target.value;
    render();
  });

  // Billing Cycle dropdown change listener (disables date if Lifetime selected)
  DOM.formPlan.addEventListener('change', handlePlanCycleChange);

  // Add subscription button -> opens modal
  DOM.btnAddSub.addEventListener('click', () => {
    state.editingSubId = null;
    DOM.modalTitle.textContent = 'Add Subscription';
    DOM.modalForm.reset();
    handlePlanCycleChange();
    openModal();
  });

  // Modal close trigger
  DOM.modalClose.addEventListener('click', closeModal);
  DOM.btnCancel.addEventListener('click', closeModal);

  // Close modal when clicking outside the dialog container
  DOM.modalOverlay.addEventListener('click', (e) => {
    if (e.target === DOM.modalOverlay) {
      closeModal();
    }
  });

  // Escape key closes active modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && DOM.modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });

  // Handle modal submit
  DOM.modalForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get input values
    const name = DOM.formName.value.trim();
    const category = DOM.formCategory.value;
    const tier = DOM.formTier.value;
    const plan = DOM.formPlan.value;
    const cost = parseFloat(DOM.formCost.value);
    const date = DOM.formDate.value;

    // Form Validation
    if (!name) {
      alert('Please enter a subscription name.');
      return;
    }
    if (isNaN(cost) || cost < 0) {
      alert('Please enter a valid cost (e.g. 0 for Free plans, positive number for others).');
      return;
    }
    if (plan !== 'lifetime' && !date) {
      alert('Please select a renewal date.');
      return;
    }

    const payload = { name, category, tier, plan, cost, date };

    if (state.editingSubId) {
      // Edit mode
      payload.id = state.editingSubId;
      state.subscriptions = await updateSubscription(payload);
    } else {
      // Create mode
      state.subscriptions = await addSubscription(payload);
    }

    closeModal();
    render();
  });
}

// Start the app when DOM content is ready
document.addEventListener('DOMContentLoaded', init);
