/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Product, CartItem, Order } from '../types.ts';

const DB_DIR = path.resolve('./src/db');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Ensure database directory and file exist
function initializeDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const initialProducts: Product[] = [
    {
      id: 'prod-1',
      name: 'AeroSound Pro Noise Cancelling Headphones',
      description: 'Immerse yourself in pure audio bliss with industry-leading active noise cancellation, custom-tuned 40mm dynamic drivers, and up to 45 hours of continuous battery life. Features comfortable memory foam ear cups, premium matte black finish, and seamless multi-device Bluetooth pairing.',
      price: 249.99,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
      category: 'Electronics',
      rating: 4.8,
      reviewsCount: 1420,
      stock: 25,
      isFeatured: true
    },
    {
      id: 'prod-2',
      name: 'UltraWide Curved Gaming Monitor 34"',
      description: 'Take your setup to the next level with a stunning 34-inch ultra-wide curved screen. Boasting a blazing fast 144Hz refresh rate, 1ms response time, and HDR400 support. The immersive 1500R curvature mirrors the natural field of view for extreme gaming or productivity.',
      price: 499.99,
      image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
      category: 'Electronics',
      rating: 4.6,
      reviewsCount: 382,
      stock: 12,
      isFeatured: true
    },
    {
      id: 'prod-3',
      name: 'Precision Barista Espresso Machine',
      description: 'Craft perfect café-quality lattes, cappuccinos, and flat whites at home. Equipped with a professional 15-bar Italian pump, PID temperature control, and a powerful manual steam wand. Sleek stainless steel body adds elegance to any kitchen counter.',
      price: 599.99,
      image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop&q=80',
      category: 'Home & Kitchen',
      rating: 4.7,
      reviewsCount: 295,
      stock: 8,
      isFeatured: true
    },
    {
      id: 'prod-4',
      name: 'Smart Air Fryer XL (5.8 Quart)',
      description: 'Cook your favorite crispy meals with up to 85% less oil than traditional deep frying. Features 10 customizable presets, a user-friendly touch screen, and smart companion app integration to monitor cooking progress from your smartphone.',
      price: 119.99,
      image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&auto=format&fit=crop&q=80',
      category: 'Home & Kitchen',
      rating: 4.5,
      reviewsCount: 812,
      stock: 45
    },
    {
      id: 'prod-5',
      name: 'Nomad Waterproof Canvas Backpack',
      description: 'Your ultimate companion for the daily commute or weekend adventures. Handcrafted from heavy-duty waxed water-resistant canvas and full-grain leather details. Includes a dedicated padded compartment for up to a 16" laptop and numerous organizational pockets.',
      price: 89.99,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
      category: 'Fashion & Apparel',
      rating: 4.4,
      reviewsCount: 243,
      stock: 19
    },
    {
      id: 'prod-6',
      name: 'Classic Chronograph Stainless Watch',
      description: 'A timeless timepiece designed for the modern gentleman. Features a precision Japanese quartz movement, three multi-function subdials, scratch-resistant mineral crystal glass, and a solid link stainless steel strap. Water resistant to 50 meters.',
      price: 159.99,
      image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&auto=format&fit=crop&q=80',
      category: 'Fashion & Apparel',
      rating: 4.3,
      reviewsCount: 176,
      stock: 15
    },
    {
      id: 'prod-7',
      name: 'The Creative Mind: Deep Work Planner',
      description: 'Unleash your full creative potential and organize your thoughts with this premium, undated productivity planner. Made with ultra-thick, fountain-pen-friendly 120gsm paper, lay-flat thread-bound binding, and professional vegan leather cover. Scientifically structured for peak focus.',
      price: 24.99,
      image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600&auto=format&fit=crop&q=80',
      category: 'Books & Entertainment',
      rating: 4.9,
      reviewsCount: 512,
      stock: 120
    },
    {
      id: 'prod-8',
      name: 'Catan Quest: Strategy Board Game',
      description: 'The ultimate expansion pack for the legendary board game of strategy, trading, and colonization. Experience brand-new board tiles, unique resource types, dynamic weather conditions, and immersive event cards that add layers of strategic depth for 3 to 6 players.',
      price: 44.99,
      image: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=600&auto=format&fit=crop&q=80',
      category: 'Books & Entertainment',
      rating: 4.7,
      reviewsCount: 68,
      stock: 32
    }
  ];

  if (!fs.existsSync(DB_FILE)) {
    const data = {
      users: [] as any[],
      products: initialProducts,
      carts: {} as Record<string, CartItem[]>,
      orders: [] as Order[]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } else {
    // Ensure all seed products exist, if not, update database
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      if (!data.products || data.products.length === 0) {
        data.products = initialProducts;
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
      }
    } catch (e) {
      // Recreate if corrupted
      const data = {
        users: [] as any[],
        products: initialProducts,
        carts: {} as Record<string, CartItem[]>,
        orders: [] as Order[]
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    }
  }
}

// Read database file
function readDb() {
  initializeDb();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error("Failed to read local DB, returning fallback data:", err);
    return { users: [], products: [], carts: {}, orders: [] };
  }
}

// Write to database file
function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to write to local DB:", err);
  }
}

export const LocalDb = {
  // USER FUNCTIONS
  getUsers() {
    return readDb().users;
  },

  findUserByEmail(email: string) {
    const users = this.getUsers();
    return users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  },

  findUserById(id: string) {
    const users = this.getUsers();
    return users.find((u: any) => u.id === id);
  },

  async createUser(name: string, email: string, passwordPlain: string): Promise<User> {
    const dbData = readDb();
    
    // Check if user exists
    const emailExists = dbData.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      throw new Error("A user with this email already exists");
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordPlain, salt);

    const newUser = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      name,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString()
    };

    dbData.users.push(newUser);
    writeDb(dbData);

    return {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      createdAt: newUser.createdAt
    };
  },

  async verifyUserPassword(email: string, passwordPlain: string): Promise<User | null> {
    const user = this.findUserByEmail(email);
    if (!user) return null;

    const isMatch = await bcrypt.compare(passwordPlain, user.passwordHash);
    if (!isMatch) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    };
  },

  // PRODUCT FUNCTIONS
  getProducts() {
    return readDb().products;
  },

  getProductById(id: string): Product | undefined {
    return this.getProducts().find((p: Product) => p.id === id);
  },

  updateProductStock(id: string, quantityToDeduct: number) {
    const dbData = readDb();
    const product = dbData.products.find((p: Product) => p.id === id);
    if (product) {
      product.stock = Math.max(0, product.stock - quantityToDeduct);
      writeDb(dbData);
    }
  },

  // CART FUNCTIONS
  getCart(userId: string): CartItem[] {
    const carts = readDb().carts || {};
    return carts[userId] || [];
  },

  saveCart(userId: string, cartItems: CartItem[]) {
    const dbData = readDb();
    if (!dbData.carts) dbData.carts = {};
    dbData.carts[userId] = cartItems;
    writeDb(dbData);
  },

  // ORDER FUNCTIONS
  getOrders(userId?: string): Order[] {
    const orders = readDb().orders || [];
    if (userId) {
      return orders.filter((o: Order) => o.userId === userId);
    }
    return orders;
  },

  createOrder(userId: string, items: CartItem[], shippingAddress: Order['shippingAddress']): Order {
    const dbData = readDb();
    if (!dbData.orders) dbData.orders = [];

    // Form complete order items with price details
    const orderItems = items.map(cartItem => {
      const product = dbData.products.find((p: Product) => p.id === cartItem.productId);
      if (!product) {
        throw new Error(`Product with ID ${cartItem.productId} not found`);
      }
      if (product.stock < cartItem.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
      return {
        productId: product.id,
        name: product.name,
        image: product.image,
        quantity: cartItem.quantity,
        priceAtPurchase: product.price
      };
    });

    const total = orderItems.reduce((acc, item) => acc + (item.priceAtPurchase * item.quantity), 0);

    // Deduct stock
    items.forEach(cartItem => {
      const product = dbData.products.find((p: Product) => p.id === cartItem.productId);
      if (product) {
        product.stock = Math.max(0, product.stock - cartItem.quantity);
      }
    });

    const newOrder: Order = {
      id: 'ord_' + Math.random().toString(36).substr(2, 9),
      userId,
      items: orderItems,
      total: parseFloat(total.toFixed(2)),
      status: 'Pending',
      createdAt: new Date().toISOString(),
      shippingAddress
    };

    dbData.orders.unshift(newOrder);
    
    // Clear the cart
    if (dbData.carts) {
      dbData.carts[userId] = [];
    }

    writeDb(dbData);
    return newOrder;
  }
};

// Auto initialize on load
initializeDb();
