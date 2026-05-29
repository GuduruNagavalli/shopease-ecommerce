const { fetchJSON, updateAuthLink, authHeaders, showMessage, formatCurrency, API_BASE, getQueryParam } = window.api;

const renderProduct = (product) => {
  const container = document.querySelector('#product-view');
  if (!container) return;
  container.innerHTML = `
    <img loading="lazy" decoding="async" src="${product.image || 'https://via.placeholder.com/540x420?text=Image+not+available'}" alt="${product.title}" onerror="this.onerror=null;this.src='https://via.placeholder.com/540x420?text=Image+not+available'" />
    <div class="details">
      <h1>${product.title}</h1>
      <p>${product.description}</p>
      <p class="price">${formatCurrency(product.price)}</p>
      <p><strong>Category:</strong> ${product.category}</p>
      <p><strong>Stock:</strong> ${product.stock}</p>
      <div class="product-actions">
        <button id="add-button" class="btn-primary">Add to Cart</button>
      </div>
    </div>
  `;

  document.querySelector('#add-button').addEventListener('click', async () => {
    try {
      await fetchJSON(`${API_BASE}/cart/add`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });
      showMessage('Product added to cart', 'success');
    } catch (error) {
      showMessage(error.message);
    }
  });
};

const loadProduct = async () => {
  const id = getQueryParam('id');
  if (!id) {
    document.querySelector('#product-view').textContent = 'Product ID not provided.';
    return;
  }
  try {
    const product = await fetchJSON(`${API_BASE}/products/${id}`);
    renderProduct(product);
  } catch (error) {
    document.querySelector('#product-view').textContent = error.message;
  }
};

window.addEventListener('DOMContentLoaded', () => {
  updateAuthLink();
  loadProduct();
});
