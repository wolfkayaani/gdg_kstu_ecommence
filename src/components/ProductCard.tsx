/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Product } from '../types.ts';
import { useApp } from '../context/AppContext.tsx';
import { Star, ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setSelectedProduct, setActiveView, user } = useApp();

  const handleProductClick = () => {
    setSelectedProduct(product);
    setActiveView('product-details');
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const floorRating = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product.id, 1);
  };

  return (
    <div 
      onClick={handleProductClick}
      className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl hover:border-gray-300 transition-all duration-300 cursor-pointer flex flex-col group h-full"
    >
      {/* Product Image Panel */}
      <div className="relative aspect-square w-full bg-gray-50 overflow-hidden flex items-center justify-center p-4">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
        {product.isFeatured && (
          <span className="absolute top-2 left-2 bg-amber-400 text-gray-900 text-[10px] font-extrabold uppercase px-2 py-1 rounded shadow-sm tracking-wider">
            Best Seller
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-2 right-2 bg-red-100 text-red-800 text-[10px] font-bold px-2 py-1 rounded">
            Only {product.stock} left!
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
            <span className="bg-gray-100 border border-gray-300 text-gray-600 text-xs font-bold uppercase px-3 py-1.5 rounded-md">
              Temporarily Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Content details panel */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category Tag */}
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-1">
            {product.category}
          </span>

          {/* Product Title */}
          <h4 className="font-semibold text-sm text-gray-900 line-clamp-2 hover:text-amber-600 transition-colors mb-1.5 leading-snug">
            {product.name}
          </h4>

          {/* Ratings Summary */}
          <div className="flex items-center gap-1.5 mb-2.5">
            <div className="flex items-center">{renderStars(product.rating)}</div>
            <span className="text-xs font-semibold text-blue-600 hover:text-amber-600 transition-colors">
              {product.reviewsCount.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Price and CTA */}
        <div>
          {/* Price */}
          <div className="flex items-baseline gap-1 mb-3">
            <span className="text-xs font-medium text-gray-600">$</span>
            <span className="text-xl font-extrabold text-gray-900 leading-none">
              {Math.floor(product.price)}
            </span>
            <span className="text-xs font-bold text-gray-900 self-start pt-0.5">
              {(product.price % 1).toFixed(2).substring(2)}
            </span>
            <span className="text-xs text-gray-500 ml-1.5">FREE Delivery</span>
          </div>

          {/* CTA: Add to Cart button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`w-full h-9 rounded-full flex items-center justify-center gap-2 text-xs font-bold transition-all duration-200 cursor-pointer ${
              product.stock === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300'
                : 'bg-amber-400 hover:bg-amber-500 text-gray-900 shadow-sm hover:shadow active:scale-[0.98]'
            }`}
          >
            <ShoppingCart className="h-4 w-4 shrink-0" />
            <span>{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
