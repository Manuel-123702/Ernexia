import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductListing, ServiceListing } from '../../types';
import { 
  X, 
  MessageSquare, 
  Phone, 
  Heart, 
  CheckCircle2, 
  Truck, 
  ShieldAlert, 
  MapPin, 
  Star, 
  Store,
  Share2,
  Calendar,
  Send
} from 'lucide-react';

export const ListingDetailModal: React.FC = () => {
  const { 
    activeDetailItem, 
    setActiveDetailItem,
    activeDetailBusiness,
    setActiveDetailBusiness,
    businesses,
    reviews,
    submitReview,
    favoriteProductIds,
    toggleFavoriteProduct,
    recordContactClick,
    setActiveReportModal,
    role
  } = useApp();

  const [customBuyerNote, setCustomBuyerNote] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!activeDetailItem) return null;

  const { type, item } = activeDetailItem;
  const isProduct = type === 'product';
  const prod = isProduct ? (item as ProductListing) : null;
  const serv = !isProduct ? (item as ServiceListing) : null;

  const business = activeDetailBusiness || businesses.find(b => b.id === item.businessId);
  const primaryBranch = business?.branches.find(b => b.id === (prod?.branchId)) || business?.branches[0];
  const isFavorite = prod ? favoriteProductIds.includes(prod.id) : false;

  const relevantReviews = reviews.filter(r => r.listingId === item.id || r.businessId === business?.id);

  const defaultMessage = `Hello, I found your business on ERNEXIA. I am interested in "${item.title}". Please provide more information and availability.`;
  const finalMessage = customBuyerNote.trim() ? `${defaultMessage}\n\nNote: ${customBuyerNote}` : defaultMessage;

  const handleWhatsApp = () => {
    recordContactClick('whatsapp', item.id, item.title);
    const phone = business?.whatsappNumber ? business.whatsappNumber.replace(/[^0-9]/g, '') : '237677981245';
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(finalMessage)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCall = () => {
    recordContactClick('call', item.id, item.title);
    const phone = business?.telephone || primaryBranch?.telephone || '+237233425510';
    window.location.href = `tel:${phone}`;
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim() || !business) return;
    submitReview(business.id, reviewRating, reviewText, role === 'customer' ? 'Marie-Claire Ngo' : 'Public Visitor', item.id);
    setReviewText('');
    setReviewSuccess(true);
    setTimeout(() => setReviewSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-150">
      <div 
        className="relative bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#1455B8]">{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{isProduct ? 'Physical Product Listing' : 'Professional Service Listing'}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200/60 transition-colors"
              title="Share listing"
            >
              <Share2 className="w-4 h-4" />
            </button>
            {copiedLink && (
              <span className="text-xs text-emerald-600 font-semibold">Link copied!</span>
            )}

            <button
              onClick={() => setActiveDetailItem(null)}
              className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200/60 transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Left: Gallery & Image */}
            <div className="md:col-span-6 space-y-3">
              <div className="relative aspect-4/3 w-full bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                <img
                  src={item.mainImage}
                  alt={item.title}
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
                {item.isSponsored && (
                  <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-semibold px-2.5 py-1 rounded shadow-xs">
                    Sponsored Listing
                  </div>
                )}
                {isProduct && (
                  <button
                    onClick={() => prod && toggleFavoriteProduct(prod.id)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-slate-700 hover:text-red-500 shadow-sm transition-colors"
                  >
                    <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>
                )}
              </div>

              {/* Verified Seller Quick Card */}
              {business && (
                <div 
                  onClick={() => {
                    setActiveDetailBusiness(business);
                    setActiveDetailItem(null);
                  }}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50/40 transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={business.logo}
                      alt={business.name}
                      className="w-10 h-10 object-contain rounded-lg border border-slate-200 bg-white p-1"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-900">{business.name}</span>
                        {business.verificationStatus === 'verified' && (
                          <CheckCircle2 className="w-4 h-4 text-[#20A66B]" />
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {primaryBranch ? `${primaryBranch.neighborhood}, ${primaryBranch.city}` : 'Douala'}
                        {' · '}{business.rating} ★ ({business.reviewCount} reviews)
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#1455B8]">View Profile →</span>
                </div>
              )}
            </div>

            {/* Right: Price, Specs & Direct Contact Engine */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  {item.title}
                </h1>

                {/* Pricing Block */}
                <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-slate-500 uppercase tracking-wider block font-medium">Price in Cameroon (XAF)</span>
                    {isProduct && prod ? (
                      prod.priceType === 'exact' && prod.priceXAF !== undefined ? (
                        <div className="text-2xl font-black text-slate-900 font-mono-numbers mt-0.5">
                          {prod.priceXAF.toLocaleString()} <span className="text-sm font-semibold text-slate-600">FCFA</span>
                        </div>
                      ) : (
                        <div className="text-lg font-bold text-[#FF8A00] mt-0.5">
                          Price on Request
                        </div>
                      )
                    ) : serv ? (
                      serv.priceType === 'starting_at' && serv.startingPriceXAF ? (
                        <div className="text-2xl font-black text-slate-900 font-mono-numbers mt-0.5">
                          Starting at {serv.startingPriceXAF.toLocaleString()} <span className="text-sm font-semibold text-slate-600">FCFA</span>
                        </div>
                      ) : (
                        <div className="text-lg font-bold text-[#FF8A00] mt-0.5">
                          Custom Quotation on Request
                        </div>
                      )
                    ) : null}
                  </div>

                  {prod && (
                    <div className="text-right text-xs">
                      <span className="text-slate-400 block">Condition</span>
                      <span className="font-semibold text-slate-700 capitalize">{prod.condition}</span>
                    </div>
                  )}
                </div>

                {/* Direct Contact Engine Box */}
                <div className="mt-5 p-4 rounded-xl border-2 border-[#1455B8]/20 bg-blue-50/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1455B8] uppercase tracking-wider">
                      Direct Merchant Contact
                    </span>
                    <span className="text-[11px] text-slate-500">Zero fees · Direct negotiation</span>
                  </div>

                  {/* Pre-filled Message Generator Input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Add a custom note to WhatsApp inquiry (optional):
                    </label>
                    <input
                      type="text"
                      value={customBuyerNote}
                      onChange={(e) => setCustomBuyerNote(e.target.value)}
                      placeholder="e.g. Do you have warranty? Can you deliver to Akwa today?"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1455B8]"
                    />
                  </div>

                  {/* CTAs */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={handleWhatsApp}
                      className="w-full py-3 px-3 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs sm:text-sm font-bold rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Chat on WhatsApp</span>
                    </button>

                    <button
                      onClick={handleCall}
                      className="w-full py-3 px-3 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs sm:text-sm font-bold rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Call Seller Direct</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 text-center">
                    Telephone: <strong className="text-slate-800">{business?.telephone || primaryBranch?.telephone || '+237 233 42 55 10'}</strong>
                  </p>
                </div>

                {/* Delivery Terms */}
                {prod?.delivery && (
                  <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                      <Truck className="w-4 h-4 text-[#FF8A00]" />
                      <span>Delivery Arrangements (Seller Managed)</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      {prod.delivery.coverageDetails}
                    </p>
                    {prod.delivery.freeDeliveryNote && (
                      <p className="text-[11px] text-[#20A66B] font-medium">
                        ✓ {prod.delivery.freeDeliveryNote}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Report button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setActiveReportModal({ type: 'listing', id: item.id, title: item.title })}
                  className="text-xs text-slate-400 hover:text-red-600 flex items-center gap-1 transition-colors"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Report this listing for policy review</span>
                </button>
              </div>

            </div>

          </div>

          {/* Description & Technical Specifications */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <h2 className="text-base font-bold text-slate-900">About this offering</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {item.description}
            </p>

            {prod?.specifications && Object.keys(prod.specifications).length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Technical Specifications</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {Object.entries(prod.specifications).map(([key, val]) => (
                    <div key={key} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/70 flex justify-between">
                      <span className="text-slate-500">{key}</span>
                      <span className="font-semibold text-slate-800 font-mono-numbers">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Customer Reviews & Ratings */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Verified Customer Reviews</h2>
              <span className="text-xs text-slate-500">{relevantReviews.length} customer feedback records</span>
            </div>

            {/* Leave a review form */}
            <form onSubmit={handleReviewSubmit} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Write an honest review for this merchant:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1 focus:outline-none"
                    >
                      <Star className={`w-4 h-4 ${star <= reviewRating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with product authenticity, delivery speed in Douala, or customer service..."
                className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1455B8] resize-none h-16"
                required
              />

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Reviews are moderated under platform standards</span>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#1455B8] text-white text-xs font-semibold rounded-lg hover:bg-[#103B7A] transition-colors"
                >
                  Submit Review
                </button>
              </div>

              {reviewSuccess && (
                <div className="text-xs text-emerald-600 font-medium">
                  ✓ Your review was recorded successfully and attached to this merchant profile.
                </div>
              )}
            </form>

            {/* Reviews list */}
            <div className="space-y-3">
              {relevantReviews.map((rev) => (
                <div key={rev.id} className="p-3.5 bg-white rounded-lg border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{rev.customerName}</span>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>

                  {/* Seller Response */}
                  {rev.sellerResponse && (
                    <div className="mt-2 pl-3 border-l-2 border-[#1455B8] text-[11px] text-slate-500 bg-blue-50/50 p-2 rounded-r">
                      <span className="font-semibold text-slate-700">Response from seller: </span>
                      {rev.sellerResponse.comment}
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
