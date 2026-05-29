const API_BASE = window.location.origin && window.location.origin !== 'null' ? `${window.location.origin}/api` : '/api';

const getQueryParam = (key) => {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
};

const renderReviewItem = (review) => {
  return `
    <article class="review-card">
      <div class="review-header">
        <strong>${review.name || 'Anonymous'}</strong>
        <span class="review-rating">★ ${Number(review.rating).toFixed(1)}</span>
      </div>
      <p>${review.comment || 'No comment provided.'}</p>
      <small>${new Date(review.createdAt).toLocaleDateString()}</small>
    </article>
  `;
};

const loadProductReviews = async (productId) => {
  const reviewContainer = document.querySelector('#product-reviews');
  if (!reviewContainer) return;
  reviewContainer.innerHTML = '<div class="loader"></div>';

  try {
    const reviewData = await fetchJSON(`${API_BASE}/products/${productId}/reviews`);
    if (!reviewData.reviews || !reviewData.reviews.length) {
      reviewContainer.innerHTML = '<div class="empty-state">No reviews yet. Be the first to review this product.</div>';
      return;
    }

    reviewContainer.innerHTML = `
      <div class="review-summary">
        <strong>${reviewData.averageRating.toFixed(1)} ★</strong>
        <span>${reviewData.reviewCount} review${reviewData.reviewCount === 1 ? '' : 's'}</span>
      </div>
      ${reviewData.reviews.map(renderReviewItem).join('')}
    `;
  } catch (error) {
    reviewContainer.innerHTML = `<div class="empty-state">Unable to load reviews: ${error.message}</div>`;
  }
};

const loadRelatedProducts = async (productId) => {
  const relatedGrid = document.querySelector('#related-products');
  if (!relatedGrid) return;
  relatedGrid.innerHTML = '<div class="loader"></div>';

  try {
    const products = await fetchJSON(`${API_BASE}/products/${productId}/related`);
    if (!products.length) {
      relatedGrid.innerHTML = '<div class="empty-state">No related products available.</div>';
      return;
    }

    relatedGrid.innerHTML = products.map((product) => `
      <article class="product-card related-card">
        <img loading="lazy" decoding="async" src="${safeImage(product.image)}" alt="${product.title}" />
        <div class="product-body">
          <h4>${product.title}</h4>
          <p>${formatCurrency(product.price)}</p>
          <a href="/product.html?id=${product._id}" class="btn-secondary">View</a>
        </div>
      </article>
    `).join('');
  } catch (error) {
    relatedGrid.innerHTML = '<div class="empty-state">Unable to load related products.</div>';
  }
};

const renderProductDetails = (product) => {
  const container = document.querySelector('#product-view');
  if (!container) return;

  const wishlisted = isWishlisted(product._id);
  container.innerHTML = `
    <div class="product-view-image">
      <img loading="lazy" decoding="async" src="${safeImage(product.image)}" alt="${product.title}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />
    </div>
    <div class="product-view-details">
      <div class="product-badge">${product.category || 'Uncategorized'}</div>
      <h1>${product.title}</h1>
      <div class="product-view-meta">
        <span class="rating">★ ${product.averageRating?.toFixed(1) || product.rating?.toFixed(1) || '4.5'}</span>
        <span class="stock">${product.stock ?? 0} in stock</span>
      </div>
      <p class="product-price">${formatCurrency(product.price)}</p>
      <p>${product.description}</p>
      <div class="product-actions">
        <button id="add-to-cart" class="btn-primary">Add to Cart</button>
        <button id="toggle-wishlist" class="btn-secondary wishlist-btn" type="button">${wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}</button>
        <a class="btn-secondary" href="/">Back to shop</a>
      </div>
      <div class="product-review-panel">
        <h3>Customer reviews</h3>
        <div id="product-reviews" class="review-list"></div>
        <form id="review-form" class="review-form">
          <label>Rating</label>
          <select id="review-rating">
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Very good</option>
            <option value="3">3 - Good</option>
            <option value="2">2 - Fair</option>
            <option value="1">1 - Poor</option>
          </select>
          <label>Review</label>
          <textarea id="review-comment" rows="3" placeholder="Share your thoughts"></textarea>
          <button type="submit" class="btn-primary">Submit review</button>
        </form>
      </div>
      <div class="related-products-section">
        <h3>Related products</h3>
        <div id="related-products" class="product-grid related-grid"></div>
      </div>
    </div>
  `;

  const addButton = document.querySelector('#add-to-cart');
  addButton?.addEventListener('click', async () => {
    try {
      await addToCart(product);
      showMessage('Product added to cart', 'success');
    } catch (error) {
      showMessage(error.message);
    }
  });

  const wishlistButton = document.querySelector('#toggle-wishlist');
  const updateWishlistText = () => {
    const wishlistedNow = isWishlisted(product._id);
    wishlistButton.textContent = wishlistedNow ? 'Remove from Wishlist' : 'Add to Wishlist';
  };

  const reviewForm = document.querySelector('#review-form');

  wishlistButton?.addEventListener('click', async () => {
    try {
      await toggleWishlist(product);
      updateWishlistText();
      showMessage(isWishlisted(product._id) ? 'Added to wishlist' : 'Removed from wishlist', 'success');
    } catch (error) {
      showMessage(error.message);
    }
  });

  reviewForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!getToken()) {
      window.location.href = '/login.html';
      return;
    }

    const rating = Number(document.querySelector('#review-rating')?.value || 0);
    const comment = document.querySelector('#review-comment')?.value.trim();

    try {
      await fetchJSON(`${API_BASE}/products/${product._id}/reviews`, {
        method: 'POST',
        headers: { ...authHeader() },
        body: JSON.stringify({ rating, comment }),
      });
      showMessage('Review submitted', 'success');
      document.querySelector('#review-comment').value = '';
      loadProductReviews(product._id);
    } catch (error) {
      showMessage(error.message);
    }
  });

  loadProductReviews(product._id);
  loadRelatedProducts(product._id);
};

const loadProduct = async () => {
  const id = getQueryParam('id');
  const view = document.querySelector('#product-view');
  if (!id) {
    if (view) view.textContent = 'Product not found.';
    return;
  }

  try {
    const product = await fetchJSON(`${API_BASE}/products/${id}`);
    renderProductDetails(product);
  } catch (error) {
    if (view) view.textContent = error.message;
  }
};

window.addEventListener('DOMContentLoaded', loadProduct);
