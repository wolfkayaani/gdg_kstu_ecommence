/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { Star, ShieldCheck, RotateCcw, Truck, ChevronLeft, ShoppingBag } from 'lucide-react';

export const ProductDetails: React.FC = () => {
  const { selectedProduct, addToCart, setActiveView } = useApp();
  const [qty, setQty] = useState(1);

  if (!selectedProduct) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-4">No product selected</p>
        <button 
          onClick={() => setActiveView('home')}
          className="px-4 py-2 bg-amber-400 rounded-md font-bold"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const renderStars = (rating: number) => {
    const stars = [];
    const floorRating = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4.5 w-4.5 ${
            i <= floorRating
              ? 'text-amber-500 fill-amber-500'
              : i - rating < 1 && i - rating > 0
              ? 'text-amber-500 fill-amber-300'
              : 'text-gray-300'
          }`}
        />
      );
    }
    return stars;
  };

  const handleAddToCart = async () => {
    await addToCart(selectedProduct.id, qty);
    setActiveView('cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Back Button */}
      <button
        onClick={() => setActiveView('home')}
        className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-amber-600 mb-6 transition-colors group cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
        <span>Back to search results</span>
      </button>

      {/* Main Grid: Left (Image), Middle (Product Info), Right (Buy Box) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        {/* Left Column: Product Image (4 cols on lg) */}
        <div className="lg:col-span-5 flex items-center justify-center bg-gray-50/50 rounded-xl p-6 min-h-[300px] lg:min-h-[450px]">
          <img
            src={selectedProduct.image}
            alt={selectedProduct.name}
            referrerPolicy="no-referrer"
            className="max-h-[380px] object-contain"
          />
        </div>

        {/* Middle Column: Specs & Details (4 cols on lg) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div>
            <span className="text-xs font-bold text-amber-600 tracking-wider uppercase block mb-1">
              {selectedProduct.category}
            </span>
            <h1 className="text-2xl font-extrabold text-gray-900 leading-tight mb-2">
              {selectedProduct.name}
            </h1>
            
            {/* Rating summary */}
            <div className="flex items-center gap-2">
              <div className="flex items-center">{renderStars(selectedProduct.rating)}</div>
              <span className="text-sm font-bold text-amber-600">{selectedProduct.rating}</span>
              <span className="text-gray-300">|</span>
              <span className="text-sm font-semibold text-blue-600 hover:text-amber-600 transition-colors cursor-pointer">
                {selectedProduct.reviewsCount.toLocaleString()} customer ratings
              </span>
            </div>
          </div>

          <hr className="border-gray-200" />

          {/* Pricing Row */}
          <div>
            <div className="flex items-baseline gap-1 text-gray-900 mb-1">
              <span className="text-sm font-semibold">$</span>
              <span className="text-3xl font-extrabold">{Math.floor(selectedProduct.price)}</span>
              <span className="text-sm font-bold">{(selectedProduct.price % 1).toFixed(2).substring(2)}</span>
            </div>
            <p className="text-xs text-gray-500">Prices include import fees deposit. Free returns.</p>
          </div>

          <hr className="border-gray-200" />

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2">About this item</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {selectedProduct.description}
            </p>
          </div>

          {/* Specs List Mock */}
          <div className="mt-2">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Specifications</h4>
            <table className="text-sm w-full">
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-2 font-semibold text-gray-500 w-1/3">Brand</td>
                  <td className="py-2 text-gray-900">amz-mvp Signature</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-2 font-semibold text-gray-500">Condition</td>
                  <td className="py-2 text-gray-900">Brand New</td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-gray-500">Availability</td>
                  <td className="py-2 text-gray-900">
                    {selectedProduct.stock > 0 ? `${selectedProduct.stock} units in stock` : 'Out of Stock'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Buy Box (3 cols on lg) */}
        <div className="lg:col-span-3">
          <div className="border border-gray-200 rounded-xl p-5 bg-gray-50/50 flex flex-col gap-4">
            {/* Price section */}
            <div>
              <div className="flex items-baseline gap-1 text-gray-900">
                <span className="text-sm font-semibold">$</span>
                <span className="text-2xl font-extrabold">{Math.floor(selectedProduct.price)}</span>
                <span className="text-xs font-bold">{(selectedProduct.price % 1).toFixed(2).substring(2)}</span>
              </div>
              <p className="text-xs text-green-700 font-bold mt-1">FREE delivery tomorrow</p>
              <p className="text-[11px] text-gray-500">Or fastest delivery tonight by 10 PM</p>
            </div>

            {/* Stock indicator */}
            <div>
              {selectedProduct.stock > 0 ? (
                <div>
                  <span className="text-lg font-bold text-green-700 block">In Stock</span>
                  <span className="text-xs text-gray-600 block">Ships immediately from local warehouse.</span>
                </div>
              ) : (
                <div>
                  <span className="text-lg font-bold text-red-600 block">Temporarily Out of Stock</span>
                  <span className="text-xs text-gray-600 block">We are working hard to restock soon.</span>
                </div>
              )}
            </div>

            {/* Qty Selector */}
            {selectedProduct.stock > 0 && (
              <div className="flex items-center gap-3">
                <label htmlFor="qty" className="text-xs font-bold text-gray-600">Qty:</label>
                <select
                  id="qty"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="bg-white border border-gray-300 rounded px-2.5 py-1.5 text-sm outline-none focus:border-amber-500 cursor-pointer"
                >
                  {Array.from({ length: Math.min(10, selectedProduct.stock) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Add to Cart Actions */}
            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleAddToCart}
                disabled={selectedProduct.stock === 0}
                className={`w-full h-11 rounded-full font-bold text-sm transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
                  selectedProduct.stock === 0
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300'
                    : 'bg-amber-400 hover:bg-amber-500 text-gray-900 shadow-sm hover:shadow active:scale-[0.98]'
                }`}
              >
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span>{selectedProduct.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-col gap-2 pt-3 border-t border-gray-200">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Truck className="h-4 w-4 text-gray-400 shrink-0" />
                <span>Ships from amz-mvp warehouse</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <ShieldCheck className="h-4 w-4 text-gray-400 shrink-0" />
                <span>Secure payments & data privacy</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <RotateCcw className="h-4 w-4 text-gray-400 shrink-0" />
                <span>Returnable within 30 days of receipt</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
