/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { LocalDb } from './src/db/local_db.ts';

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'amazon_mvp_secret_key_2026';

// Middleware for parsing JSON and urlencoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom request interface to append authenticated user details
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

// Authentication Middleware
function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired access token' });
    }
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
    };
    next();
  });
}

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// Register a new user
app.post('/api/auth/register', async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Please enter name, email, and password' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  try {
    const existingUser = LocalDb.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'A user with this email already exists' });
    }

    const newUser = await LocalDb.createUser(name, email, password);
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: newUser
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ error: error.message || 'Server error during registration' });
  }
});

// Login existing user
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password' });
  }

  try {
    const user = await LocalDb.verifyUserPassword(email, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Fetch current user details
app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(404).json({ error: 'User profile not found' });
  }
  res.json({ user: req.user });
});


// ==========================================
// PRODUCT CATALOG ROUTES
// ==========================================

// Get all products (with optional filtering)
app.get('/api/products', (req: Request, res: Response) => {
  const { category, search, id } = req.query;

  try {
    if (id) {
      const product = LocalDb.getProductById(id as string);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      return res.json(product);
    }

    let products = LocalDb.getProducts();

    if (category && category !== 'All') {
      products = products.filter((p: any) => p.category.toLowerCase() === (category as string).toLowerCase());
    }

    if (search) {
      const searchStr = (search as string).toLowerCase();
      products = products.filter(
        (p: any) =>
          p.name.toLowerCase().includes(searchStr) ||
          p.description.toLowerCase().includes(searchStr)
      );
    }

    res.json(products);
  } catch (error: any) {
    console.error('Fetch products error:', error);
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});


// ==========================================
// SHOPPING CART ROUTES (Persisted per user)
// ==========================================

// Get user's active cart items
app.get('/api/cart', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const cart = LocalDb.getCart(userId);
    res.json(cart);
  } catch (error: any) {
    console.error('Fetch cart error:', error);
    res.status(500).json({ error: 'Failed to load shopping cart' });
  }
});

// Add or update an item in user's cart
app.post('/api/cart', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { productId, quantity } = req.body;

  if (!productId || quantity === undefined) {
    return res.status(400).json({ error: 'Product ID and quantity are required' });
  }

  try {
    const userId = req.user!.id;
    const product = LocalDb.getProductById(productId);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ error: `Only ${product.stock} units are currently available in stock.` });
    }

    let cart = LocalDb.getCart(userId);
    const existingIndex = cart.findIndex((item: any) => item.productId === productId);

    if (quantity <= 0) {
      // Remove item if quantity set to 0 or negative
      cart = cart.filter((item: any) => item.productId !== productId);
    } else if (existingIndex > -1) {
      // Update quantity
      cart[existingIndex].quantity = quantity;
    } else {
      // Insert new cart item
      cart.push({ productId, quantity });
    }

    LocalDb.saveCart(userId, cart);
    res.json({ message: 'Cart updated successfully', cart });
  } catch (error: any) {
    console.error('Save cart error:', error);
    res.status(500).json({ error: 'Failed to update shopping cart' });
  }
});

// Remove product from user's cart
app.post('/api/cart/remove', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { productId } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'Product ID is required' });
  }

  try {
    const userId = req.user!.id;
    let cart = LocalDb.getCart(userId);
    cart = cart.filter((item: any) => item.productId !== productId);
    
    LocalDb.saveCart(userId, cart);
    res.json({ message: 'Item removed from cart', cart });
  } catch (error: any) {
    console.error('Remove cart item error:', error);
    res.status(500).json({ error: 'Failed to remove item from cart' });
  }
});


// ==========================================
// CHECKOUT & ORDERS ROUTES
// ==========================================

// Get logged-in user's order history
app.get('/api/orders', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const orders = LocalDb.getOrders(userId);
    res.json(orders);
  } catch (error: any) {
    console.error('Fetch orders error:', error);
    res.status(500).json({ error: 'Failed to retrieve order history' });
  }
});

// Create a new order (Checkout Flow)
app.post('/api/orders', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { shippingAddress } = req.body;

  if (!shippingAddress || !shippingAddress.name || !shippingAddress.street || !shippingAddress.city || !shippingAddress.zipCode) {
    return res.status(400).json({ error: 'Complete shipping address is required' });
  }

  try {
    const userId = req.user!.id;
    const cart = LocalDb.getCart(userId);

    if (cart.length === 0) {
      return res.status(400).json({ error: 'Your shopping cart is empty' });
    }

    // Verify stock and purchase items
    const order = LocalDb.createOrder(userId, cart, shippingAddress);
    res.status(201).json({
      message: 'Order placed successfully',
      order
    });
  } catch (error: any) {
    console.error('Create order error:', error);
    res.status(400).json({ error: error.message || 'Failed to place your order' });
  }
});


// ==========================================
// VITE AND DEVELOPMENT RUNTIME MIDDLEWARE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`E-Commerce Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
