import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ServiceCard } from './ServiceCard';
import { SERVICE_CATEGORIES } from '../../data/initialData';
import { Briefcase, Filter, Search, CheckCircle2 } from 'lucide-react';

export const ServicesView: React.FC = () => {
  const { services, businesses } = useApp();
  const [selectedServiceCat, setSelectedServiceCat] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = services.filter(s => {
    if (selectedServiceCat !== 'All' && s.category !== selectedServiceCat) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1455B8] mb-1">
            <Briefcase className="w-4 h-4" />
            <span>CAMEROON PROFESSIONAL SERVICES</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Consulting, Logistics & Technical Services
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Inquire directly with accredited transit forwarders at Douala Port, chartered architects, and software engineers.
          </p>
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1455B8]"
          />
        </div>
      </div>

      {/* Service Category Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedServiceCat('All')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            selectedServiceCat === 'All' 
              ? 'bg-[#1455B8] text-white shadow-sm' 
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Services ({services.length})
        </button>

        {SERVICE_CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setSelectedServiceCat(c)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedServiceCat === c 
                ? 'bg-[#1455B8] text-white shadow-sm font-bold' 
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(s => {
          const biz = businesses.find(b => b.id === s.businessId);
          return <ServiceCard key={s.id} service={s} business={biz} />;
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
          No services match your query.
        </div>
      )}
    </div>
  );
};
