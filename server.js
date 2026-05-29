const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');
const User = require('./models/User');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const couponRoutes = require('./routes/coupons');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/coupons', couponRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const seedProducts = async () => {

const products = [

{
title:'iPhone 15 Pro',
description:'Apple flagship smartphone',
price:1299.99,
rating:4.8,
category:'Smartphones',
image:'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500',
stock:25
},

{
title:'Samsung Galaxy S24',
description:'Samsung premium smartphone',
price:999.99,
rating:4.7,
category:'Smartphones',
image:'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500',
stock:30
},

{
title:'MacBook Air M3',
description:'Powerful Apple laptop',
price:1299.99,
rating:4.9,
category:'Laptops',
image:'https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=500',
stock:18
},

{
title:'Dell XPS Laptop',
description:'Premium Dell laptop',
price:1199.99,
rating:4.6,
category:'Laptops',
image:'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500',
stock:20
},

{
title:'Gaming Mouse',
description:'RGB gaming mouse',
price:49.99,
rating:4.5,
category:'Accessories',
image:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500',
stock:80
},

{
title:'Mechanical Keyboard',
description:'Mechanical keyboard RGB',
price:89.99,
rating:4.6,
category:'Accessories',
image:'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=500',
stock:60
},

{
title:'Apple Watch',
description:'Fitness smartwatch',
price:399.99,
rating:4.7,
category:'Wearables',
image:'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500',
stock:35
},

{
title:'Noise Smart Watch',
description:'Smart wearable',
price:79.99,
rating:4.2,
category:'Wearables',
image:'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500',
stock:40
},

{
title:'Sony Headphones',
description:'Wireless headphones',
price:199.99,
rating:4.7,
category:'Audio',
image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
stock:45
},

{
title:'Boat Earbuds',
description:'Wireless earbuds',
price:39.99,
rating:4.4,
category:'Audio',
image:'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=500',
stock:70
},

{
title:'HP Printer',
description:'Wireless printer',
price:149.99,
rating:4.3,
category:'Office',
image:'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=500',
stock:25
},

{
title:'Tablet',
description:'Portable tablet',
price:349.99,
rating:4.4,
category:'Tablets',
image:'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500',
stock:28
},

{
title:'Running Shoes',
description:'Comfort running shoes',
price:79.99,
rating:4.5,
category:'Footwear',
image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
stock:60
}

];

for(const product of products){

    await Product.findOneAndUpdate(
      { title: product.title },
      product,
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );
  }

  console.log('Seeded default products');
};

const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@shopease.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const password = process.env.ADMIN_PASSWORD || 'Admin123!';
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name: 'ShopEase Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
    });
    console.log(`Seeded default admin user: ${adminEmail}`);
  }
};

const seedCoupons = async () => {
  const coupons = [
    { code: 'SHOP10', type: 'percentage', value: 10, minOrder: 0, expiresAt: new Date('2099-12-31'), active: true },
    { code: 'SAVE25', type: 'fixed', value: 25, minOrder: 100, expiresAt: new Date('2099-12-31'), active: true },
  ];

  for (const coupon of coupons) {
    await Coupon.findOneAndUpdate(
      { code: coupon.code },
      coupon,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log('Seeded default coupons');
};

const startApp = async () => {
  await connectDB();
  await seedProducts();
  await seedAdmin();
  await seedCoupons();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startApp();