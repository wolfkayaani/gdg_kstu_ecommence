/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { Trash2, ShieldCheck, ArrowRight, ShoppingCart } from 'lucide-react';

export const Cart: React.FC = () => {
  const { cart, products, updateCartQuantity, removeFromCart, setActiveView, user } = useApp();

  // Combine cart items with full product details
  const cartWithProducts = cart.map((cartItem) => {
    const product = products.find((p) => p.id === cartItem.productId);
    return {
      ...cartItem,
      product,
    };
  }).filter((item) => item.product !== undefined);

  const cartSubtotal = cartWithProducts.reduce((acc, item) => {
    return acc + (item.product!.price * item.quantity);
  }, 0);

  const totalItemsCount = cartWithProducts.reduce((acc, item) => acc + item.quantity, 0);

  const handleQtyChange = (productId: string, newQty: number) => {
    updateCartQuantity(productId, newQty);
  };

  const handleCheckoutClick = () => {
    if (cart.length === 0) return;
    setActiveView('checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-gray-900 mb-6">Shopping Cart</h1>

      {cartWithProducts.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
          <div className="bg-amber-100 rounded-full h-16 w-16 flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="h-8 w-8 text-amber-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Your Shopping Cart is empty.</h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
            Explore our massive catalog of premium electronics, fashion, home essentials, and books to add items to your cart.
          </p>
          <button
            onClick={() => setActiveView('home')}
            className="px-6 py-3 bg-amber-400 hover:bg-amber-500 text-gray-900 font-bold rounded-full transition-colors shadow-sm cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Cart items list (8 cols on lg) */}
          <div className="lg:col-span-8 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-end border-b border-gray-200 pb-3 mb-6">
              <h2 className="font-bold text-lg text-gray-900">Items</h2>
              <span className="text-sm font-semibold text-gray-500">Price</span>
            </div>

            <div className="flex flex-col gap-6">
              {cartWithProducts.map((item) => (
                <div 
                  key={item.productId}
                  className="flex flex-col sm:flex-row gap-4 pb-6 border-b border-gray-100 last:border-none last:pb-0"
                >
                  {/* Item Image */}
                  <div className="h-28 w-28 shrink-0 bg-gray-50 border border-gray-100 rounded-md p-2 flex items-center justify-center self-center sm:self-start">
                    <img
                      src={item.product!.image}
                      alt={item.product!.name}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-gray-900 hover:text-amber-600 transition-colors cursor-pointer leading-snug line-clamp-2">
                        {item.product!.name}
                      </h4>
                      <p className="text-[11px] text-green-700 font-bold mt-1">In Stock</p>
                      <p className="text-xs text-gray-400 mt-0.5">Eligible for FREE Shipping</p>
                    </div>

                    {/* Quantity Selector & Delete Button */}
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-500">Qty:</span>
                        <select
                          value={item.quantity}
                          onChange={(e) => handleQtyChange(item.productId, Number(e.target.value))}
                          className="bg-white border border-gray-300 rounded px-1.5 py-1 text-xs outline-none focus:border-amber-500 cursor-pointer"
                        >
                          {Array.from({ length: Math.min(10, item.product!.stock) }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>

                      <span className="text-gray-300">|</span>

                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-xs text-red-600 hover:text-red-800 flex items-center gap-1 cursor-pointer font-medium"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Item Price */}
                  <div className="sm:text-right font-extrabold text-sm text-gray-900 shrink-0 self-start">
                    ${(item.product!.price * item.quantity).toFixed(2)}
                    {item.quantity > 1 && (
                      <span className="block text-[11px] font-medium text-gray-400 mt-0.5">
                        (${item.product!.price.toFixed(2)} each)
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Subtotal in Bottom of List */}
            <div className="text-right border-t border-gray-200 pt-4 mt-6">
              <p className="text-sm font-semibold text-gray-700">
                Subtotal ({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}):{' '}
                <span className="text-lg font-extrabold text-gray-900">${cartSubtotal.toFixed(2)}</span>
              </p>
            </div>
          </div>

          {/* Right Column: Checkout Summary (4 cols on lg) */}
          <div className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col gap-5">
            {/* Delivery threshold check */}
            <div className="bg-green-50 border border-green-100 rounded-lg p-3 text-xs text-green-800">
              <span className="font-bold">Your order qualifies for FREE Shipping!</span> Select this option at checkout.
            </div>

            {/* Price Box */}
            <div>
              <p className="text-base font-semibold text-gray-700">
                Subtotal ({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}):
              </p>
              <p className="text-3xl font-extrabold text-gray-950 mt-1">${cartSubtotal.toFixed(2)}</p>
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckoutClick}
              className="w-full h-11 bg-amber-400 hover:bg-amber-500 text-gray-900 text-sm font-extrabold rounded-full transition-all duration-200 cursor-pointer shadow-sm flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </button>

            {/* Security Notice */}
            <div className="pt-4 border-t border-gray-100 flex gap-2.5 items-start text-xs text-gray-500">
              <ShieldCheck className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-gray-700 leading-tight">Secure Transactions</p>
                <p className="mt-0.5">We encrypt your personal credentials and credit data during checkout summaries.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
