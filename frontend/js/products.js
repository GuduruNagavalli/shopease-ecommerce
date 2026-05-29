const { fetchJSON, updateAuthLink, authHeaders, formatCurrency, API_BASE } = window.api;

const FALLBACK_PRODUCTS = [
  {
    _id: 'fallback-iphone',
    title: 'iPhone 15 Pro',
    description: 'Experience industry-leading performance with Apple A17 Pro and advanced cameras.',
    price: 1299.99,
    rating: 4.8,
    category: 'Smartphones',
    image: 'https://cdn.pixabay.com/photo/2017/03/12/22/48/apple-2136090_1280.jpg',
  },
  {
    _id: 'fallback-galaxy',
    title: 'Samsung Galaxy S24',
    description: 'Enjoy a vibrant AMOLED display, long battery life, and flagship speed.',
    price: 999.99,
    rating: 4.7,
    category: 'Smartphones',
    image: 'https://cdn.pixabay.com/photo/2014/09/23/18/07/smartphone-459281_1280.jpg',
  },
  {
    _id: 'fallback-macbook',
    title: 'MacBook Air M3',
    description: 'Ultra-thin notebook with incredible battery life and powerful Apple Silicon.',
    price: 1299.99,
    rating: 4.9,
    category: 'Laptops',
    image: 'https://cdn.pixabay.com/photo/2014/05/02/21/50/home-office-336373_1280.jpg',
  },
  {
    _id: 'fallback-dell',
    title: 'Dell XPS Laptop',
    description: 'Premium Windows laptop with InfinityEdge display and responsive keyboard.',
    price: 1199.99,
    rating: 4.6,
    category: 'Laptops',
    image: 'https://cdn.pixabay.com/photo/2016/03/26/22/13/laptop-1280538_1280.jpg',
  },
];

const createProductCard = (product) => {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <img loading="lazy" decoding="async" src="${product.image || 'https://via.placeholder.com/400x280?text=Image+not+available'}" alt="${product.title}" onerror="this.onerror=null;this.src='https://via.placeholder.com/400x280?text=Image+not+available'" />
    <div>
      <h3>${product.title}</h3>
      <p>${product.description.substring(0, 110)}...</p>
      <div class="price">${formatCurrency(product.price)}</div>
      <div class="product-actions">
        <a class="btn-primary" href="product.html?id=${product._id}">Details</a>
      </div>
    </div>
  `;
  return card;
};

const loadCategories = async () => {
  try {
    const categories = await fetchJSON(`${API_BASE}/products/categories`);
    const select = document.querySelector('#category-select');
    select.innerHTML = '<option value="">All categories</option>';
    categories.forEach((category) => {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category;
      select.appendChild(option);
    });
  } catch (error) {
    console.error(error.message);
  }
};

const loadProducts = async () => {
  const search = document.querySelector('#search-input').value.trim();
  const category = document.querySelector('#category-select').value;
  const grid = document.querySelector('#product-grid');
  if (!grid) return;

  try {
    const products = await fetchJSON(`${API_BASE}/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`);
    grid.innerHTML = '';
    if (!products.length) {
      grid.innerHTML = '<p class="message">No products found. Try a different search.</p>';
      return;
    }
    products.forEach((product) => grid.appendChild(createProductCard(product)));
  } catch (error) {
    grid.innerHTML = '';
    FALLBACK_PRODUCTS.forEach((product) => grid.appendChild(createProductCard(product)));
    const messageEl = document.querySelector('#message');
    if (messageEl) {
      messageEl.textContent = 'Unable to load products from server. Showing fallback products.';
      messageEl.style.color = '#d9534f';
    }
    console.error(error.message);
  }
};

window.addEventListener('DOMContentLoaded', async () => {
  updateAuthLink();
  await loadCategories();
  await loadProducts();

  document.querySelector('#search-input').addEventListener('input', loadProducts);
  document.querySelector('#category-select').addEventListener('change', loadProducts);
});
