const { fetchJSON, updateAuthLink, authHeaders, showMessage, formatCurrency, API_BASE } = window.api;

const renderProductCard = (product) => {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <img src="${product.image || 'https://via.placeholder.com/400x280'}" alt="${product.title}" />
    <div>
      <h3>${product.title}</h3>
      <p>${product.description.substring(0, 120)}...</p>
      <p class="price">${formatCurrency(product.price)}</p>
      <p>Category: ${product.category}</p>
      <p>Stock: ${product.stock}</p>
      <div class="product-actions">
        <button class="btn-secondary delete-button">Delete</button>
      </div>
    </div>
  `;

  card.querySelector('.delete-button').addEventListener('click', async () => {
    try {
      await fetchJSON(`${API_BASE}/admin/products/${product._id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      loadProducts();
      showMessage('Product removed', 'success');
    } catch (error) {
      showMessage(error.message);
    }
  });

  return card;
};

const renderOrders = (orders) => {
  const list = document.querySelector('#admin-orders');
  list.innerHTML = '';
  if (!orders.length) {
    list.innerHTML = '<p class="message">No orders yet.</p>';
    return;
  }

  orders.forEach((order) => {
    const card = document.createElement('article');
    card.className = 'order-card';
    const items = order.items.map((item) => `<li>${item.title} × ${item.quantity}</li>`).join('');
    card.innerHTML = `
      <h3>Order ${order._id.slice(-6)}</h3>
      <p><strong>User:</strong> ${order.user?.name || 'Unknown'}</p>
      <p><strong>Email:</strong> ${order.user?.email || 'Unknown'}</p>
      <p>Status: <span class="status-pill">${order.status}</span></p>
      <p>Total: ${formatCurrency(order.total)}</p>
      <ul>${items}</ul>
    `;
    list.appendChild(card);
  });
};

const loadProducts = async () => {
  try {
    const products = await fetchJSON(`${API_BASE}/products`);
    const container = document.querySelector('#admin-products');
    container.innerHTML = '';
    products.forEach((item) => container.appendChild(renderProductCard(item)));
  } catch (error) {
    showMessage(error.message);
  }
};

const loadOrders = async () => {
  try {
    const orders = await fetchJSON(`${API_BASE}/admin/orders`, { headers: authHeaders() });
    renderOrders(orders);
  } catch (error) {
    showMessage(error.message);
  }
};

const handleCreateProduct = async (event) => {
  event.preventDefault();
  const title = document.querySelector('#title').value.trim();
  const description = document.querySelector('#description').value.trim();
  const category = document.querySelector('#category').value.trim();
  const price = Number(document.querySelector('#price').value);
  const stock = Number(document.querySelector('#stock').value);
  const image = document.querySelector('#image').value.trim();

  try {
    await fetchJSON(`${API_BASE}/admin/products`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ title, description, category, price, stock, image }),
    });
    document.querySelector('#product-form').reset();
    await loadProducts();
    showMessage('Product created successfully', 'success');
  } catch (error) {
    showMessage(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  updateAuthLink();
  document.querySelector('#product-form').addEventListener('submit', handleCreateProduct);
  loadProducts();
  loadOrders();
});
