import React from 'react';
import { ServiceListing, Business } from '../../types';
import { useApp } from '../../context/AppContext';
import { MessageSquare, Phone, CheckCircle2, MapPin, Briefcase } from 'lucide-react';

interface ServiceCardProps {
  service: ServiceListing;
  business?: Business;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, business }) => {
  const { 
    recordContactClick,
    setActiveDetailItem,
    setActiveDetailBusiness,
    setActiveReportModal
  } = useApp();

  const handleCardClick = () => {
    setActiveDetailItem({ type: 'service', item: service });
    if (business) setActiveDetailBusiness(business);
  };

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordContactClick('whatsapp', service.id, service.title);
    
    const phone = business?.whatsappNumber ? business.whatsappNumber.replace(/[^0-9]/g, '') : '237699112233';
    const message = encodeURIComponent(
      `Hello, I found your service on ERNEXIA. I am inquiring about "${service.title}". Please provide quote terms and consultation steps.`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const handlePhoneClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordContactClick('call', service.id, service.title);
    const phone = business?.telephone || '+237233431190';
    window.location.href = `tel:${phone}`;
  };

  return (
    <div
      onClick={handleCardClick}
      className="group bg-white rounded-xl border border-slate-200/90 hover:border-slate-300 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Visual Asset Container */}
      <div className="relative aspect-16/9 w-full bg-slate-100 overflow-hidden">
        <img
          src={service.mainImage}
          alt={service.title}
          className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-300"
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />

        {service.isSponsored && (
          <div className="absolute top-2.5 left-2.5 bg-amber-500/90 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-xs">
            Sponsored Service
          </div>
        )}

        <div className="absolute bottom-2.5 left-2.5 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1">
          <Briefcase className="w-3 h-3 text-[#FF8A00]" />
          <span>Professional Service</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
            <span className="font-medium text-[#1455B8]">{service.category}</span>
            <span aria-hidden="true">·</span>
            <span>Douala & CEMAC</span>
          </div>

          <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#1455B8] transition-colors line-clamp-2 leading-snug">
            {service.title}
          </h3>

          {/* Coverage Summary */}
          {service.coverageAreas && service.coverageAreas.length > 0 && (
            <div className="mt-2 text-xs text-slate-500 line-clamp-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Coverage: {service.coverageAreas.slice(0, 2).join(', ')}</span>
            </div>
          )}

          {business && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-medium truncate max-w-[180px]">{business.name}</span>
              {business.verificationStatus === 'verified' && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#20A66B] shrink-0" />
              )}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              {service.priceType === 'starting_at' && service.startingPriceXAF ? (
                <div className="text-xs text-slate-500">
                  Starting at{' '}
                  <span className="text-sm font-extrabold text-slate-900 font-mono-numbers">
                    {service.startingPriceXAF.toLocaleString()} XAF
                  </span>
                </div>
              ) : (
                <div className="text-xs font-bold text-[#FF8A00] tracking-wide uppercase">
                  Quote on request
                </div>
              )}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveReportModal({ type: 'listing', id: service.id, title: service.title });
              }}
              className="text-[11px] text-slate-400 hover:text-slate-600"
            >
              Report
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleWhatsAppClick}
              className="py-2 px-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shadow-2xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Inquire on WA</span>
            </button>

            <button
              onClick={handlePhoneClick}
              className="py-2 px-2.5 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shadow-2xs"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Direct</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
