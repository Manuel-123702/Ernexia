import React from 'react';
import { useApp } from '../../context/AppContext';
import { PRODUCT_CATEGORIES, SERVICE_CATEGORIES } from '../../data/initialData';
import { ProductCard } from './ProductCard';
import { ServiceCard } from './ServiceCard';
import { Layers, ArrowRight, Sparkles } from 'lucide-react';

export const CategoriesView: React.FC = () => {
  const { 
    products, 
    services, 
    businesses, 
    selectedCategory, 
    setSelectedCategory,
    setActiveTab 
  } = useApp();

  const allCategories = [...PRODUCT_CATEGORIES, ...SERVICE_CATEGORIES];

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  const filteredServices = selectedCategory === 'All'
    ? services
    : services.filter(s => s.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1455B8] mb-1">
          <Layers className="w-4 h-4" />
          <span>ERNEXIA CATEGORIES DIRECTORY</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Explore by Category
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
          Browse specialized sectors across physical computing, African luxury couture, Douala Port logistics, and civil architecture.
        </p>
      </div>

      {/* Category Buttons Carousel */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
            selectedCategory === 'All' 
              ? 'bg-[#1455B8] text-white shadow-sm' 
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Offerings ({products.length + services.length})
        </button>

        {allCategories.map(cat => {
          const count = products.filter(p => p.category === cat).length + services.filter(s => s.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat 
                  ? 'bg-[#1455B8] text-white shadow-sm font-bold' 
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Products under this category */}
      {filteredProducts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-base font-bold text-slate-900">
              Products in {selectedCategory === 'All' ? 'All Categories' : selectedCategory} ({filteredProducts.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(p => {
              const biz = businesses.find(b => b.id === p.businessId);
              return <ProductCard key={p.id} product={p} business={biz} />;
            })}
          </div>
        </div>
      )}

      {/* Services under this category */}
      {filteredServices.length > 0 && (
        <div className="space-y-4 pt-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-base font-bold text-slate-900">
              Services in {selectedCategory === 'All' ? 'All Categories' : selectedCategory} ({filteredServices.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map(s => {
              const biz = businesses.find(b => b.id === s.businessId);
              return <ServiceCard key={s.id} service={s} business={biz} />;
            })}
          </div>
        </div>
      )}

      {filteredProducts.length === 0 && filteredServices.length === 0 && (
        <div className="py-16 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
          No listings currently registered in this category.
        </div>
      )}
    </div>
  );
};
