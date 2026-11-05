import React from 'react';
import { useApp } from '../../context/AppContext';
import { HeroSection } from './HeroSection';
import { ProductCard } from './ProductCard';
import { ServiceCard } from './ServiceCard';
import { BusinessCard } from './BusinessCard';
import { InteractiveMapView } from './InteractiveMapView';
import { 
  Filter, 
  Map, 
  LayoutGrid, 
  Sparkles, 
  Store, 
  Briefcase, 
  ArrowRight, 
  Truck,
  CheckCircle2,
  X
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../data/initialData';

export const DiscoverView: React.FC = () => {
  const {
    products,
    services,
    businesses,
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedNeighborhood,
    setSelectedNeighborhood,
    selectedPriceType,
    setSelectedPriceType,
    selectedDeliveryFilter,
    setSelectedDeliveryFilter,
    viewMode,
    setViewMode,
    setActiveTab
  } = useApp();

  // Filter products
  const filteredProducts = products.filter(p => {
    // Only approved & published for public discovery
    if (p.publicationStatus !== 'published' || p.moderationStatus === 'restricted' || p.moderationStatus === 'rejected') {
      return false;
    }

    // Text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match = p.title.toLowerCase().includes(q) || 
                    p.description.toLowerCase().includes(q) || 
                    p.category.toLowerCase().includes(q) ||
                    (p.brand && p.brand.toLowerCase().includes(q));
      if (!match) return false;
    }

    // Category filter
    if (selectedCategory !== 'All' && p.category !== selectedCategory) {
      return false;
    }

    // Price type filter
    if (selectedPriceType === 'exact' && p.priceType !== 'exact') return false;
    if (selectedPriceType === 'request' && p.priceType !== 'request') return false;

    // Delivery filter
    if (selectedDeliveryFilter === 'delivery_available' && !p.delivery?.available) return false;

    // Neighborhood filter
    if (selectedNeighborhood !== 'All') {
      const biz = businesses.find(b => b.id === p.businessId);
      const inNeighborhood = biz?.branches.some(br => 
        br.neighborhood.toLowerCase().includes(selectedNeighborhood.toLowerCase()) ||
        br.city.toLowerCase().includes(selectedNeighborhood.toLowerCase())
      );
      if (!inNeighborhood) return false;
    }

    return true;
  });

  // Filter services
  const filteredServices = services.filter(s => {
    if (s.publicationStatus !== 'published' || s.moderationStatus === 'restricted') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
    }
    if (selectedCategory !== 'All' && s.category !== selectedCategory) return false;
    return true;
  });

  // Featured Businesses
  const featuredBusinesses = businesses.filter(b => b.featured);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <HeroSection />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Filter Bar & View Toggle */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 pr-2 border-r border-slate-200">
              <Filter className="w-3.5 h-3.5 text-[#1455B8]" />
              <span>Filters:</span>
            </div>

            {/* Category Filter Pills (Interactive Segmented controls) */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-semibold focus:outline-none"
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* Price Type Filter */}
            <select
              value={selectedPriceType}
              onChange={(e) => setSelectedPriceType(e.target.value)}
              className="py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-semibold focus:outline-none"
            >
              <option value="all">Any Price Type</option>
              <option value="exact">Exact XAF Prices Only</option>
              <option value="request">Price on Request Only</option>
            </select>

            {/* Delivery Filter */}
            <select
              value={selectedDeliveryFilter}
              onChange={(e) => setSelectedDeliveryFilter(e.target.value)}
              className="py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-semibold focus:outline-none"
            >
              <option value="all">Any Delivery Status</option>
              <option value="delivery_available">Delivery Available</option>
            </select>

            {(selectedCategory !== 'All' || selectedPriceType !== 'all' || selectedDeliveryFilter !== 'all' || selectedNeighborhood !== 'All') && (
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedPriceType('all');
                  setSelectedDeliveryFilter('all');
                  setSelectedNeighborhood('All');
                }}
                className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 ml-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* List vs Map View Mode Toggle (SRS §4.7) */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'list' 
                  ? 'bg-white text-slate-900 shadow-2xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>

            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'map' 
                  ? 'bg-[#1455B8] text-white shadow-2xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Douala Map</span>
            </button>
          </div>

        </div>

        {/* If Map View is Selected */}
        {viewMode === 'map' ? (
          <InteractiveMapView />
        ) : (
          <>
            {/* Section 1: Featured Businesses in Cameroon */}
            <div className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#FF8A00]" />
                    <h2 className="text-lg font-bold text-slate-900">Featured Verified Showrooms</h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Accredited physical stores & service providers in Douala and Yaoundé
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('businesses')}
                  className="text-xs font-bold text-[#1455B8] hover:underline flex items-center gap-1"
                >
                  <span>View All Businesses</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredBusinesses.slice(0, 3).map(b => (
                  <BusinessCard key={b.id} business={b} />
                ))}
              </div>
            </div>

            {/* Section 2: Physical Products Discovery */}
            <div className="space-y-4 pt-4 border-t border-slate-200/80">
              <div className="flex items-end justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#1455B8]" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Available Products in Douala & Cameroon ({filteredProducts.length})
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Direct prices in XAF. Contact merchants directly on WhatsApp with pre-filled inquiries.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('categories')}
                  className="text-xs font-bold text-[#1455B8] hover:underline flex items-center gap-1"
                >
                  <span>Browse by Category</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredProducts.map(p => {
                    const biz = businesses.find(b => b.id === p.businessId);
                    return <ProductCard key={p.id} product={p} business={biz} />;
                  })}
                </div>
              ) : (
                <div className="py-16 text-center bg-white rounded-xl border border-slate-200 space-y-2">
                  <div className="text-sm font-bold text-slate-700">No products match your current filters</div>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Try clearing your search terms or changing your Douala neighborhood selection.
                  </p>
                </div>
              )}
            </div>

            {/* Section 3: Professional Services Discovery */}
            <div className="space-y-4 pt-6 border-t border-slate-200/80">
              <div className="flex items-end justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#FF8A00]" />
                    <h2 className="text-lg font-bold text-slate-900">Professional Services & Consulting</h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Douala Port customs clearance, architecture, IT solutions, and event couture
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('services')}
                  className="text-xs font-bold text-[#1455B8] hover:underline flex items-center gap-1"
                >
                  <span>View All Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map(s => {
                  const biz = businesses.find(b => b.id === s.businessId);
                  return <ServiceCard key={s.id} service={s} business={biz} />;
                })}
              </div>
            </div>

            {/* Promotional Banner Callout for Sellers */}
            <div className="bg-gradient-to-r from-[#103B7A] to-[#1455B8] text-white p-8 rounded-2xl shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <div className="inline-block bg-white/10 px-3 py-1 rounded text-xs font-semibold text-amber-300">
                  Grow Your Business Across Cameroon
                </div>
                <h3 className="text-xl sm:text-2xl font-black">
                  Own a Shop or Provide Services in Douala?
                </h3>
                <p className="text-xs text-blue-200 max-w-xl">
                  Get your business discovered by thousands of customers daily. Manage multiple branches, publish exact XAF prices or Price on Request, and receive inquiries straight to your WhatsApp.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('seller_portal')}
                className="px-6 py-3 bg-[#FF8A00] hover:bg-[#e67c00] text-white text-xs font-extrabold rounded-xl shadow-md transition-all whitespace-nowrap shrink-0"
              >
                Create Your Business Profile Free →
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};
