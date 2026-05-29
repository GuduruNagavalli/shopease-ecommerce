const { fetchJSON, updateAuthLink, authHeaders, showMessage, formatCurrency, API_BASE } = window.api;

const renderProfile = (user) => {
  const profileBlock = document.querySelector('#profile-block');
  profileBlock.innerHTML = `
    <div class="profile-item"><strong>Name:</strong> ${user.name}</div>
    <div class="profile-item"><strong>Email:</strong> ${user.email}</div>
    <div class="profile-item"><strong>Role:</strong> ${user.role}</div>
  `;

  if (user.role === 'admin') {
    const adminAlert = document.querySelector('#admin-alert');
    adminAlert.innerHTML = 'You are an admin. <a class="user-link" href="admin.html">Open admin dashboard</a>.';
  }
};

const renderOrders = (orders) => {
  const list = document.querySelector('#orders-list');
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
      <p>Status: <span class="status-pill">${order.status}</span></p>
      <p>Total: ${formatCurrency(order.total)}</p>
      <p>Placed on: ${new Date(order.createdAt).toLocaleDateString()}</p>
      <ul>${items}</ul>
    `;
    list.appendChild(card);
  });
};

const loadDashboard = async () => {
  try {
    const profile = await fetchJSON(`${API_BASE}/auth/profile`, { headers: authHeaders() });
    renderProfile(profile.user);

    const orders = await fetchJSON(`${API_BASE}/orders/mine`, { headers: authHeaders() });
    renderOrders(orders);
  } catch (error) {
    showMessage(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  updateAuthLink();
  loadDashboard();
});
