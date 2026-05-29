const getSelectedPaymentMethod = () => {
  return document.querySelector('input[name="payment-method"]:checked')?.value || 'cod';
};

const formatLineItem = (item) => {
  return `<div class="order-line"><span>${item.title} × ${item.quantity}</span><span>${formatCurrency(item.price * item.quantity)}</span></div>`;
};

const loadCheckoutSummary = async () => {
  if (!getToken()) {
    window.location.href = '/login.html';
    return;
  }

  const summaryEl = document.querySelector('#order-summary');
  if (!summaryEl) return;

  setLoading(summaryEl);
  const cart = await getActiveCart();

  if (!cart.length) {
    summaryEl.innerHTML = '<div class="empty-state">Your cart is empty. Add items before checkout.</div>';
    document.querySelector('#place-order')?.setAttribute('disabled', 'disabled');
    return;
  }

  summaryEl.innerHTML = cart.map(formatLineItem).join('');
  const subtotal = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  document.querySelector('#subtotal-amount').textContent = formatCurrency(subtotal);
  document.querySelector('#discount-amount').textContent = formatCurrency(0);
  document.querySelector('#total-amount').textContent = formatCurrency(subtotal);
};

const applyCoupon = async () => {
  const code = document.querySelector('#coupon-code')?.value.trim();
  if (!code) {
    document.querySelector('#coupon-feedback').textContent = 'Enter a coupon code to apply.';
    return;
  }

  try {
    const coupon = await fetchJSON(`${API_BASE}/coupons/verify?code=${encodeURIComponent(code)}`, {
      headers: authHeader(),
    });

    const subtotal = parseFloat(document.querySelector('#subtotal-amount')?.textContent.replace(/[^0-9.-]+/g, '')) || 0;
    let discount = coupon.type === 'fixed' ? coupon.value : (subtotal * coupon.value) / 100;
    discount = Math.min(discount, subtotal);
    document.querySelector('#discount-amount').textContent = formatCurrency(discount);
    document.querySelector('#total-amount').textContent = formatCurrency(subtotal - discount);
    document.querySelector('#coupon-feedback').textContent = `Coupon applied: ${coupon.code}`;
    document.querySelector('#coupon-feedback').style.color = '#1e7f50';
    document.querySelector('#apply-coupon').dataset.appliedCoupon = coupon.code;
  } catch (error) {
    document.querySelector('#coupon-feedback').textContent = error.message;
    document.querySelector('#coupon-feedback').style.color = '#d9534f';
    document.querySelector('#apply-coupon').removeAttribute('data-applied-coupon');
  }
};

const submitCheckout = async () => {
  if (!getToken()) {
    window.location.href = '/login.html';
    return;
  }

  try {
    const shippingAddress = document.querySelector('#shipping-address')?.value.trim();
    if (!shippingAddress) {
      showMessage('Please enter a shipping address.', 'error');
      return;
    }

    const paymentMethod = getSelectedPaymentMethod();
    const couponCode = document.querySelector('#apply-coupon')?.dataset.appliedCoupon || '';
    const order = await fetchJSON(`${API_BASE}/orders`, {
      method: 'POST',
      headers: authHeader(),
      body: JSON.stringify({ shippingAddress, paymentMethod, couponCode }),
    });

    clearLocalCart();
    localStorage.removeItem('checkout_coupon');
    window.location.href = `/payment-success.html?orderId=${order._id}`;
  } catch (error) {
    showMessage(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const applyButton = document.querySelector('#apply-coupon');
  const placeOrderButton = document.querySelector('#place-order');

  loadCheckoutSummary();
  applyButton?.addEventListener('click', applyCoupon);
  placeOrderButton?.addEventListener('click', submitCheckout);
});
