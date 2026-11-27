import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from './ProductCard';
import { ServiceCard } from './ServiceCard';
import { 
  X, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  MessageSquare, 
  Star, 
  Globe, 
  Truck, 
  Clock, 
  Building2, 
  Share2,
  ShieldCheck
} from 'lucide-react';

export const BusinessDetailModal: React.FC = () => {
  const { 
    activeDetailBusiness, 
    setActiveDetailBusiness,
    products,
    services,
    reviews,
    submitReview,
    recordContactClick,
    followedBusinessIds,
    toggleFollowBusiness,
    role
  } = useApp();

  const [activeCatalogTab, setActiveCatalogTab] = useState<'products' | 'services' | 'branches' | 'reviews'>('products');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!activeDetailBusiness) return null;

  const biz = activeDetailBusiness;
  const isFollowed = followedBusinessIds.includes(biz.id);
  const bizProducts = products.filter(p => p.businessId === biz.id);
  const bizServices = services.filter(s => s.businessId === biz.id);
  const bizReviews = reviews.filter(r => r.businessId === biz.id);

  const handleWhatsApp = () => {
    recordContactClick('whatsapp', biz.id, biz.name);
    const phone = biz.whatsappNumber.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hello ${biz.name}, I found your business profile on ERNEXIA. Please provide details on your current catalog.`);
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const handleCall = () => {
    recordContactClick('call', biz.id, biz.name);
    window.location.href = `tel:${biz.telephone || biz.branches[0]?.telephone}`;
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    submitReview(biz.id, rating, reviewText, role === 'customer' ? 'Marie-Claire Ngo' : 'Public Visitor');
    setReviewText('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-150">
      <div 
        className="relative bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Header */}
        <div className="relative h-48 sm:h-56 w-full bg-slate-800">
          <img
            src={biz.coverImage}
            alt={biz.name}
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={() => setActiveDetailBusiness(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header Info */}
          <div className="absolute bottom-4 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="p-1.5 bg-white rounded-xl shadow-lg border border-slate-200 shrink-0">
                <img
                  src={biz.logo}
                  alt={biz.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-lg"
                />
              </div>

              <div className="text-white">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">{biz.name}</h1>
                  {biz.verificationStatus === 'verified' && (
                    <span className="inline-flex items-center gap-1 bg-[#20A66B] text-white text-xs font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified RCCM</span>
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-200 mt-1">{biz.tagline}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggleFollowBusiness(biz.id)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors shadow-sm ${
                  isFollowed 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                {isFollowed ? 'Following' : 'Follow Business'}
              </button>

              <button
                onClick={handleWhatsApp}
                className="px-4 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>

              <button
                onClick={handleCall}
                className="px-4 py-2 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 px-6 bg-slate-50 flex items-center gap-6 text-xs font-bold text-slate-600">
          <button
            onClick={() => setActiveCatalogTab('products')}
            className={`py-3.5 border-b-2 transition-colors ${
              activeCatalogTab === 'products' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Products ({bizProducts.length})
          </button>
          <button
            onClick={() => setActiveCatalogTab('services')}
            className={`py-3.5 border-b-2 transition-colors ${
              activeCatalogTab === 'services' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Services ({bizServices.length})
          </button>
          <button
            onClick={() => setActiveCatalogTab('branches')}
            className={`py-3.5 border-b-2 transition-colors ${
              activeCatalogTab === 'branches' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Branches & Hours ({biz.branches.length})
          </button>
          <button
            onClick={() => setActiveCatalogTab('reviews')}
            className={`py-3.5 border-b-2 transition-colors ${
              activeCatalogTab === 'reviews' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Reviews ({bizReviews.length})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          
          {/* Business Overview & Delivery Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="md:col-span-2 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <h2 className="font-bold text-slate-900 text-sm mb-1">Company Description</h2>
              <p className="text-slate-600 leading-relaxed">{biz.description}</p>
            </div>

            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200/60 space-y-2">
              <div className="font-bold text-[#1455B8] flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#FF8A00]" />
                <span>Delivery Coverage</span>
              </div>
              <p className="text-slate-700 leading-relaxed text-[11px]">{biz.delivery.coverageDetails}</p>
              {biz.delivery.deliveryFeeXAF !== undefined && (
                <div className="text-slate-900 font-semibold pt-1 border-t border-blue-200/40">
                  Standard Fee: {biz.delivery.deliveryFeeXAF.toLocaleString()} XAF
                </div>
              )}
            </div>
          </div>

          {/* Tab 1: Products */}
          {activeCatalogTab === 'products' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900">Available Products</h3>
                <span className="text-xs text-slate-500">Contact directly via WhatsApp to order</span>
              </div>

              {bizProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {bizProducts.map(p => (
                    <ProductCard key={p.id} product={p} business={biz} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  This business has not listed physical products yet.
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Services */}
          {activeCatalogTab === 'services' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900">Professional Services Offered</h3>
                <span className="text-xs text-slate-500">Request consultation quotes direct</span>
              </div>

              {bizServices.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {bizServices.map(s => (
                    <ServiceCard key={s.id} service={s} business={biz} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  This business has not listed dedicated service offerings yet.
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Branches */}
          {activeCatalogTab === 'branches' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Store Showrooms & Contact Locations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {biz.branches.map(br => (
                  <div key={br.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs">{br.name}</span>
                      {br.isPrimary && (
                        <span className="text-[10px] font-bold text-[#1455B8] bg-blue-50 px-2 py-0.5 rounded">
                          Primary Flagship
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
                      <span>{br.address}, {br.neighborhood}, {br.city}</span>
                    </div>
                    <div className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{br.openingHours}</span>
                    </div>
                    <div className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{br.telephone}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Reviews */}
          {activeCatalogTab === 'reviews' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Customer Feedback & Ratings</h3>
              
              <form onSubmit={handleReviewSubmit} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Add feedback for {biz.name}:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setRating(s)}
                        className="p-1 focus:outline-none"
                      >
                        <Star className={`w-4 h-4 ${s <= rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share details on product authenticity, delivery speed in Douala, or communication..."
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1455B8] resize-none h-16"
                  required
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#1455B8] text-white text-xs font-semibold rounded-lg hover:bg-[#103B7A] transition-colors"
                  >
                    Post Review
                  </button>
                </div>

                {reviewSubmitted && (
                  <div className="text-xs text-emerald-600 font-medium">
                    ✓ Feedback posted successfully.
                  </div>
                )}
              </form>

              <div className="space-y-3">
                {bizReviews.map(r => (
                  <div key={r.id} className="p-3.5 bg-white rounded-lg border border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{r.customerName}</span>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{r.comment}</p>
                    {r.sellerResponse && (
                      <div className="mt-2 text-[11px] bg-blue-50 p-2 rounded text-slate-600 border-l-2 border-[#1455B8]">
                        <strong className="text-slate-800">Seller reply: </strong>
                        {r.sellerResponse.comment}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
