import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { 
  Search, 
  MapPin, 
  Heart, 
  Store, 
  ShieldCheck, 
  User, 
  Menu, 
  X,
  ChevronDown,
  Building2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    role, 
    setRole, 
    activeTab, 
    setActiveTab,
    favoriteProductIds,
    businesses,
    activeSellerBusinessId,
    setActiveSellerBusinessId
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const activeSellerBusiness = businesses.find(b => b.id === activeSellerBusinessId);
  const sellerBusinesses = businesses.filter(b => b.ownerId === 'seller_emmanuel');

  const navItems = [
    { id: 'discover', label: 'Discover' },
    { id: 'categories', label: 'Categories' },
    { id: 'services', label: 'Services' },
    { id: 'businesses', label: 'Businesses' },
    { id: 'advertise', label: 'Advertise' },
  ];

  return (
    <>
      {/* Role / Persona Switcher Bar */}
      <div className="bg-[#103B7A] text-white text-xs px-4 py-2 border-b border-blue-900/50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-blue-100">
            <span className="font-semibold text-white tracking-wide">ERNEXIA CAMEROON</span>
            <span className="text-blue-300">·</span>
            <span>Douala Market Hub & Nationwide Expansion</span>
            <span className="hidden md:inline text-blue-300">·</span>
            <span className="hidden md:inline text-amber-300 font-medium">Currency: XAF (FCFA)</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-blue-200 text-xs hidden sm:inline">Active Mode:</span>
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1 bg-white/10 hover:bg-white/20 border border-white/20 rounded-md font-medium text-white transition-colors"
                title="Switch between visitor, customer, seller, and administrator personas"
              >
                {role === 'visitor' && <span>Public Visitor</span>}
                {role === 'customer' && <span>Customer (Marie-Claire)</span>}
                {role === 'seller' && (
                  <span className="flex items-center gap-1">
                    <span>Seller:</span>
                    <strong className="text-amber-300 truncate max-w-[120px]">{activeSellerBusiness?.name || 'My Business'}</strong>
                  </span>
                )}
                {role === 'admin' && <span className="text-amber-300 font-semibold">Administrator / Moderator</span>}
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {roleDropdownOpen && (
                <div 
                  className="absolute right-0 mt-1 w-64 bg-white rounded-lg shadow-xl border border-slate-200 text-slate-800 z-50 py-1 text-xs"
                  onClick={() => setRoleDropdownOpen(false)}
                >
                  <div className="px-3 py-2 font-semibold text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100">
                    Switch Persona / Role
                  </div>
                  
                  <button
                    onClick={() => { setRole('visitor'); setActiveTab('discover'); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${role === 'visitor' ? 'bg-blue-50 text-[#1455B8] font-medium' : ''}`}
                  >
                    <div>
                      <div className="font-medium">Public Visitor</div>
                      <div className="text-[11px] text-slate-500">Search & direct contact without sign-in</div>
                    </div>
                    {role === 'visitor' && <CheckCircle2 className="w-4 h-4 text-[#1455B8]" />}
                  </button>

                  <button
                    onClick={() => { setRole('customer'); setActiveTab('customer_account'); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${role === 'customer' ? 'bg-blue-50 text-[#1455B8] font-medium' : ''}`}
                  >
                    <div>
                      <div className="font-medium">Customer (Marie-Claire)</div>
                      <div className="text-[11px] text-slate-500">Saved favorites, reviews & follows</div>
                    </div>
                    {role === 'customer' && <CheckCircle2 className="w-4 h-4 text-[#1455B8]" />}
                  </button>

                  <button
                    onClick={() => { setRole('seller'); setActiveTab('seller_portal'); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${role === 'seller' ? 'bg-blue-50 text-[#1455B8] font-medium' : ''}`}
                  >
                    <div>
                      <div className="font-medium">Seller (Multi-Business Owner)</div>
                      <div className="text-[11px] text-slate-500">Manage listings, branches & ad campaigns</div>
                    </div>
                    {role === 'seller' && <CheckCircle2 className="w-4 h-4 text-[#1455B8]" />}
                  </button>

                  <button
                    onClick={() => { setRole('admin'); setActiveTab('admin_portal'); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${role === 'admin' ? 'bg-blue-50 text-[#1455B8] font-medium' : ''}`}
                  >
                    <div>
                      <div className="font-medium text-amber-700">Administrator / Moderator</div>
                      <div className="text-[11px] text-slate-500">Listing moderation & MoMo payment verify</div>
                    </div>
                    {role === 'admin' && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </button>
                </div>
              )}
            </div>

            {role === 'seller' && sellerBusinesses.length > 1 && (
              <div className="hidden lg:flex items-center gap-1.5 bg-blue-950/70 px-2.5 py-1 rounded border border-blue-800 text-[11px]">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-blue-300">Active Biz:</span>
                <select
                  value={activeSellerBusinessId}
                  onChange={(e) => setActiveSellerBusinessId(e.target.value)}
                  className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
                >
                  {sellerBusinesses.map(b => (
                    <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Header - Strictly adhering to Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
          
          {/* Zone 1: Single text/logo element wordmark */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() => setActiveTab('discover')}
              className="flex items-center gap-3 focus:outline-hidden group text-left"
            >
              <img
                src="/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png"
                alt="ERNEXIA - Cameroon's Business & Product Discovery Network"
                className="h-12 w-auto object-contain transition-transform group-hover:scale-102"
              />
            </button>
          </div>

          {/* Zone 2: 4-5 concise single-line nav links with subtle hover states */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    isActive 
                      ? 'text-[#1455B8] font-bold' 
                      : 'text-slate-600 hover:text-[#1455B8]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF8A00] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {role === 'seller' ? (
              <button
                onClick={() => setActiveTab('seller_portal')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1455B8] hover:bg-[#103B7A] rounded-lg transition-colors shadow-xs whitespace-nowrap shrink-0"
              >
                <Store className="w-4 h-4" />
                <span>Seller Dashboard</span>
              </button>
            ) : role === 'admin' ? (
              <button
                onClick={() => setActiveTab('admin_portal')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-xs whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Admin Console</span>
              </button>
            ) : role === 'customer' ? (
              <button
                onClick={() => setActiveTab('customer_account')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1455B8] bg-[#EAF3FF] hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <User className="w-4 h-4" />
                <span>My Account</span>
                {favoriteProductIds.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#FF8A00] text-white text-[10px] flex items-center justify-center font-bold">
                    {favoriteProductIds.length}
                  </span>
                )}
              </button>
            ) : (
              <button
                onClick={() => { setRole('seller'); setActiveTab('seller_portal'); }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#FF8A00] hover:bg-[#e67c00] rounded-lg transition-all shadow-sm hover:shadow whitespace-nowrap shrink-0"
              >
                <Store className="w-4 h-4" />
                <span>List Your Business</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">Navigation</div>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  activeTab === item.id 
                    ? 'bg-[#EAF3FF] text-[#1455B8] font-bold' 
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={() => { setRole('seller'); setActiveTab('seller_portal'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 text-center text-sm font-semibold bg-[#1455B8] text-white rounded-lg"
              >
                Go to Seller Platform
              </button>
              <button
                onClick={() => { setRole('admin'); setActiveTab('admin_portal'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 text-center text-sm font-semibold bg-slate-900 text-white rounded-lg"
              >
                Admin & Moderation
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
