const API_BASE = window.location.origin && window.location.origin !== 'null' ? `${window.location.origin}/api` : '/api';
const REQUEST_TIMEOUT_MS = 10000;

const getToken = () => localStorage.getItem('ecommerce_token');
const clearToken = () => localStorage.removeItem('ecommerce_token');

const authHeader = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const CART_KEY = 'ecommerce_cart';
const WISHLIST_KEY = 'ecommerce_wishlist';
const FALLBACK_IMAGE = 'https://via.placeholder.com/520x360?text=Image+not+available';

const FALLBACK_PRODUCTS = [
  {
    _id: 'fallback-iphone',
    title: 'iPhone 15 Pro',
    description: 'Experience industry-leading performance with Apple A17 Pro and advanced cameras.',
    price: 1299.99,
    rating: 4.8,
    category: 'Smartphones',
    image: 'https://cdn.pixabay.com/photo/2015/12/05/16/12/iphone-1073711_1280.jpg',
  },
  {
    _id: 'fallback-galaxy',
    title: 'Samsung Galaxy S24',
    description: 'Enjoy a vibrant AMOLED display, long battery life, and flagship speed.',
    price: 999.99,
    rating: 4.7,
    category: 'Smartphones',
    image: 'https://cdn.pixabay.com/photo/2016/03/09/09/30/smartphone-1245712_1280.jpg',
  },
  {
    _id: 'fallback-macbook',
    title: 'MacBook Air M3',
    description: 'Ultra-thin notebook with incredible battery life and powerful Apple Silicon.',
    price: 1299.99,
    rating: 4.9,
    category: 'Laptops',
    image: 'https://cdn.pixabay.com/photo/2014/03/23/22/27/macbook-295286_1280.jpg',
  },
  {
    _id: 'fallback-dell',
    title: 'Dell XPS Laptop',
    description: 'Premium Windows laptop with InfinityEdge display and responsive keyboard.',
    price: 1199.99,
    rating: 4.6,
    category: 'Laptops',
    image: 'https://cdn.pixabay.com/photo/2016/11/10/05/21/computer-1814076_1280.jpg',
  },
];

const isAuthenticated = () => !!getToken();

const getLocalCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveLocalCart = (cart = []) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  return cart;
};

const clearLocalCart = () => saveLocalCart([]);

const normalizeCartItems = (cart = []) => cart.map((item) => ({
  product: item.product || {},
  quantity: Math.max(1, Number(item.quantity) || 1),
}));

const addToLocalCart = (product, quantity = 1) => {
  const cart = getLocalCart();
  const existingIndex = cart.findIndex((item) => item.product?._id === product._id);

  if (existingIndex >= 0) {
    cart[existingIndex].quantity = Math.max(1, cart[existingIndex].quantity + quantity);
  } else {
    cart.push({ product, quantity: Math.max(1, quantity) });
  }

  return saveLocalCart(cart);
};

const updateLocalCartItem = (productId, quantity) => {
  const cart = getLocalCart();
  const existingIndex = cart.findIndex((item) => item.product?._id === productId);
  if (existingIndex >= 0) {
    cart[existingIndex].quantity = Math.max(1, quantity);
    saveLocalCart(cart);
  }
  return cart;
};

const removeFromLocalCart = (productId) => {
  const cart = getLocalCart().filter((item) => item.product?._id !== productId);
  saveLocalCart(cart);
  return cart;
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

  const newLink = authLink.cloneNode(true);
  authLink.parentNode.replaceChild(newLink, authLink);

  if (getToken()) {
    newLink.textContent = 'Logout';
    newLink.href = '#';
    newLink.addEventListener('click', (event) => {
      event.preventDefault();
      clearToken();
      window.location.href = '/login.html';
    });
  } else {
    newLink.textContent = 'Login';
    newLink.href = '/login.html';
  }
};

const showMessage = (text, type = 'error') => {
  const messageEl = document.querySelector('#message');
  if (!messageEl) return;
  messageEl.textContent = text;
  messageEl.style.color = type === 'error' ? '#d9534f' : '#1e7f50';
  messageEl.style.opacity = 1;
  setTimeout(() => {
    if (messageEl) messageEl.style.opacity = 0;
  }, 4500);
};

const formatCurrency = (value) => {
  return value?.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) || '$0.00';
};

const safeImage = (src) => {
  if (!src || typeof src !== 'string') {
    return FALLBACK_IMAGE;
  }

  if (!src.startsWith('http')) {
    return FALLBACK_IMAGE;
  }

  return src;
};

let wishlistCache = [];

// In-memory cache for products to enable client-side filtering without reload
let productsCache = null;

// Map UI category names to backend category values when needed
const categoryMap = {
  Shoes: 'Footwear',
  Watches: 'Wearables',
  Smartphones: 'Smartphones',
};

const applyFilters = (products) => {
  const grid = document.querySelector('#product-grid');
  const countDisplay = document.querySelector('#product-count');
  if (!grid) return;

  const topSearch = document.querySelector('#top-search-input')?.value.trim().toLowerCase() || '';
  const mainSearch = document.querySelector('#search-input')?.value.trim().toLowerCase() || '';
  const search = topSearch || mainSearch;
  const topCat = document.querySelector('#top-category-select')?.value || '';
  const mainCat = document.querySelector('#category-select')?.value || '';
  const selected = topCat || mainCat || '';
  const mappedCategory = selected ? (categoryMap[selected] || selected) : '';

  const filtered = products.filter((p) => {
    const matchesName = !search || (p.title && p.title.toLowerCase().includes(search));
    const matchesCategory = !mappedCategory || (p.category && p.category === mappedCategory);
    return matchesName && matchesCategory;
  });

  grid.innerHTML = '';
  if (!filtered.length) {
    grid.innerHTML = '<div class="empty-state">No products found.</div>';
    if (countDisplay) countDisplay.textContent = '0 products';
    return;
  }

  filtered.forEach((product) => grid.appendChild(createProductCard(product)));
  window.shopeeObserveRevealItems?.();
  if (countDisplay) countDisplay.textContent = `${filtered.length} product${filtered.length === 1 ? '' : 's'} available`;
};

const getLocalWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveLocalWishlist = (wishlist = []) => {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  return wishlist;
};

const addToLocalWishlist = (product) => {
  const wishlist = getLocalWishlist();
  if (!wishlist.find((item) => item._id === product._id)) {
    wishlist.push(product);
  }
  return saveLocalWishlist(wishlist);
};

const removeFromLocalWishlist = (productId) => {
  const wishlist = getLocalWishlist().filter((item) => item._id !== productId);
  return saveLocalWishlist(wishlist);
};

const isWishlisted = (productId) => {
  const wishlist = wishlistCache || (isAuthenticated() ? [] : getLocalWishlist());
  return wishlist.some((item) => item._id === productId || item.toString() === productId);
};

const updateWishlistCount = (count = 0) => {
  const badge = document.querySelector('#wishlist-count');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-flex' : 'none';
  }
};

const getWishlist = async () => {
  if (!isAuthenticated()) {
    const local = getLocalWishlist();
    updateWishlistCount(local.length);
    return local;
  }

  try {
    const wishlist = await fetchJSON(`${API_BASE}/wishlist`, { headers: authHeader() });
    wishlistCache = wishlist;
    updateWishlistCount(wishlist.length);
    return wishlist;
  } catch (error) {
    const local = getLocalWishlist();
    updateWishlistCount(local.length);
    return local;
  }
};

const syncLocalWishlistToServer = async () => {
  if (!isAuthenticated()) return;

  const localWishlist = getLocalWishlist();
  if (!localWishlist.length) return;

  for (const product of localWishlist) {
    if (!product?._id) continue;
    try {
      await fetchJSON(`${API_BASE}/wishlist/add`, {
        method: 'POST',
        headers: { ...authHeader() },
        body: JSON.stringify({ productId: product._id }),
      });
    } catch {
      // ignore sync errors, keep local wishlist if network fails
    }
  }

  saveLocalWishlist([]);
  const wishlist = await getWishlist();
  wishlistCache = wishlist;
};

const toggleWishlist = async (product) => {
  if (!product || !product._id) return;

  if (!isAuthenticated()) {
    const wishlisted = isWishlisted(product._id);
    const updated = wishlisted ? removeFromLocalWishlist(product._id) : addToLocalWishlist(product);
    wishlistCache = updated;
    updateWishlistCount(updated.length);
    loadProducts();
    return;
  }

  try {
    const wishlisted = isWishlisted(product._id);
    const route = wishlisted ? 'remove' : 'add';
    const wishlist = await fetchJSON(`${API_BASE}/wishlist/${route}`, {
      method: 'POST',
      headers: { ...authHeader() },
      body: JSON.stringify({ productId: product._id }),
    });
    wishlistCache = wishlist;
    updateWishlistCount(wishlist.length);
    loadProducts();
  } catch (error) {
    showMessage(error.message);
  }
};

const fetchServerCart = async () => {
  if (!isAuthenticated()) return [];
  return await fetchJSON(`${API_BASE}/cart`, {
    headers: authHeader(),
    timeout: REQUEST_TIMEOUT_MS,
  });
};

const saveCartFromServer = (cart = []) => {
  const normalized = normalizeCartItems(cart);
  return saveLocalCart(normalized);
};

const syncLocalCartToServer = async () => {
  if (!isAuthenticated()) return;

  const localCart = getLocalCart();
  if (localCart.length === 0) return;

  for (const item of localCart) {
    if (!item.product || !item.product._id) continue;
    await fetchJSON(`${API_BASE}/cart/add`, {
      method: 'POST',
      headers: { ...authHeader() },
      body: JSON.stringify({ productId: item.product._id, quantity: item.quantity }),
    });
  }

  const freshCart = await fetchServerCart();
  saveCartFromServer(freshCart);
};

const updateCartBadge = (count = 0) => {
  const badge = document.querySelector('#cart-count');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-flex' : 'none';
  }

  const status = document.querySelector('#user-status');
  if (status) {
    status.textContent = getToken() ? `Signed in · ${count} item${count === 1 ? '' : 's'} in cart` : 'Guest shopper';
  }
};

const setLoading = (container) => {
  if (!container) return;
  container.innerHTML = '<div class="loader"></div>';
};

const createProductCard = (product) => {
  const card = document.createElement('article');
  card.className = 'product-card reveal-item';
  card.setAttribute('data-tilt', 'true');
  const wishlisted = isWishlisted(product._id);
  card.innerHTML = `
    <div class="product-image">
      <img loading="lazy" decoding="async" src="${safeImage(product.image)}" alt="${product.title}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />
      <div class="product-badge">${product.category || 'Uncategorized'}</div>
      <button class="wishlist-icon ${wishlisted ? 'active' : ''}" aria-label="Add to wishlist">${wishlisted ? '♥' : '♡'}</button>
    </div>
    <div class="product-body">
      <div class="product-meta">
        <span class="rating">★ ${product.rating?.toFixed(1) || '4.5'}</span>
        <span class="price">${formatCurrency(product.price)}</span>
      </div>
      <h3>${product.title}</h3>
      <p>${product.description.substring(0, 105)}...</p>
      <div class="product-actions">
        <button class="btn-primary" type="button">Add to Cart</button>
        <a class="btn-secondary" href="/product.html?id=${product._id}">View Details</a>
      </div>
    </div>
  `;

  card.querySelector('.product-actions .btn-primary')?.addEventListener('click', () => addToCart(product));
  card.querySelector('.wishlist-icon')?.addEventListener('click', (event) => {
    event.stopPropagation();
    event.preventDefault();
    toggleWishlist(product);
  });
  return card;
};

const loadCategories = async () => {
  const select = document.querySelector('#category-select');
  const topSelect = document.querySelector('#top-category-select');
  if (!select && !topSelect) return;

  try {
    const categories = await fetchJSON(`${API_BASE}/products/categories`);
    // Ensure the header select includes the requested categories as friendly names
    const categoryOptions = Array.from(new Set([].concat(categories || [])));

    if (select) {
      select.innerHTML = '<option value="">All Categories</option>' + categoryOptions
        .sort()
        .map((category) => `<option value="${category}">${category}</option>`)
        .join('');
    }

    if (topSelect) {
      // Merge server categories with required friendly options
      const required = ['Smartphones', 'Shoes', 'Watches'];
      const options = Array.from(new Set(required.concat(categoryOptions)));
      topSelect.innerHTML = '<option value="">All (Category)</option>' + options
        .map((c) => `<option value="${c}">${c}</option>`)
        .join('');
    }
  } catch (error) {
    console.warn('Unable to load categories', error.message);
  }
};

const getFilterParams = () => {
  const search = document.querySelector('#search-input')?.value.trim();
  const category = document.querySelector('#category-select')?.value;
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  return params.toString();
};

const loadProducts = async () => {
  try {
    const grid = document.querySelector('#product-grid');
    if (!grid) return;

    setLoading(grid);

    // Fetch once and cache, then apply client-side filters for instant results
    if (!productsCache) {
      try {
        productsCache = await fetchJSON(`${API_BASE}/products`);
      } catch (err) {
        // fallback to built-in products if server unreachable
        productsCache = FALLBACK_PRODUCTS;
        showMessage('Unable to load products from the server. Showing fallback products.', 'error');
      }
    }

    applyFilters(productsCache);
    updateCartBadge(await getCartCount());
  } catch (error) {
    showMessage(error.message);
  }
};

const getCartCount = async () => {
  const cart = await getActiveCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  updateCartBadge(count);
  return count;
};

const getActiveCart = async () => {
  if (!isAuthenticated()) {
    return getLocalCart();
  }

  try {
    const serverCart = await fetchServerCart();
    saveCartFromServer(serverCart);
    return normalizeCartItems(serverCart);
  } catch (error) {
    console.warn('Unable to read server cart, using local cart', error.message);
    return getLocalCart();
  }
};

const addToCart = async (product) => {
  if (isAuthenticated()) {
    try {
      const serverCart = await fetchJSON(`${API_BASE}/cart/add`, {
        method: 'POST',
        headers: { ...authHeader() },
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });
      saveCartFromServer(serverCart);
      const count = serverCart.reduce((sum, item) => sum + item.quantity, 0);
      updateCartBadge(count);
      showMessage('Added to cart', 'success');
      return;
    } catch (error) {
      showMessage(error.message);
      return;
    }
  }

  const localCart = addToLocalCart(product, 1);
  updateCartBadge(localCart.reduce((sum, item) => sum + item.quantity, 0));
  showMessage('Added to cart', 'success');
};

const renderCartItem = (item) => {
  const product = item.product || {};
  const wrapper = document.createElement('article');
  wrapper.className = 'cart-item';
  wrapper.dataset.productId = product._id || product.id || '';
  wrapper.innerHTML = `
    <div class="cart-item-image">
      <img src="${safeImage(product.image)}" alt="${product.title || 'Product'}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />
    </div>
    <div class="cart-item-content">
      <h3>${product.title || 'Product'}</h3>
      <p>${product.description || ''}</p>
      <p class="cart-item-price">${formatCurrency(product.price)}</p>
      <div class="quantity-controls">
        <button type="button" class="qty-btn" data-action="decrease">−</button>
        <input type="number" min="1" value="${item.quantity}" class="quantity-input" />
        <button type="button" class="qty-btn" data-action="increase">+</button>
      </div>
      <div class="cart-item-actions">
        <button type="button" class="btn-primary" data-action="update">Update</button>
        <button type="button" class="btn-secondary" data-action="remove">Remove</button>
      </div>
    </div>
  `;

  const quantityInput = wrapper.querySelector('.quantity-input');
  const decrease = wrapper.querySelector('button[data-action="decrease"]');
  const increase = wrapper.querySelector('button[data-action="increase"]');
  const updateButton = wrapper.querySelector('button[data-action="update"]');
  const removeButton = wrapper.querySelector('button[data-action="remove"]');

  const persistQuantity = async () => {
    const productId = wrapper.dataset.productId;
    const nextQuantity = Math.max(1, Number(quantityInput.value) || 1);
    quantityInput.value = nextQuantity;
    if (productId) {
      await updateCartItem(productId, nextQuantity);
    }
  };

  decrease.addEventListener('click', async () => {
    const value = Math.max(1, Number(quantityInput.value) - 1);
    quantityInput.value = value;
    await persistQuantity();
  });

  increase.addEventListener('click', async () => {
    quantityInput.value = Number(quantityInput.value) + 1;
    await persistQuantity();
  });

  quantityInput.addEventListener('change', async () => {
    if (Number(quantityInput.value) < 1) quantityInput.value = 1;
    await persistQuantity();
  });

  updateButton?.addEventListener('click', persistQuantity);
  removeButton?.addEventListener('click', async () => {
    const productId = wrapper.dataset.productId;
    if (productId) {
      await removeCartItem(productId);
    }
  });

  return wrapper;
};

const renderWishlistItem = (product) => {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <div class="product-image">
      <img loading="lazy" decoding="async" src="${safeImage(product.image)}" alt="${product.title}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />
      <div class="product-badge">${product.category || 'Uncategorized'}</div>
    </div>
    <div class="product-body">
      <div class="product-meta">
        <span class="rating">★ ${product.rating?.toFixed(1) || '4.5'}</span>
        <span class="price">${formatCurrency(product.price)}</span>
      </div>
      <h3>${product.title}</h3>
      <p>${product.description.substring(0, 105)}...</p>
      <div class="product-actions">
        <button class="btn-primary" type="button">Add to Cart</button>
        <button class="btn-secondary wishlist-remove" type="button">Remove</button>
      </div>
    </div>
  `;

  card.querySelector('.btn-primary')?.addEventListener('click', () => addToCart(product));
  card.querySelector('.wishlist-remove')?.addEventListener('click', async () => {
    await toggleWishlist(product);
    if (document.querySelector('#wishlist-grid')) {
      await loadWishlist();
    }
  });

  return card;
};

const loadWishlist = async () => {
  const grid = document.querySelector('#wishlist-grid');
  if (!grid) return;
  setLoading(grid);
  const wishlist = await getWishlist();
  grid.innerHTML = '';
  if (!wishlist.length) {
    grid.innerHTML = '<div class="empty-state">Your wishlist is empty.</div>';
    return;
  }
  wishlist.forEach((product) => grid.appendChild(renderWishlistItem(product)));
};

const handleCartGridClick = async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const cartItem = button.closest('.cart-item');
  const productId = cartItem?.dataset.productId;
  if (!productId) return;

  if (action === 'update') {
    const quantity = cartItem.querySelector('.quantity-input')?.value || '1';
    await updateCartItem(productId, quantity);
  }

  if (action === 'remove') {
    await removeCartItem(productId);
  }
};

const loadCart = async () => {
  try {
    const grid = document.querySelector('#cart-grid');
    const totalEl = document.querySelector('#cart-total');
    const checkoutBtn = document.querySelector('#checkout-btn');
    if (!grid || !totalEl) return;

    if (!grid.dataset.listenerAttached) {
      grid.addEventListener('click', handleCartGridClick);
      grid.dataset.listenerAttached = 'true';
    }

    setLoading(grid);
    const cart = await getActiveCart();

    grid.innerHTML = '';
    if (cart.length === 0) {
      grid.innerHTML = '<div class="empty-state">Your cart is empty. Add items to get started.</div>';
      totalEl.textContent = '';
      if (checkoutBtn) checkoutBtn.style.display = 'none';
      updateCartBadge(0);
      return;
    }

    cart.forEach((item) => grid.appendChild(renderCartItem(item)));
    const total = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
    totalEl.textContent = `Order total: ${formatCurrency(total)}`;
    if (checkoutBtn) checkoutBtn.style.display = 'inline-flex';
    updateCartBadge(cart.reduce((sum, item) => sum + item.quantity, 0));
  } catch (error) {
    showMessage(error.message);
  }
};

const updateCartItem = async (productId, quantity) => {
  const qty = Math.max(1, Number(quantity) || 1);

  if (isAuthenticated()) {
    try {
      const serverCart = await fetchJSON(`${API_BASE}/cart/update`, {
        method: 'POST',
        headers: { ...authHeader() },
        body: JSON.stringify({ productId, quantity: qty }),
      });
      saveCartFromServer(serverCart);
      showMessage('Cart updated', 'success');
      updateCartBadge(serverCart.reduce((sum, item) => sum + item.quantity, 0));
      await loadCart();
      return;
    } catch (error) {
      showMessage(error.message);
      return;
    }
  }

  const cart = updateLocalCartItem(productId, qty);
  showMessage('Cart updated', 'success');
  updateCartBadge(cart.reduce((sum, item) => sum + item.quantity, 0));
  await loadCart();
};

const removeCartItem = async (productId) => {
  if (isAuthenticated()) {
    try {
      const serverCart = await fetchJSON(`${API_BASE}/cart/remove`, {
        method: 'POST',
        headers: { ...authHeader() },
        body: JSON.stringify({ productId }),
      });
      saveCartFromServer(serverCart);
      showMessage('Item removed', 'success');
      await loadCart();
      updateCartBadge(serverCart.reduce((sum, item) => sum + item.quantity, 0));
      return;
    } catch (error) {
      showMessage(error.message);
      return;
    }
  }

  const cart = removeFromLocalCart(productId);
  showMessage('Item removed', 'success');
  await loadCart();
  updateCartBadge(cart.reduce((sum, item) => sum + item.quantity, 0));
};

const checkout = async () => {
  if (!isAuthenticated()) {
    showMessage('Please login to place an order.', 'error');
    window.location.href = '/login.html';
    return;
  }

  window.location.href = '/checkout.html';
};


const renderOrderCard = (order) => {
  const card = document.createElement('article');
  card.className = 'order-card';
  const productLines = order.items.map((item) => `<li>${item.title} × ${item.quantity}</li>`).join('');
  card.innerHTML = `
    <div class="order-top">
      <div>
        <h3>Order ${order._id.slice(-6)}</h3>
        <p>${new Date(order.createdAt).toLocaleDateString()}</p>
      </div>
      <span class="order-status ${order.status}">${order.status}</span>
    </div>
    <p class="order-total">Total: ${formatCurrency(order.total)}</p>
    <ul class="order-items">${productLines}</ul>
  `;
  return card;
};

const loadOrders = async () => {
  try {
    if (!getToken()) {
      window.location.href = '/login.html';
      return;
    }

    const list = document.querySelector('#orders-list');
    if (!list) return;

    setLoading(list);
    const orders = await fetchJSON(`${API_BASE}/orders/mine`, {
      headers: authHeader(),
    });

    list.innerHTML = '';
    if (orders.length === 0) {
      list.innerHTML = '<div class="empty-state">No orders placed yet.</div>';
      return;
    }

    orders.forEach((order) => list.appendChild(renderOrderCard(order)));
  } catch (error) {
    showMessage(error.message);
  }
};

const initPage = async () => {
  updateAuthLink();
  if (isAuthenticated()) {
    await syncLocalCartToServer();
    await syncLocalWishlistToServer();
  }
  await getCartCount();
  await getWishlist();

  if (document.querySelector('#product-grid')) {
    await loadCategories();
    // wire both header and main search/category controls to client-side filtering
    const mainSearch = document.querySelector('#search-input');
    const topSearch = document.querySelector('#top-search-input');
    const mainCat = document.querySelector('#category-select');
    const topCat = document.querySelector('#top-category-select');

    const onFilterChange = () => {
      // apply filters directly from cache for instant response
      if (productsCache) applyFilters(productsCache);
      else loadProducts();
    };

    mainSearch?.addEventListener('input', onFilterChange);
    topSearch?.addEventListener('input', onFilterChange);
    mainCat?.addEventListener('change', onFilterChange);
    topCat?.addEventListener('change', onFilterChange);

    await loadProducts();
  }

  if (document.querySelector('#cart-grid')) {
    await loadCart();
    const checkoutBtn = document.querySelector('#checkout-btn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', checkout);
  }

  if (document.querySelector('#wishlist-grid')) {
    await loadWishlist();
  }

  if (document.querySelector('#orders-list')) {
    await loadOrders();
  }
};

window.addEventListener('DOMContentLoaded', initPage);
