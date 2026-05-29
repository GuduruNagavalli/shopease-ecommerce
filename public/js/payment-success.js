const getQueryParam = (key) => {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
};

const loadSuccessPage = async () => {
  if (!getToken()) {
    window.location.href = '/login.html';
    return;
  }

  const orderId = getQueryParam('orderId');
  const detailsEl = document.querySelector('#order-details');
  if (!orderId || !detailsEl) return;

  setLoading(detailsEl);

  try {
    const order = await fetchJSON(`${API_BASE}/orders/${orderId}`, {
      headers: authHeader(),
    });

    detailsEl.innerHTML = `
      <div class="order-success-summary">
        <div><strong>Order:</strong> ${order._id}</div>
        <div><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</div>
        <div><strong>Status:</strong> ${order.status}</div>
        <div><strong>Payment:</strong> ${order.paymentMethod.toUpperCase()}</div>
        <div><strong>Total Paid:</strong> ${formatCurrency(order.total)}</div>
      </div>
      <div class="order-success-items">
        <h4>Items</h4>
        <ul>${order.items.map((item) => `<li>${item.title} × ${item.quantity}</li>`).join('')}</ul>
      </div>
    `;
  } catch (error) {
    detailsEl.innerHTML = `<div class="empty-state">Unable to load order details: ${error.message}</div>`;
  }
};

window.addEventListener('DOMContentLoaded', loadSuccessPage);
