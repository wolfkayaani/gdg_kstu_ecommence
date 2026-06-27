/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { X, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
  const { login, register, error, clearError } = useApp();
  const [isLoginTab, setIsLoginTab] = useState(true);
  
  // Input fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (!email || !password) {
      setFormError('Please fill out all required fields.');
      return;
    }

    if (!isLoginTab && !name) {
      setFormError('Please enter your name.');
      return;
    }

    setLoading(true);
    try {
      let success = false;
      if (isLoginTab) {
        success = await login(email, password);
      } else {
        success = await register(name, email, password);
      }

      if (success) {
        onClose();
      }
    } catch (err: any) {
      setFormError(err.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Auth Card Modal Container */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-10 animate-fade-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 cursor-pointer transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Brand Header */}
        <div className="bg-[#131921] text-white p-6 text-center">
          <div className="font-extrabold text-2xl tracking-tight text-white mb-1">
            <span>amz</span><span className="text-amber-400 font-medium">mvp</span>
          </div>
          <p className="text-xs text-gray-300">Sign in to sync your catalog and persistent cart</p>
        </div>

        <div className="p-6">
          {/* Tabs header */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => {
                setIsLoginTab(true);
                setFormError(null);
                clearError();
              }}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                isLoginTab
                  ? 'border-amber-500 text-gray-950'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsLoginTab(false);
                setFormError(null);
                clearError();
              }}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                !isLoginTab
                  ? 'border-amber-500 text-gray-950'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form Error or Global Error Indicator */}
          {(formError || error) && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-semibold rounded-lg p-3 mb-4 leading-normal">
              {formError || error}
            </div>
          )}

          {/* Submission Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name field (Register only) */}
            {!isLoginTab && (
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Full Name</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 h-4.5 w-4.5 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 pl-11 pr-3 border border-gray-300 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none placeholder-gray-400"
                  />
                </div>
              </div>
            )}

            {/* Email field */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 h-4.5 w-4.5 text-gray-400" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-11 pr-3 border border-gray-300 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none placeholder-gray-400"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 h-4.5 w-4.5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder={isLoginTab ? '••••••••' : 'At least 6 characters'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-11 pr-10 border border-gray-300 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full h-11 rounded-lg text-gray-950 font-bold text-sm bg-amber-400 hover:bg-amber-500 transition-colors shadow-sm flex items-center justify-center cursor-pointer ${
                loading ? 'opacity-80 cursor-not-allowed' : ''
              }`}
            >
              {loading 
                ? 'Processing...' 
                : isLoginTab 
                  ? 'Sign In' 
                  : 'Create Account'
              }
            </button>
          </form>

          {/* Prompt Toggle */}
          <div className="text-center mt-6 text-xs text-gray-500">
            {isLoginTab ? (
              <p>
                New to amz-mvp?{' '}
                <button
                  onClick={() => {
                    setIsLoginTab(false);
                    setFormError(null);
                    clearError();
                  }}
                  className="text-amber-600 font-bold hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  onClick={() => {
                    setIsLoginTab(true);
                    setFormError(null);
                    clearError();
                  }}
                  className="text-amber-600 font-bold hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
