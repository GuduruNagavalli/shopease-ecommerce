# E-Commerce Web App

A full-stack e-commerce application built with HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB.

## Features

- User authentication with JWT
- Admin and user roles
- Product browsing with search and category filters
- Product details page
- Shopping cart add/remove/update
- Order placement and order history
- Admin product management and order viewing
- Responsive mobile-friendly UI
- REST APIs with error handling

## Setup

1. Install dependencies
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and configure:
   ```bash
   MONGO_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```

3. Start the server
   ```bash
   npm run dev
   ```

4. Open the app
   ```bash
   http://localhost:5000
   ```

## Folder structure

- `backend/`
  - `server.js` - Express server entry point
  - `config/db.js` - MongoDB connection
  - `models/` - Mongoose models
  - `controllers/` - API business logic
  - `routes/` - Express routes
  - `middleware/` - auth and error handlers
- `frontend/`
  - `index.html` - Home page
  - `products.html` - Product listing page
  - `product.html` - Product details page
  - `cart.html` - Shopping cart page
  - `login.html` - Login page
  - `register.html` - Register page
  - `dashboard.html` - User dashboard
  - `admin.html` - Admin dashboard
  - `css/styles.css` - UI styling
  - `js/` - frontend logic
- `.env.example` - environment file template
- `.gitignore` - ignored files

## Notes

- API routes are served under `/api`
- Frontend assets are served from the `frontend/` directory
- Use `/admin.html` after logging in as an admin user
