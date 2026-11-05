import React from 'react';
import { useApp } from '../../context/AppContext';
import { CAMEROON_REGIONS, PRODUCT_CATEGORIES } from '../../data/initialData';
import { Search, MapPin, CheckCircle, MessageSquare, Phone, Store, ArrowRight } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    selectedCity,
    setSelectedCity,
    selectedNeighborhood,
    setSelectedNeighborhood,
    selectedCategory,
    setSelectedCategory,
    setActiveTab
  } = useApp();

  const currentRegion = CAMEROON_REGIONS.find(r => r.name === 'Littoral');
  const doualaCity = currentRegion?.cities.find(c => c.name === 'Douala');
  const neighborhoods = doualaCity?.neighborhoods || [];

  return (
    <section className="relative overflow-hidden bg-slate-900">
      {/* Background Photography with Measured Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src="/src/assets/images/hero_douala_commercial_hub_1793883026227.jpg"
          alt="Douala Cameroon Commercial Hub"
          className="w-full h-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-slate-900/60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        
        {/* Brand Tagline & Headline */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-md border border-white/20 text-xs text-amber-300 font-semibold mb-6">
            <span>ERNEXIA</span>
            <span className="text-white/40">·</span>
            <span>Cameroon's Business & Product Discovery Network</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight" style={{ textWrap: 'balance' }}>
            Discover Products, Services & Verified Businesses Across Cameroon.
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            Locate physical shops in Douala, browse exact XAF prices, and connect directly with merchants via WhatsApp or phone. No checkout markups, no middleman cart deductions.
          </p>
        </div>

        {/* Unified Search Bar */}
        <div className="mt-8 bg-white p-3 sm:p-4 rounded-xl shadow-2xl border border-slate-200 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            
            {/* Search Input */}
            <div className="sm:col-span-5 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search laptops, suits, spices, customs freight..."
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#1455B8] rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors"
              />
            </div>

            {/* Neighborhood / City Dropdown */}
            <div className="sm:col-span-4 relative">
              <MapPin className="w-4 h-4 text-[#FF8A00] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedNeighborhood}
                onChange={(e) => setSelectedNeighborhood(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 text-sm bg-slate-50 hover:bg-slate-100/70 border border-slate-200 focus:border-[#1455B8] rounded-lg text-slate-800 focus:outline-none transition-colors appearance-none cursor-pointer"
              >
                <option value="All">All Douala & Cameroon</option>
                <optgroup label="Douala Neighborhoods">
                  {neighborhoods.map(n => (
                    <option key={n} value={n}>{n}, Douala</option>
                  ))}
                </optgroup>
                <optgroup label="Other Cities">
                  <option value="Bastos">Bastos, Yaoundé</option>
                  <option value="Centre-ville">Centre-ville, Yaoundé</option>
                  <option value="Kribi">Kribi, South Region</option>
                  <option value="Bafoussam">Bafoussam, West Region</option>
                </optgroup>
              </select>
            </div>

            {/* Primary Action Button */}
            <div className="sm:col-span-3">
              <button
                onClick={() => setActiveTab('discover')}
                className="w-full py-2.5 px-4 bg-[#1455B8] hover:bg-[#103B7A] text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>Search Network</span>
              </button>
            </div>

          </div>

          {/* Quick Categories & Suggestions */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Popular:</span>
            {['Electronics & Computers', 'Fashion & Luxury Apparel', 'Logistics, Customs & Freight', 'Architecture & Engineering'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#1455B8] text-white font-medium'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Pillar Value Proof Strip */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-white/10 text-white">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 text-[#FF8A00] shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Direct WhatsApp Chat</div>
              <div className="text-xs text-slate-300 mt-0.5">Instant seller contact with prefilled listing details</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 text-emerald-400 shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Verified Businesses</div>
              <div className="text-xs text-slate-300 mt-0.5">Physical shops vetted with RCCM registry & location</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 text-amber-400 shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold">XAF Price Transparency</div>
              <div className="text-xs text-slate-300 mt-0.5">Exact XAF amounts or clear Price-on-Request tags</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-300 shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Zero Buyer Commission</div>
              <div className="text-xs text-slate-300 mt-0.5">Pay direct to merchants upon inspection or delivery</div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
