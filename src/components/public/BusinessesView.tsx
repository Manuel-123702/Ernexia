import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BusinessCard } from './BusinessCard';
import { InteractiveMapView } from './InteractiveMapView';
import { Building2, Search, MapPin, LayoutGrid, Map, Filter, CheckCircle2 } from 'lucide-react';

export const BusinessesView: React.FC = () => {
  const { businesses } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const filtered = businesses.filter(b => {
    if (verifiedOnly && b.verificationStatus !== 'verified') return false;
    if (typeFilter !== 'All' && b.businessType !== typeFilter) return false;
    if (areaFilter !== 'All') {
      const match = b.branches.some(br => br.neighborhood.toLowerCase().includes(areaFilter.toLowerCase()));
      if (!match) return false;
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      return b.name.toLowerCase().includes(q) || b.tagline.toLowerCase().includes(q) || b.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1455B8] mb-1">
            <Building2 className="w-4 h-4" />
            <span>BUSINESS DIRECTORY · DOUALA & CAMEROON</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Verified Businesses & Showrooms
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Locate physical showrooms, view branch addresses in Akwa and Bonapriso, and initiate direct communication.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start md:self-auto">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Showrooms Grid</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              viewMode === 'map' ? 'bg-[#1455B8] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map View</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          
          {/* Search */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search business names..."
              className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none"
          >
            <option value="All">All Business Models</option>
            <option value="physical_shop">Physical Shops Only</option>
            <option value="service_provider">Service Providers</option>
            <option value="hybrid">Stores with Ateliers</option>
            <option value="online_only">Online Only</option>
          </select>

          {/* Neighborhood Filter */}
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none"
          >
            <option value="All">All Locations</option>
            <option value="Akwa">Akwa, Douala</option>
            <option value="Bonanjo">Bonanjo, Douala</option>
            <option value="Bonapriso">Bonapriso, Douala</option>
            <option value="Deido">Deido, Douala</option>
            <option value="Bastos">Bastos, Yaoundé</option>
          </select>

          {/* Verified Toggle */}
          <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700 ml-2">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="rounded text-[#20A66B]"
            />
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#20A66B]" />
              <span>Verified RCCM Only</span>
            </span>
          </label>
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing {filtered.length} of {businesses.length} businesses
        </span>
      </div>

      {/* Main Content */}
      {viewMode === 'map' ? (
        <InteractiveMapView />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(b => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </div>
      )}

      {filtered.length === 0 && viewMode === 'grid' && (
        <div className="py-16 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
          No businesses match your filter criteria.
        </div>
      )}
    </div>
  );
};
