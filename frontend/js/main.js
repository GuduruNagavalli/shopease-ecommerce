const { fetchJSON, updateAuthLink, formatCurrency, API_BASE } = window.api;

const createProductCard = (product) => {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <img src="${product.image || 'https://via.placeholder.com/350x250'}" alt="${product.title}" />
    <div>
      <h3>${product.title}</h3>
      <p>${product.description.substring(0, 120)}...</p>
      <div class="price">${formatCurrency(product.price)}</div>
      <div class="product-actions">
        <a class="btn-primary" href="product.html?id=${product._id}">View</a>
      </div>
    </div>
  `;
  return card;
};

const loadFeaturedProducts = async () => {
  try {
    const products = await fetchJSON(`${API_BASE}/products?search=&category=`);
    const grid = document.querySelector('#featured-grid');
    if (!grid) return;
    grid.innerHTML = '';
    products.slice(0, 6).forEach((product) => grid.appendChild(createProductCard(product)));
  } catch (error) {
    console.error(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  updateAuthLink();
  loadFeaturedProducts();
});
