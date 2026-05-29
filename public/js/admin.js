const renderAdminCard = (title, value, subtitle = '') => {
  return `
    <div class="admin-stat-card">
      <h4>${title}</h4>
      <p class="admin-stat-value">${value}</p>
      <p class="admin-stat-meta">${subtitle}</p>
    </div>
  `;
};

const renderProductRow = (product) => {
  return `
    <article class="admin-product-row" data-id="${product._id}">
      <div>
        <strong>${product.title}</strong>
        <p>${product.category} · ${product.stock} in stock</p>
      </div>
      <div>
        <button class="btn-secondary admin-edit" data-id="${product._id}">Edit</button>
        <button class="btn-primary admin-delete" data-id="${product._id}">Delete</button>
      </div>
    </article>
  `;
};

const loadDashboard = async () => {
  try {
    const summary = await fetchJSON(`${API_BASE}/admin/summary`, {
      headers: authHeader(),
    });

    const stats = document.querySelector('#admin-stats');
    if (stats) {
      stats.innerHTML = [
        renderAdminCard('Users', summary.totalUsers, 'Registered shoppers'),
        renderAdminCard('Orders', summary.totalOrders, 'Completed orders'),
        renderAdminCard('Products', summary.totalProducts, 'Catalog size'),
        renderAdminCard('Sales', formatCurrency(summary.totalSales), 'Revenue to date'),
      ].join('');
    }

    const chart = document.querySelector('#sales-chart');
    if (chart) {
      chart.innerHTML = summary.dailySales
        .map((day) => `<div class="sales-bar" style="--bar-value:${day.total};"><strong>${day._id}</strong><span>${formatCurrency(day.total)}</span></div>`)
        .join('');
    }
  } catch (error) {
    showMessage(error.message);
  }
};

const loadProducts = async () => {
  try {
    const products = await fetchJSON(`${API_BASE}/products`, {
      headers: authHeader(),
    });

    const productList = document.querySelector('#admin-product-list');
    if (productList) {
      productList.innerHTML = products.map(renderProductRow).join('');
      productList.querySelectorAll('.admin-delete').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.id;
          if (!id || !confirm('Delete this product permanently?')) return;
          await fetchJSON(`${API_BASE}/admin/products/${id}`, {
            method: 'DELETE',
            headers: { ...authHeader() },
          });
          await loadProducts();
          showMessage('Product deleted', 'success');
        });
      });
    }
  } catch (error) {
    showMessage(error.message);
  }
};

const handleProductSubmit = async (event) => {
  event.preventDefault();
  const title = document.querySelector('#title')?.value.trim();
  const description = document.querySelector('#description')?.value.trim();
  const price = parseFloat(document.querySelector('#price')?.value || 0);
  const image = document.querySelector('#image')?.value.trim();
  const category = document.querySelector('#category')?.value.trim();
  const stock = Number(document.querySelector('#stock')?.value || 0);

  if (!title || !description || price <= 0) {
    showMessage('Title, description and valid price are required.');
    return;
  }

  try {
    const product = await fetchJSON(`${API_BASE}/admin/products`, {
      method: 'POST',
      headers: { ...authHeader() },
      body: JSON.stringify({ title, description, price, image, category, stock }),
    });

    showMessage(`Created ${product.title}`, 'success');
    document.querySelector('#product-form')?.reset();
    await loadProducts();
  } catch (error) {
    showMessage(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const adminForm = document.querySelector('#product-form');
  adminForm?.addEventListener('submit', handleProductSubmit);
  loadDashboard();
  loadProducts();
});
