/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { Order } from '../types.ts';
import { CheckCircle2, ChevronRight, MapPin, CreditCard, ShoppingBag, Package } from 'lucide-react';

export const Checkout: React.FC = () => {
  const { cart, products, placeOrder, setActiveView } = useApp();
  
  // Local form states
  const [name, setName] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Combine cart with products
  const cartWithProducts = cart.map((cartItem) => {
    const product = products.find((p) => p.id === cartItem.productId);
    return {
      ...cartItem,
      product,
    };
  }).filter((item) => item.product !== undefined);

  if (cartWithProducts.length === 0 && !placedOrder) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-4">Your checkout session is empty.</p>
        <button 
          onClick={() => setActiveView('home')}
          className="px-4 py-2 bg-amber-400 rounded-md font-bold"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const subtotal = cartWithProducts.reduce((acc, item) => acc + (item.product!.price * item.quantity), 0);
  const tax = subtotal * 0.08; // 8% mock tax
  const total = subtotal + tax;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !street.trim() || !city.trim() || !zipCode.trim()) {
      setFormError('Please fill out all shipping address fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await placeOrder({
        name,
        street,
        city,
        zipCode,
      });
      setPlacedOrder(order);
    } catch (err: any) {
      setFormError(err.message || 'Failed to place the order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS CONFIRMATION RECEIPT
  if (placedOrder) {
    const arrivalDate = new Date();
    arrivalDate.setDate(arrivalDate.getDate() + 2); // 2 days shipping

    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-md text-center">
          <div className="bg-green-100 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>

          <h1 className="text-2xl font-extrabold text-gray-950 mb-1">Thank you, your order is placed!</h1>
          <p className="text-sm text-gray-500 mb-6">
            A receipt confirmation email has been sent to your registered address.
          </p>

          <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 text-left mb-8 flex flex-col gap-4">
            <div className="flex justify-between items-center pb-2.5 border-b border-gray-200 text-xs">
              <span className="text-gray-500">Order ID:</span>
              <span className="font-mono font-bold text-gray-900">{placedOrder.id}</span>
            </div>

            <div className="text-sm">
              <p className="font-bold text-gray-900 mb-1 flex items-center gap-1.5">
                <Package className="h-4 w-4 text-amber-500 shrink-0" />
                Delivery Date:
              </p>
              <p className="text-gray-700 font-semibold pl-5.5">
                {arrivalDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>

            <div className="text-sm border-t border-gray-100 pt-3">
              <p className="font-bold text-gray-900 mb-1 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-amber-500 shrink-0" />
                Shipping To:
              </p>
              <div className="text-gray-700 pl-5.5 space-y-0.5">
                <p className="font-semibold">{placedOrder.shippingAddress.name}</p>
                <p>{placedOrder.shippingAddress.street}</p>
                <p>{placedOrder.shippingAddress.city}, {placedOrder.shippingAddress.zipCode}</p>
              </div>
            </div>

            <div className="text-sm border-t border-gray-100 pt-3 flex justify-between font-bold">
              <span className="text-gray-900">Total Charged:</span>
              <span className="text-amber-600 text-base">${placedOrder.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setActiveView('orders')}
              className="px-6 h-11 bg-amber-400 hover:bg-amber-500 text-gray-900 text-sm font-bold rounded-full transition-colors cursor-pointer"
            >
              View Your Orders
            </button>
            <button
              onClick={() => setActiveView('home')}
              className="px-6 h-11 bg-white hover:bg-gray-100 text-gray-700 text-sm font-bold rounded-full border border-gray-300 transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // CHECKOUT FLOW SCREEN
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-gray-950 mb-8 border-b border-gray-200 pb-3">Checkout ({cartWithProducts.length} {cartWithProducts.length === 1 ? 'item' : 'items'})</h1>

      {formError && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm font-semibold rounded-lg p-3.5 mb-6">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Checkout steps (8 cols on lg) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Step 1: Shipping Address Form */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 mb-4 flex items-center gap-2">
              <span className="bg-amber-400 text-gray-900 h-6 w-6 rounded-full flex items-center justify-center font-extrabold text-xs">1</span>
              <span>Shipping Address</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 border border-gray-300 rounded px-3 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="123 Shopping Lane, Apt 4B"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full h-11 border border-gray-300 rounded px-3 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">City / State</label>
                <input
                  type="text"
                  required
                  placeholder="Seattle, WA"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 border border-gray-300 rounded px-3 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">ZIP / Postal Code</label>
                <input
                  type="text"
                  required
                  placeholder="98101"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  className="w-full h-11 border border-gray-300 rounded px-3 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Payment Method (Mocked as standard credit card) */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 mb-4 flex items-center gap-2">
              <span className="bg-amber-400 text-gray-900 h-6 w-6 rounded-full flex items-center justify-center font-extrabold text-xs">2</span>
              <span>Payment Method</span>
            </h2>

            <div className="bg-amber-50/50 border border-amber-200/50 rounded-lg p-4 flex gap-3.5 items-start">
              <CreditCard className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-gray-900">amz-mvp Digital Wallet (Selected)</p>
                <p className="text-xs text-gray-600 mt-0.5">Mock balance will automatically cover this order. No credit card required for MVP testing.</p>
              </div>
            </div>
          </div>

          {/* Step 3: Review Items */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 mb-4 flex items-center gap-2">
              <span className="bg-amber-400 text-gray-900 h-6 w-6 rounded-full flex items-center justify-center font-extrabold text-xs">3</span>
              <span>Review Items and Delivery</span>
            </h2>

            <div className="flex flex-col gap-4">
              {cartWithProducts.map((item) => (
                <div key={item.productId} className="flex gap-4 pb-4 border-b border-gray-100 last:border-none last:pb-0">
                  <div className="h-16 w-16 bg-gray-50 border border-gray-100 rounded p-1 flex items-center justify-center shrink-0">
                    <img
                      src={item.product!.image}
                      alt={item.product!.name}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-gray-900 leading-snug line-clamp-1">{item.product!.name}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity}</p>
                    <p className="text-xs font-bold text-amber-600 mt-1">${item.product!.price.toFixed(2)} each</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Order Pricing Box (4 cols on lg) */}
        <div className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="font-bold text-lg text-gray-950 pb-2 border-b border-gray-100">Order Summary</h3>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Items ({cartWithProducts.length}):</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping & handling:</span>
              <span className="text-green-700 font-bold">FREE</span>
            </div>
            <div className="flex justify-between text-gray-600 pb-2 border-b border-gray-100">
              <span>Estimated Tax (8%):</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-base text-gray-950 pt-1.5">
              <span>Order Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full h-11 rounded-full text-gray-900 font-extrabold text-sm transition-all duration-200 cursor-pointer shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] ${
              isSubmitting
                ? 'bg-amber-300 cursor-not-allowed text-gray-500'
                : 'bg-amber-400 hover:bg-amber-500'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>{isSubmitting ? 'Placing Order...' : 'Place Your Order'}</span>
          </button>

          <p className="text-[10px] text-gray-400 text-center leading-normal">
            By placing your order, you agree to amz-mvp e-commerce mock conditions of use and privacy policy notices.
          </p>
        </div>
      </form>
    </div>
  );
};
