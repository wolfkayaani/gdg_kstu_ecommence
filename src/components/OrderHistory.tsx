/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { ShoppingBag, ChevronRight, Truck, Package, MapPin } from 'lucide-react';

export const OrderHistory: React.FC = () => {
  const { orders, fetchOrders, setActiveView } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      await fetchOrders();
      setLoading(false);
    };
    loadOrders();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-amber-400 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-500 text-sm">Retrieving order records...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-gray-950 mb-6">Your Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
          <div className="bg-amber-100 rounded-full h-16 w-16 flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8 text-amber-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">You haven't placed any orders yet.</h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
            Find electronics, fashion wear, books, or kitchen items in our catalogue and place your first mock order today!
          </p>
          <button
            onClick={() => setActiveView('home')}
            className="px-6 py-3 bg-amber-400 hover:bg-amber-500 text-gray-900 font-bold rounded-full transition-colors shadow-sm cursor-pointer"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => {
            const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div 
                key={order.id} 
                className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:border-gray-300 transition-colors"
              >
                {/* Order Header / Metadata bar */}
                <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex flex-wrap gap-4 justify-between items-center text-xs">
                  <div className="flex flex-wrap gap-6 text-gray-600">
                    <div>
                      <p className="uppercase font-bold text-gray-500 mb-0.5">Order Placed</p>
                      <p className="font-semibold text-gray-800">{dateStr}</p>
                    </div>
                    <div>
                      <p className="uppercase font-bold text-gray-500 mb-0.5">Total Charge</p>
                      <p className="font-semibold text-gray-800">${order.total.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="uppercase font-bold text-gray-500 mb-0.5">Ship To</p>
                      <div className="group relative cursor-pointer text-blue-600 hover:text-amber-600 transition-colors font-semibold">
                        <span>{order.shippingAddress.name}</span>
                        {/* Address hover detail */}
                        <div className="absolute left-0 top-5 bg-white border border-gray-200 p-3 rounded-lg shadow-xl hidden group-hover:block w-48 z-10 text-gray-800 leading-normal font-normal">
                          <p className="font-bold border-b border-gray-100 pb-1 mb-1">{order.shippingAddress.name}</p>
                          <p>{order.shippingAddress.street}</p>
                          <p>{order.shippingAddress.city}, {order.shippingAddress.zipCode}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="uppercase font-bold text-gray-500 mb-0.5">Order ID</p>
                    <p className="font-mono text-gray-800 font-bold">{order.id}</p>
                  </div>
                </div>

                {/* Order Body / Items list */}
                <div className="p-6">
                  {/* Status indicator banner */}
                  <div className="flex items-center gap-2 mb-5 pb-3 border-b border-gray-100">
                    <div className="bg-green-100 p-1.5 rounded-full">
                      <Truck className="h-4.5 w-4.5 text-green-700" />
                    </div>
                    <div>
                      <p className="font-extrabold text-sm text-gray-900">Status: {order.status}</p>
                      <p className="text-xs text-gray-500">Shipped with standard mock-couriers. Estimated delivery tomorrow.</p>
                    </div>
                  </div>

                  {/* List items */}
                  <div className="flex flex-col gap-4">
                    {order.items.map((item, index) => (
                      <div 
                        key={index} 
                        className="flex gap-4 items-center sm:items-start"
                      >
                        {/* Product Thumbnail */}
                        <div className="h-20 w-20 bg-gray-50 border border-gray-100 rounded-md p-1.5 flex items-center justify-center shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>

                        {/* Product descriptions */}
                        <div className="flex-1">
                          <h4 className="font-bold text-sm text-gray-900 leading-snug line-clamp-2 hover:text-amber-600 cursor-pointer">
                            {item.name}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1">Quantity: <span className="font-bold text-gray-800">{item.quantity}</span></p>
                          <p className="text-xs font-bold text-amber-600 mt-0.5">${item.priceAtPurchase.toFixed(2)} each</p>
                        </div>

                        {/* CTA mock buy-again button */}
                        <div className="hidden sm:block shrink-0">
                          <button
                            onClick={() => {
                              setActiveView('home');
                            }}
                            className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            Buy it again
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
