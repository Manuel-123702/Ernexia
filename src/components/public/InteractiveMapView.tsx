import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Business } from '../../types';
import { MapPin, Navigation, Phone, MessageSquare, Star, CheckCircle2, X, Store, ArrowUpRight } from 'lucide-react';

export const InteractiveMapView: React.FC = () => {
  const { businesses, setActiveDetailBusiness, recordContactClick } = useApp();
  const [selectedPinBiz, setSelectedPinBiz] = useState<Business | null>(businesses[0] || null);
  const [activeAreaFilter, setActiveAreaFilter] = useState<string>('All');

  // Filter businesses that have physical coordinates in Douala or Cameroon
  const physicalBusinesses = businesses.filter(b => b.branches && b.branches.some(br => br.coordinates));

  // Normalized map positions for Douala commercial centers
  // Wouri river runs through, Akwa & Bonanjo on left/center, Deido north, Bonapriso south
  const getPinPosition = (biz: Business) => {
    const primary = biz.branches.find(b => b.isPrimary) || biz.branches[0];
    const n = primary?.neighborhood?.toLowerCase() || '';

    if (n.includes('bonanjo')) return { top: '65%', left: '38%', label: 'Bonanjo' };
    if (n.includes('akwa')) return { top: '48%', left: '52%', label: 'Akwa' };
    if (n.includes('bonapriso')) return { top: '75%', left: '60%', label: 'Bonapriso' };
    if (n.includes('deido')) return { top: '32%', left: '55%', label: 'Deido' };
    if (n.includes('makepe')) return { top: '22%', left: '72%', label: 'Makepe' };
    if (n.includes('bastos')) return { top: '40%', left: '85%', label: 'Bastos (Yde)' };
    return { top: '50%', left: '50%', label: primary?.city || 'Douala' };
  };

  const filteredPins = activeAreaFilter === 'All' 
    ? physicalBusinesses 
    : physicalBusinesses.filter(b => b.branches.some(br => br.neighborhood.toLowerCase().includes(activeAreaFilter.toLowerCase())));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Map Header Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">Douala Physical Business Map</span>
            <span className="text-xs text-slate-500">· {filteredPins.length} verified physical showrooms</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Click pins to view store location, working hours, and direct WhatsApp contact.
          </p>
        </div>

        {/* Neighborhood Filter Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {['All', 'Akwa', 'Bonanjo', 'Bonapriso', 'Deido'].map((area) => (
            <button
              key={area}
              onClick={() => setActiveAreaFilter(area)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                activeAreaFilter === area
                  ? 'bg-[#1455B8] text-white shadow-2xs font-semibold'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      {/* Stylized Vector Interactive Canvas Map */}
      <div className="relative w-full h-[450px] bg-[#E8EEF5] overflow-hidden select-none">
        
        {/* Stylized Wouri River / Bay Waterway */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
          <path
            d="M 0,220 Q 180,180 320,290 T 640,420 L 700,500 L 0,500 Z"
            fill="#B9D5F2"
          />
          <path
            d="M 320,290 Q 420,380 600,440"
            stroke="#95BDE5"
            strokeWidth="12"
            fill="none"
          />
          {/* Main Road Arterials: Boulevard de la Liberté / Blvd Leclerc */}
          <line x1="260" y1="120" x2="420" y2="400" stroke="#CBD5E1" strokeWidth="6" />
          <line x1="120" y1="280" x2="520" y2="280" stroke="#CBD5E1" strokeWidth="5" />
          <line x1="380" y1="220" x2="580" y2="350" stroke="#CBD5E1" strokeWidth="4" />
        </svg>

        {/* Geographic Landmark Labels */}
        <div className="absolute top-[28%] left-[20%] text-[11px] font-bold text-slate-500 uppercase tracking-widest pointer-events-none">
          Wouri Estuary
        </div>
        <div className="absolute top-[42%] left-[45%] text-[10px] font-bold text-blue-900/40 uppercase tracking-wider pointer-events-none">
          Akwa Commercial
        </div>
        <div className="absolute top-[68%] left-[32%] text-[10px] font-bold text-blue-900/40 uppercase tracking-wider pointer-events-none">
          Bonanjo Administrative
        </div>
        <div className="absolute top-[78%] left-[64%] text-[10px] font-bold text-blue-900/40 uppercase tracking-wider pointer-events-none">
          Bonapriso Residential
        </div>
        <div className="absolute top-[25%] left-[54%] text-[10px] font-bold text-blue-900/40 uppercase tracking-wider pointer-events-none">
          Deido
        </div>

        {/* Render Interactive Business Pins */}
        {filteredPins.map((biz) => {
          const pos = getPinPosition(biz);
          const isSelected = selectedPinBiz?.id === biz.id;

          return (
            <div
              key={biz.id}
              style={{ top: pos.top, left: pos.left }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
            >
              <button
                onClick={() => setSelectedPinBiz(biz)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-md transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1455B8] text-white ring-4 ring-blue-300 scale-110 z-30'
                    : 'bg-white hover:bg-blue-50 text-slate-800 border border-slate-200 hover:scale-105'
                }`}
              >
                <div className={`p-1 rounded-full ${isSelected ? 'bg-white text-[#1455B8]' : 'bg-[#1455B8] text-white'}`}>
                  <Store className="w-3 h-3" />
                </div>
                <span className="text-xs font-bold whitespace-nowrap">{biz.name.split(' ')[0]}</span>
              </button>

              {/* Pin Tooltip */}
              <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 bg-slate-900 text-white text-[10px] rounded whitespace-nowrap shadow-md pointer-events-none z-30">
                {biz.name} · {pos.label}
              </div>
            </div>
          );
        })}

        {/* Selected Business Preview Floating Card */}
        {selectedPinBiz && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-30 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <img
                  src={selectedPinBiz.logo}
                  alt={selectedPinBiz.name}
                  className="w-12 h-12 object-contain rounded-lg border border-slate-100 p-1 bg-slate-50 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-bold text-slate-900 leading-tight">
                      {selectedPinBiz.name}
                    </h4>
                    {selectedPinBiz.verificationStatus === 'verified' && (
                      <CheckCircle2 className="w-4 h-4 text-[#20A66B]" />
                    )}
                  </div>
                  
                  {selectedPinBiz.branches[0] && (
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" />
                      <span>{selectedPinBiz.branches[0].address}</span>
                    </div>
                  )}

                  <div className="text-xs text-slate-600 mt-1 flex items-center gap-2">
                    <span className="font-semibold text-slate-800">{selectedPinBiz.branches[0]?.openingHours}</span>
                    <span>·</span>
                    <span className="text-[#20A66B] font-medium">Open Now</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedPinBiz(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Actions inside card */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => setActiveDetailBusiness(selectedPinBiz)}
                className="text-xs font-semibold text-[#1455B8] hover:underline flex items-center gap-1"
              >
                <span>View Full Catalog</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    recordContactClick('whatsapp', selectedPinBiz.id, selectedPinBiz.name);
                    const phone = selectedPinBiz.whatsappNumber.replace(/[^0-9]/g, '');
                    window.open(`https://wa.me/${phone}?text=Hello%20${encodeURIComponent(selectedPinBiz.name)}`, '_blank');
                  }}
                  className="px-3 py-1.5 bg-[#25D366] text-white text-xs font-semibold rounded-lg flex items-center gap-1 shadow-2xs hover:bg-[#20ba59]"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>

                <button
                  onClick={() => {
                    recordContactClick('call', selectedPinBiz.id, selectedPinBiz.name);
                    window.location.href = `tel:${selectedPinBiz.telephone || selectedPinBiz.branches[0]?.telephone}`;
                  }}
                  className="px-3 py-1.5 bg-[#1455B8] text-white text-xs font-semibold rounded-lg flex items-center gap-1 shadow-2xs hover:bg-[#103B7A]"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
