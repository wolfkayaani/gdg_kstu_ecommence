/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { ShoppingCart, Search, User, LogOut, Package, Menu, MapPin, X } from 'lucide-react';

interface NavbarProps {
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth }) => {
  const {
    user,
    cart,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    activeView,
    setActiveView,
    logout
  } = useApp();

  const [inputVal, setInputVal] = useState(searchQuery);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const categories = ['All', 'Electronics', 'Home & Kitchen', 'Fashion & Apparel', 'Books & Entertainment'];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(inputVal);
    setActiveView('home');
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-[#131921] text-white select-none">
      {/* Top Banner Row */}
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Left: Logo & Address */}
        <div className="flex items-center gap-6">
          <div 
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setInputVal('');
              setActiveView('home');
            }} 
            className="flex items-center gap-1.5 cursor-pointer font-sans font-extrabold text-2xl tracking-tight text-white hover:text-amber-400 transition-colors"
          >
            <span>amz</span><span className="text-amber-400 font-medium">mvp</span>
          </div>

          {/* Delivery Location Mock */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-300 hover:outline hover:outline-1 hover:outline-white p-1 rounded cursor-pointer">
            <MapPin className="h-4.5 w-4.5 text-amber-400" />
            <div>
              <p className="text-[11px] text-gray-400 leading-none">Deliver to</p>
              <p className="font-bold text-white text-xs leading-tight">
                {user ? user.name.split(' ')[0] : 'Guest'}
              </p>
            </div>
          </div>
        </div>

        {/* Center: Search Bar */}
        <form 
          onSubmit={handleSearchSubmit}
          className="flex-1 max-w-2xl h-10 flex items-center bg-white rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-amber-500 transition-shadow"
        >
          {/* Category Dropdown Selection */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="hidden sm:block h-full px-3 text-xs bg-gray-100 text-gray-700 border-r border-gray-300 outline-none focus:bg-gray-200 cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Input field */}
          <input
            type="text"
            placeholder="Search products..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="flex-1 h-full px-3 text-sm text-gray-900 outline-none placeholder-gray-400"
          />

          {/* Search Button */}
          <button 
            type="submit"
            className="h-full px-5 bg-amber-400 hover:bg-amber-500 transition-colors flex items-center justify-center text-gray-900 cursor-pointer"
          >
            <Search className="h-5 w-5 stroke-[2.5]" />
          </button>
        </form>

        {/* Right: Auth, Orders, & Cart */}
        <div className="flex items-center gap-4 text-xs">
          {/* Auth Button */}
          {user ? (
            <div className="flex items-center gap-4">
              <div className="hover:outline hover:outline-1 hover:outline-white p-1 rounded cursor-pointer leading-tight text-left">
                <p className="text-[10px] text-gray-400">Hello, {user.name.split(' ')[0]}</p>
                <p className="font-bold text-white text-xs">Account & Lists</p>
              </div>

              {/* Orders History CTA */}
              <button 
                onClick={() => setActiveView('orders')}
                className={`flex items-center gap-1 hover:outline hover:outline-1 hover:outline-white p-1 rounded cursor-pointer text-left leading-tight ${activeView === 'orders' ? 'text-amber-400 font-bold' : ''}`}
              >
                <div>
                  <p className="text-[10px] text-gray-400">Returns</p>
                  <p className="font-bold text-xs flex items-center gap-0.5">
                    <Package className="h-3.5 w-3.5 inline text-amber-400" />
                    & Orders
                  </p>
                </div>
              </button>

              {/* Logout */}
              <button 
                onClick={logout}
                className="hover:text-red-400 p-1 flex items-center gap-1 cursor-pointer font-bold"
                title="Sign Out"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1 hover:outline hover:outline-1 hover:outline-white p-1.5 rounded cursor-pointer text-left font-bold"
            >
              <User className="h-4.5 w-4.5" />
              <div>
                <p className="text-[10px] text-gray-400 font-normal">Hello, Sign in</p>
                <p className="font-bold text-xs text-white">Account & Lists</p>
              </div>
            </button>
          )}

          {/* Shopping Cart Button */}
          <button
            onClick={() => setActiveView('cart')}
            className={`relative flex items-end gap-1 hover:outline hover:outline-1 hover:outline-white p-1.5 rounded cursor-pointer ${activeView === 'cart' ? 'text-amber-400 font-bold' : ''}`}
          >
            <div className="relative">
              <ShoppingCart className="h-6 w-6 text-white" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-gray-900 text-[10px] font-bold h-4.5 w-4.5 flex items-center justify-center rounded-full border border-[#131921] animate-pulse">
                  {cartItemsCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline font-bold text-xs text-white pb-0.5">Cart</span>
          </button>
        </div>
      </div>

      {/* Bottom Category Row */}
      <div className="bg-[#232f3e] text-xs font-semibold py-2 px-4 shadow-md select-none border-t border-gray-700/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 overflow-x-auto scrollbar-none py-0.5">
            <button 
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="flex items-center gap-1 cursor-pointer text-white hover:text-amber-400 p-1 rounded"
            >
              <Menu className="h-4 w-4" /> All Categories
            </button>
            
            {categories.filter(c => c !== 'All').map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveView('home');
                }}
                className={`whitespace-nowrap px-2 py-1 rounded cursor-pointer transition-colors ${selectedCategory === cat ? 'bg-amber-400 text-gray-900 font-bold' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          
          <div className="hidden lg:flex items-center gap-4 text-gray-300">
            <span>Customer Service</span>
            <span>Registry</span>
            <span>Gift Cards</span>
            <span className="text-amber-400">⚡ Super Fast Shipping</span>
          </div>
        </div>
      </div>

      {/* Slide-out Mobile Category Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex transition-opacity duration-300">
          <div className="w-72 bg-white text-gray-900 h-full p-6 flex flex-col shadow-2xl relative animate-slide-in">
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>

            <h3 className="font-extrabold text-xl mb-6 pb-2 border-b border-gray-200 flex items-center gap-2">
              <User className="h-5 w-5 text-amber-500" /> Shop By Category
            </h3>

            <div className="flex flex-col gap-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setActiveView('home');
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-3 py-2.5 rounded-lg font-medium transition-colors cursor-pointer ${selectedCategory === cat ? 'bg-amber-100 text-amber-800' : 'hover:bg-gray-100 text-gray-700'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mt-auto border-t border-gray-200 pt-4 text-xs text-gray-500">
              <p>© 2026 amz-mvp Inc.</p>
              <p>Designed for premium full-stack scaling.</p>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)}></div>
        </div>
      )}
    </header>
  );
};
