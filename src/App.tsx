/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ProductDetails } from './components/ProductDetails.tsx';
import { Cart } from './components/Cart.tsx';
import { Checkout } from './components/Checkout.tsx';
import { OrderHistory } from './components/OrderHistory.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { ShieldAlert, ArrowUpRight, HelpCircle, Heart, Star, Sparkles, RefreshCcw } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    products,
    activeView,
    setActiveView,
    loading,
    error,
    clearError,
    selectedCategory,
    searchQuery,
    user
  } = useApp();

  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Active view router
  const renderActiveView = () => {
    if (loading) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
          <div className="animate-spin h-10 w-10 border-4 border-amber-400 border-t-transparent rounded-full mb-4"></div>
          <p className="text-gray-500 font-medium text-sm">Synchronizing database assets...</p>
        </div>
      );
    }

    switch (activeView) {
      case 'product-details':
        return <ProductDetails />;
      case 'cart':
        return <Cart />;
      case 'checkout':
        return <Checkout />;
      case 'orders':
        return <OrderHistory />;
      case 'home':
      default:
        return renderHome();
    }
  };

  // HOMEPAGE VIEW
  const renderHome = () => {
    return (
      <div className="flex-col pb-12">
        {/* Banner Hero Slider (Amazon Inspired) */}
        <div className="relative bg-[#EAEDED] min-h-[220px] sm:min-h-[340px] overflow-hidden select-none">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#EAEDED] via-transparent to-transparent z-10"></div>
          
          {/* Hero background image */}
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1600&auto=format&fit=crop&q=80" 
              alt="Holiday Deals Banner"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-90 scale-105 filter brightness-95"
            />
          </div>

          {/* Hero Promo details overlay */}
          <div className="absolute inset-0 flex items-center z-20 px-6 sm:px-12 max-w-7xl mx-auto">
            <div className="max-w-md bg-white/95 backdrop-blur-xs p-6 sm:p-8 rounded-xl shadow-xl border border-white/20">
              <span className="text-xs font-extrabold text-amber-600 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> SUMMER DEALS OUTLET
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
                Upgrade your lifestyle. Save up to <span className="text-amber-500 font-black">40% off</span>.
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-2">
                Discover super fast shipping, secure database checkouts, and premium electronics designed for your setup.
              </p>
              
              <div className="mt-5 flex gap-2.5">
                <button 
                  onClick={() => {
                    const el = document.getElementById('catalog-grid');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-2 bg-amber-400 hover:bg-amber-500 text-gray-950 font-extrabold text-xs rounded-full transition-all cursor-pointer shadow-sm hover:shadow"
                >
                  Shop the Sale
                </button>
                <button 
                  onClick={() => {
                    setActiveView('orders');
                  }}
                  className="px-5 py-2 bg-gray-900 hover:bg-gray-800 text-white font-extrabold text-xs rounded-full transition-all cursor-pointer"
                >
                  Track Past Orders
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Catalog Section */}
        <div id="catalog-grid" className="max-w-7xl mx-auto px-4 -mt-12 sm:-mt-24 relative z-20">
          
          {/* Header query indicator summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-lg text-gray-950">
                {searchQuery 
                  ? `Search results for "${searchQuery}"` 
                  : selectedCategory !== 'All' 
                    ? `Explore ${selectedCategory}` 
                    : 'Recommended Products for You'
                }
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {products.length} {products.length === 1 ? 'product' : 'products'} available in active catalog
              </p>
            </div>

            {/* Quick stats mock badge */}
            <div className="flex gap-4 items-center">
              <span className="text-xs font-semibold text-gray-400 flex items-center gap-1.5 border border-gray-200/60 px-3 py-1.5 rounded-lg">
                <ShieldAlert className="h-4 w-4 text-green-600" /> Secure SSL Server
              </span>
            </div>
          </div>

          {/* Catalog products grid */}
          {products.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-16 text-center shadow-xs">
              <h3 className="text-lg font-bold text-gray-900 mb-1">No products match your criteria.</h3>
              <p className="text-sm text-gray-500 mb-4">Try checking your spelling or clearing search filters to explore items.</p>
              <button 
                onClick={() => {
                  window.location.reload();
                }}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-500 rounded-full font-bold text-xs text-gray-900 cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans">
      {/* Top Banner alert */}
      <div className="bg-[#1a2332] text-white py-1.5 px-4 text-center text-xs border-b border-gray-800">
        <p className="font-medium tracking-wide">
          🎉 <span className="font-extrabold text-amber-400">Exclusive MVP:</span> Register or Sign-In to unlock a persistent shopping cart & secure local order checkout!
        </p>
      </div>

      {/* Navigation Header */}
      <Navbar onOpenAuth={() => setAuthModalOpen(true)} />

      {/* Custom Global Error Banner */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 py-3.5 px-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center text-xs font-semibold text-red-800">
            <span className="leading-relaxed">{error}</span>
            <button 
              onClick={clearError}
              className="px-2.5 py-1 bg-red-100 hover:bg-red-200 rounded text-red-900 cursor-pointer transition-colors"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Main active view content */}
      <main className="flex-1 flex flex-col">
        {renderActiveView()}
      </main>

      {/* Footer block */}
      <footer className="bg-[#232f3e] text-white pt-12 border-t border-gray-700/50">
        {/* Footer Top Links */}
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-gray-700">
          <div>
            <h5 className="font-extrabold text-sm text-gray-100 uppercase tracking-wider mb-4">Get to Know Us</h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="hover:underline cursor-pointer">About amz-mvp</li>
              <li className="hover:underline cursor-pointer">Corporate Careers</li>
              <li className="hover:underline cursor-pointer">Sustainability Initiatives</li>
              <li className="hover:underline cursor-pointer">Press Center</li>
            </ul>
          </div>
          <div>
            <h5 className="font-extrabold text-sm text-gray-100 uppercase tracking-wider mb-4">Make Money with Us</h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="hover:underline cursor-pointer">Sell products on amz</li>
              <li className="hover:underline cursor-pointer">Sell on amz Business</li>
              <li className="hover:underline cursor-pointer">Become an Affiliate</li>
              <li className="hover:underline cursor-pointer">Advertise Your Products</li>
            </ul>
          </div>
          <div>
            <h5 className="font-extrabold text-sm text-gray-100 uppercase tracking-wider mb-4">E-Commerce Security</h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="hover:underline cursor-pointer">SSL Credentials Info</li>
              <li className="hover:underline cursor-pointer">JWT Token Auth Architecture</li>
              <li className="hover:underline cursor-pointer">PostgreSQL Relational DB Design</li>
              <li className="hover:underline cursor-pointer">PCI Compliance Sandbox</li>
            </ul>
          </div>
          <div>
            <h5 className="font-extrabold text-sm text-gray-100 uppercase tracking-wider mb-4">Let Us Help You</h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="hover:underline cursor-pointer">Tracking Package Shipments</li>
              <li className="hover:underline cursor-pointer">Return & Replacement Policies</li>
              <li className="hover:underline cursor-pointer">amz Assistant Help Center</li>
              <li className="hover:underline cursor-pointer">Submit Server Tickets</li>
            </ul>
          </div>
        </div>

        {/* Footer bottom bar */}
        <div className="bg-[#131921] py-8 text-center text-xs text-gray-400">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 font-extrabold text-lg text-white">
              <span>amz</span><span className="text-amber-400 font-medium">mvp</span>
            </div>
            
            <p className="text-[11px] leading-relaxed">
              © 2026 amz-mvp, Inc. or its mock affiliates. This e-commerce app is built as an interactive premium MVP demonstration featuring dynamic JWT Auth, and a file-backed relational persistence manager.
            </p>
          </div>
        </div>
      </footer>

      {/* Login / Registration Modal Overlay */}
      {authModalOpen && (
        <AuthModal onClose={() => setAuthModalOpen(false)} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
