import React from 'react';
import { Business } from '../../types';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, MapPin, Star, MessageSquare, Phone, Store, Globe, ArrowRight } from 'lucide-react';

interface BusinessCardProps {
  business: Business;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business }) => {
  const { 
    recordContactClick, 
    setActiveDetailBusiness,
    toggleFollowBusiness,
    followedBusinessIds
  } = useApp();

  const isFollowed = followedBusinessIds.includes(business.id);
  const primaryBranch = business.branches.find(b => b.isPrimary) || business.branches[0];

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordContactClick('whatsapp', business.id, business.name);
    const phone = business.whatsappNumber.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hello ${business.name}, I found your business profile on ERNEXIA. I would like to inquire about your catalog and services.`);
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const handlePhoneClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordContactClick('call', business.id, business.name);
    window.location.href = `tel:${business.telephone || primaryBranch?.telephone}`;
  };

  const getBusinessTypeText = (type: Business['businessType']) => {
    switch (type) {
      case 'physical_shop': return 'Physical Store';
      case 'service_provider': return 'Service Provider';
      case 'online_only': return 'Online Merchant';
      case 'hybrid': return 'Store & Atelier';
    }
  };

  return (
    <div
      onClick={() => setActiveDetailBusiness(business)}
      className="group bg-white rounded-xl border border-slate-200/90 hover:border-slate-300 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Cover Image & Logo Lockup */}
      <div className="relative h-32 w-full bg-slate-100 overflow-hidden">
        <img
          src={business.coverImage}
          alt={business.name}
          className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-300"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />

        {/* Business Type Badge */}
        <div className="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded shadow-2xs">
          {getBusinessTypeText(business.businessType)}
        </div>

        {/* Follow Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFollowBusiness(business.id);
          }}
          className={`absolute top-2.5 right-2.5 text-xs px-2.5 py-1 rounded-md font-semibold transition-colors shadow-2xs ${
            isFollowed 
              ? 'bg-blue-600 text-white' 
              : 'bg-white/90 text-slate-700 hover:bg-white'
          }`}
        >
          {isFollowed ? 'Following' : 'Follow'}
        </button>

        {/* Logo Overlap */}
        <div className="absolute -bottom-4 left-4 p-1 bg-white rounded-lg shadow-md border border-slate-200">
          <img
            src={business.logo}
            alt={business.name}
            className="w-10 h-10 object-contain rounded"
          />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 pt-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-[#1455B8] transition-colors leading-tight">
              {business.name}
            </h3>
            {business.verificationStatus === 'verified' && (
              <span className="inline-flex items-center gap-0.5 text-[#20A66B] text-xs font-semibold" title="Verified RCCM Merchant">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-[11px]">Verified</span>
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 mt-1 line-clamp-1 italic">
            "{business.tagline}"
          </p>

          {/* Location & Rating */}
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-100">
            {primaryBranch ? (
              <div className="flex items-center gap-1 truncate max-w-[190px]">
                <MapPin className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" />
                <span className="truncate">{primaryBranch.neighborhood}, {primaryBranch.city}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-slate-400">
                <Globe className="w-3.5 h-3.5" />
                <span>Nationwide Online</span>
              </div>
            )}

            <div className="flex items-center gap-1 font-semibold text-slate-800">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{business.rating}</span>
              <span className="text-slate-400 font-normal">({business.reviewCount})</span>
            </div>
          </div>
        </div>

        {/* Direct Contact CTAs */}
        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
          <button
            onClick={handleWhatsAppClick}
            className="py-2 px-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-2xs whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat WhatsApp</span>
          </button>

          <button
            onClick={handlePhoneClick}
            className="py-2 px-2 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-2xs whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Shop</span>
          </button>
        </div>

      </div>
    </div>
  );
};
