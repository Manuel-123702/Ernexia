import React from 'react';
import { ProductListing, Business } from '../../types';
import { useApp } from '../../context/AppContext';
import { MessageSquare, Phone, Heart, CheckCircle2, Truck, ExternalLink, ShieldAlert } from 'lucide-react';

interface ProductCardProps {
  product: ProductListing;
  business?: Business;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, business }) => {
  const { 
    favoriteProductIds, 
    toggleFavoriteProduct, 
    recordContactClick,
    setActiveDetailItem,
    setActiveDetailBusiness,
    setActiveReportModal
  } = useApp();

  const isFavorite = favoriteProductIds.includes(product.id);
  const primaryBranch = business?.branches.find(b => b.id === product.branchId) || business?.branches[0];

  const handleCardClick = () => {
    setActiveDetailItem({ type: 'product', item: product });
    if (business) setActiveDetailBusiness(business);
  };

  // WhatsApp click handler with prefilled message
  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordContactClick('whatsapp', product.id, product.title);
    
    const phone = business?.whatsappNumber ? business.whatsappNumber.replace(/[^0-9]/g, '') : '237677981245';
    const message = encodeURIComponent(
      `Hello, I found your business on ERNEXIA. I am interested in "${product.title}". Please provide more information and availability.`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const handlePhoneClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordContactClick('call', product.id, product.title);
    const phone = business?.telephone || primaryBranch?.telephone || '+237233425510';
    window.location.href = `tel:${phone}`;
  };

  return (
    <div
      onClick={handleCardClick}
      className="group bg-white rounded-xl border border-slate-200/90 hover:border-slate-300 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Image Container with Sponsored Label & Favorite Button */}
      <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
        <img
          src={product.mainImage}
          alt={product.title}
          className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-300"
          referrerPolicy="no-referrer"
          onError={(e) => {
            // Styled graceful fallback container
            (e.target as HTMLElement).style.display = 'none';
          }}
        />

        {/* Sponsored Placement Disclosure (SRS §4.2) */}
        {product.isSponsored && (
          <div className="absolute top-2.5 left-2.5 bg-amber-500/90 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-xs">
            Sponsored
          </div>
        )}

        {/* Favorite Bookmark Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteProduct(product.id);
          }}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-full transition-colors ${
            isFavorite 
              ? 'bg-red-50 text-red-500 shadow-sm' 
              : 'bg-white/80 backdrop-blur-xs text-slate-600 hover:text-red-500 hover:bg-white'
          }`}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Delivery Indicator */}
        {product.delivery?.available && (
          <div className="absolute bottom-2.5 left-2.5 bg-white/90 backdrop-blur-xs text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded shadow-2xs flex items-center gap-1">
            <Truck className="w-3 h-3 text-[#1455B8]" />
            <span>Delivery available</span>
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Zero-Pill Metadata Line */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5 flex-wrap">
            <span className="font-medium text-[#1455B8]">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{product.condition}</span>
            {primaryBranch?.neighborhood && (
              <>
                <span aria-hidden="true">·</span>
                <span>{primaryBranch.neighborhood}, Douala</span>
              </>
            )}
          </div>

          {/* Product Title */}
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#1455B8] transition-colors line-clamp-2 leading-snug">
            {product.title}
          </h3>

          {/* Seller / Business info */}
          {business && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-medium truncate max-w-[170px]">{business.name}</span>
              {business.verificationStatus === 'verified' && (
                <span title="Verified Cameroon Business">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#20A66B] shrink-0" />
                </span>
              )}
            </div>
          )}
        </div>

        {/* Pricing & Direct Contact CTAs */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              {product.priceType === 'exact' && product.priceXAF !== undefined ? (
                <div className="text-base font-extrabold text-slate-900 font-mono-numbers">
                  {product.priceXAF.toLocaleString()} <span className="text-xs font-semibold text-slate-600">XAF</span>
                </div>
              ) : (
                <div className="text-xs font-bold text-[#FF8A00] tracking-wide uppercase">
                  Price on request
                </div>
              )}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveReportModal({ type: 'listing', id: product.id, title: product.title });
              }}
              className="text-[11px] text-slate-400 hover:text-slate-600"
              title="Report listing"
            >
              Report
            </button>
          </div>

          {/* Direct Contact Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleWhatsAppClick}
              className="py-2 px-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-2xs whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={handlePhoneClick}
              className="py-2 px-2.5 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-2xs whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Seller</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
