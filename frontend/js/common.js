const API_BASE = '/api';
const REQUEST_TIMEOUT_MS = 10000;

const getToken = () => localStorage.getItem('ecommerce_token');
const setToken = (token) => localStorage.setItem('ecommerce_token', token);
const clearToken = () => localStorage.removeItem('ecommerce_token');

const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const fetchJSON = async (url, options = {}) => {
  const { timeout = REQUEST_TIMEOUT_MS, headers = {}, ...fetchOptions } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...headers },
      signal: controller.signal,
      ...fetchOptions,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
};

const updateAuthLink = () => {
  const authLink = document.querySelector('#auth-link');
  if (!authLink) return;

  if (getToken()) {
    authLink.textContent = 'Logout';
    authLink.href = '#';
    authLink.onclick = (event) => {
      event.preventDefault();
      clearToken();
      window.location.href = '/login.html';
    };
  } else {
    authLink.textContent = 'Login';
    authLink.href = '/login.html';
    authLink.onclick = null;
  }
};

const getQueryParam = (key) => {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
};

const showMessage = (message, type = 'error') => {
  const messageEl = document.querySelector('#message');
  if (!messageEl) return;
  messageEl.textContent = message;
  messageEl.style.color = type === 'success' ? '#2a9d8f' : '#d9534f';
};

const formatCurrency = (value) => `$${Number(value).toFixed(2)}`;

window.api = { API_BASE, getToken, setToken, clearToken, authHeaders, fetchJSON, updateAuthLink, getQueryParam, showMessage, formatCurrency };
