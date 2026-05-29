const { fetchJSON, updateAuthLink, authHeaders, showMessage, formatCurrency, API_BASE } = window.api;

const renderCartRow = (item) => {
  const card = document.createElement('article');
  card.className = 'cart-card';
  card.innerHTML = `
    <div>
      <h3>${item.product.title}</h3>
      <p>${formatCurrency(item.product.price)}</p>
      <p>Quantity: <input type="number" min="1" value="${item.quantity}" class="quantity-input" /></p>
      <p>Total: ${formatCurrency(item.product.price * item.quantity)}</p>
    </div>
    <div class="cart-actions">
      <button class="btn-primary update-button">Update</button>
      <button class="btn-secondary remove-button">Remove</button>
    </div>
  `;

  card.querySelector('.update-button').addEventListener('click', async () => {
    const quantity = Number(card.querySelector('.quantity-input').value);
    try {
      await fetchJSON(`${API_BASE}/cart/update`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ productId: item.product._id, quantity }),
      });
      loadCart();
    } catch (error) {
      showMessage(error.message);
    }
  });

  card.querySelector('.remove-button').addEventListener('click', async () => {
    try {
      await fetchJSON(`${API_BASE}/cart/remove`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ productId: item.product._id }),
      });
      loadCart();
    } catch (error) {
      showMessage(error.message);
    }
  });

  return card;
};

const loadCart = async () => {
  try {
    const cart = await fetchJSON(`${API_BASE}/cart`, { headers: authHeaders() });
    const grid = document.querySelector('#cart-grid');
    const totalEl = document.querySelector('#cart-total');
    grid.innerHTML = '';

    if (!cart.length) {
      grid.textContent = 'Your cart is empty.';
      totalEl.textContent = '';
      return;
    }

    let total = 0;
    cart.forEach((item) => {
      grid.appendChild(renderCartRow(item));
      total += item.product.price * item.quantity;
    });
    totalEl.textContent = `Total: ${formatCurrency(total)}`;
  } catch (error) {
    showMessage(error.message);
  }
};

const checkout = async () => {
  try {
    await fetchJSON(`${API_BASE}/orders`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ shippingAddress: 'Standard shipping' }),
    });
    showMessage('Order placed successfully', 'success');
    loadCart();
  } catch (error) {
    showMessage(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  updateAuthLink();
  loadCart();
  const checkoutButton = document.querySelector('#checkout-button');
  if (checkoutButton) checkoutButton.addEventListener('click', checkout);
});
