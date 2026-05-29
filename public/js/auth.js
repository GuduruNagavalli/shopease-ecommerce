const API_BASE = window.location.origin && window.location.origin !== 'null' ? `${window.location.origin}/api` : '/api';

const fetchJSON = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Request error');
  }
  return data;
};

const saveToken = (token) => {
  localStorage.setItem('ecommerce_token', token);
};

const WISHLIST_KEY = 'ecommerce_wishlist';

const getLocalCart = () => {
  try {
    return JSON.parse(localStorage.getItem('ecommerce_cart') || '[]');
  } catch {
    return [];
  }
};

const clearLocalCart = () => {
  localStorage.removeItem('ecommerce_cart');
};

const getLocalWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
  } catch {
    return [];
  }
};

const clearLocalWishlist = () => {
  localStorage.removeItem(WISHLIST_KEY);
};

const mergeLocalCartToServer = async (token) => {
  const cart = getLocalCart();
  if (!cart.length) return;

  for (const item of cart) {
    if (!item.product || !item.product._id) continue;
    await fetchJSON(`${API_BASE}/cart/add`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ productId: item.product._id, quantity: item.quantity }),
    });
  }

  clearLocalCart();
};

const mergeLocalWishlistToServer = async (token) => {
  const wishlist = getLocalWishlist();
  if (!wishlist.length) return;

  for (const item of wishlist) {
    if (!item._id) continue;
    await fetchJSON(`${API_BASE}/wishlist/add`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ productId: item._id }),
    });
  }

  clearLocalWishlist();
};

const showMessage = (text, type = 'error') => {
  const messageEl = document.querySelector('#message');
  if (!messageEl) return;
  messageEl.textContent = text;
  messageEl.style.color = type === 'success' ? '#2a9d8f' : '#d9534f';
};

const handleLogin = async (event) => {
  event.preventDefault();
  const email = document.querySelector('#email').value;
  const password = document.querySelector('#password').value;

  try {
    const data = await fetchJSON(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    saveToken(data.token);
    await mergeLocalCartToServer(data.token);
    await mergeLocalWishlistToServer(data.token);
    window.location.href = '/';
  } catch (error) {
    showMessage(error.message);
  }
};

const handleRegister = async (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value;
  const email = document.querySelector('#email').value;
  const password = document.querySelector('#password').value;

  try {
    const data = await fetchJSON(`${API_BASE}/auth/register`, {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    saveToken(data.token);
    await mergeLocalCartToServer(data.token);
    await mergeLocalWishlistToServer(data.token);
    window.location.href = '/';
  } catch (error) {
    showMessage(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.querySelector('#login-form');
  const registerForm = document.querySelector('#register-form');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }
});
