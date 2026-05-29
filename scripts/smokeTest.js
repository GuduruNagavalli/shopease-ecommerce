const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

const should = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const run = async () => {
  console.log(`Running smoke tests against ${baseUrl}`);

  const resProducts = await fetch(`${baseUrl}/api/products`);
  should(resProducts.ok, 'Products endpoint failed');
  const products = await resProducts.json();
  should(Array.isArray(products), 'Products response is not an array');
  should(products.length > 0, 'No products were returned');

  const firstProduct = products[0];
  should(firstProduct._id, 'First product has no _id');

  const resProductDetail = await fetch(`${baseUrl}/api/products/${firstProduct._id}`);
  should(resProductDetail.ok, 'Product detail endpoint failed');

  const resCategories = await fetch(`${baseUrl}/api/products/categories`);
  should(resCategories.ok, 'Product categories endpoint failed');

  const resAuthProfile = await fetch(`${baseUrl}/api/auth/profile`);
  should(resAuthProfile.status === 401, 'Auth profile should require authentication');

  const resCoupon = await fetch(`${baseUrl}/api/coupons/verify`);
  should(resCoupon.status === 401, 'Coupon verify endpoint should require authentication when no code is provided');

  console.log('Smoke tests passed successfully.');
};

run().catch((error) => {
  console.error('Smoke tests failed:', error.message);
  process.exit(1);
});
