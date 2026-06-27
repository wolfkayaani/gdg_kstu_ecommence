/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, CartItem, Order, ActiveView } from '../types.ts';

interface AppContextType {
  user: User | null;
  token: string | null;
  cart: CartItem[];
  products: Product[];
  orders: Order[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string;
  activeView: ActiveView;
  selectedProduct: Product | null;
  login: (email: string, passwordPlain: string) => Promise<boolean>;
  register: (name: string, email: string, passwordPlain: string) => Promise<boolean>;
  logout: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setActiveView: (view: ActiveView) => void;
  setSelectedProduct: (product: Product | null) => void;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  placeOrder: (shippingAddress: { name: string; street: string; city: string; zipCode: string }) => Promise<Order>;
  fetchProducts: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('amz_jwt_token'));
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQueryState] = useState<string>('');
  const [selectedCategory, setSelectedCategoryState] = useState<string>('All');
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Clear global error
  const clearError = () => setError(null);

  // Helper for API headers
  const getHeaders = () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  // Set Search Query & filter product catalog
  const setSearchQuery = (query: string) => {
    setSearchQueryState(query);
  };

  // Set selected category & fetch filtered
  const setSelectedCategory = (category: string) => {
    setSelectedCategoryState(category);
  };

  // Fetch all products
  const fetchProducts = async () => {
    try {
      let url = '/api/products';
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All') {
        params.append('category', selectedCategory);
      }
      if (searchQuery) {
        params.append('search', searchQuery);
      }
      const queryStr = params.toString();
      if (queryStr) {
        url += `?${queryStr}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to retrieve products catalog');
      const data = await res.json();
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Error fetching products');
    }
  };

  // Load products whenever search query or category changes
  useEffect(() => {
    fetchProducts();
  }, [searchQuery, selectedCategory]);

  // Authenticate using Token on Mount
  useEffect(() => {
    const initializeSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: getHeaders(),
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          // Load cart & orders
          await fetchCart(token);
          await loadUserOrders(token);
        } else {
          // Token is invalid/expired
          logout();
        }
      } catch (err) {
        console.error('Session initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeSession();
  }, [token]);

  // Load Cart
  const fetchCart = async (authToken: string) => {
    try {
      const res = await fetch('/api/cart', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });
      if (res.ok) {
        const cartData = await res.json();
        setCart(cartData);
      }
    } catch (err) {
      console.error('Failed to load shopping cart:', err);
    }
  };

  // Load User Orders
  const loadUserOrders = async (authToken: string) => {
    try {
      const res = await fetch('/api/orders', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });
      if (res.ok) {
        const ordersData = await res.json();
        setOrders(ordersData);
      }
    } catch (err) {
      console.error('Failed to load order history:', err);
    }
  };

  // Public wrapper for orders
  const fetchOrders = async () => {
    if (token) {
      await loadUserOrders(token);
    }
  };

  // Register User
  const register = async (name: string, email: string, passwordPlain: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: passwordPlain }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      localStorage.setItem('amz_jwt_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setCart([]);
      setOrders([]);
      return true;
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      return false;
    }
  };

  // Login User
  const login = async (email: string, passwordPlain: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: passwordPlain }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }

      localStorage.setItem('amz_jwt_token', data.token);
      setToken(data.token);
      setUser(data.user);
      // Fetch user's cart and orders immediately after login
      await fetchCart(data.token);
      await loadUserOrders(data.token);
      return true;
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      return false;
    }
  };

  // Logout User
  const logout = () => {
    localStorage.removeItem('amz_jwt_token');
    setToken(null);
    setUser(null);
    setCart([]);
    setOrders([]);
    setActiveView('home');
    setSelectedProduct(null);
  };

  // Add Item to Cart
  const addToCart = async (productId: string, quantity: number) => {
    if (!user) {
      setError('Please sign in to add products to your cart');
      return;
    }

    try {
      const currentItem = cart.find(item => item.productId === productId);
      const newQuantity = (currentItem?.quantity || 0) + quantity;

      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ productId, quantity: newQuantity }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update cart');
      }

      setCart(data.cart);
    } catch (err: any) {
      setError(err.message || 'Error updating cart');
    }
  };

  // Update Cart Quantity Directly
  const updateCartQuantity = async (productId: string, quantity: number) => {
    if (!user) return;

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ productId, quantity }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update cart');
      }

      setCart(data.cart);
    } catch (err: any) {
      setError(err.message || 'Error updating cart quantity');
    }
  };

  // Remove Item from Cart
  const removeFromCart = async (productId: string) => {
    if (!user) return;

    try {
      const res = await fetch('/api/cart/remove', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ productId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to remove product from cart');
      }

      setCart(data.cart);
    } catch (err: any) {
      setError(err.message || 'Error removing item from cart');
    }
  };

  // Submit checkout order
  const placeOrder = async (shippingAddress: { name: string; street: string; city: string; zipCode: string }): Promise<Order> => {
    if (!user) {
      throw new Error('You must be signed in to place an order');
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ shippingAddress }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Order submission failed');
      }

      // Order created successfully, cart is cleared
      setCart([]);
      setOrders(prev => [data.order, ...prev]);
      // Reload products to update stocks
      await fetchProducts();
      return data.order;
    } catch (err: any) {
      setError(err.message || 'Order placement failed');
      throw err;
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        cart,
        products,
        orders,
        loading,
        error,
        searchQuery,
        selectedCategory,
        activeView,
        selectedProduct,
        login,
        register,
        logout,
        setSearchQuery,
        setSelectedCategory,
        setActiveView,
        setSelectedProduct,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        placeOrder,
        fetchProducts,
        fetchOrders,
        clearError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
