import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CreateListingModal } from './CreateListingModal';
import { CreateCampaignModal } from './CreateCampaignModal';
import { 
  Building2, 
  Plus, 
  Store, 
  Eye, 
  MessageSquare, 
  Phone, 
  Sparkles, 
  Truck, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Edit3, 
  Trash2,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Send,
  X
} from 'lucide-react';

export const SellerDashboard: React.FC = () => {
  const {
    activeSellerBusinessId,
    setActiveSellerBusinessId,
    businesses,
    products,
    services,
    campaigns,
    reviews,
    respondToReview,
    updateBusinessProfile,
    deleteProductListing,
    deleteServiceListing,
    createBusinessProfile,
    setActiveDetailItem,
    setActiveDetailBusiness
  } = useApp();

  const [activeTab, setActiveTab] = useState<'listings' | 'campaigns' | 'delivery' | 'reviews'>('listings');
  const [showCreateListing, setShowCreateListing] = useState(false);
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [showNewBizModal, setShowNewBizModal] = useState(false);

  // New business form state
  const [newBizName, setNewBizName] = useState('');
  const [newBizTagline, setNewBizTagline] = useState('');
  const [newBizAddress, setNewBizAddress] = useState('');
  const [newBizPhone, setNewBizPhone] = useState('+237677001122');
  const [newBizType, setNewBizType] = useState<any>('physical_shop');

  // Review reply state
  const [replyReviewId, setReplyReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Delivery configuration state
  const currentBusiness = businesses.find(b => b.id === activeSellerBusinessId) || businesses[0];
  const myBusinesses = businesses.filter(b => b.ownerId === 'seller_emmanuel');

  const myProducts = products.filter(p => p.businessId === currentBusiness?.id);
  const myServices = services.filter(s => s.businessId === currentBusiness?.id);
  const myCampaigns = campaigns.filter(c => c.businessId === currentBusiness?.id);
  const myReviews = reviews.filter(r => r.businessId === currentBusiness?.id);

  // Aggregated analytics
  const totalViews = myProducts.reduce((acc, p) => acc + p.viewsCount, 0) + myServices.reduce((acc, s) => acc + s.viewsCount, 0);
  const totalWhatsApp = myProducts.reduce((acc, p) => acc + p.whatsappClicks, 0) + myServices.reduce((acc, s) => acc + s.whatsappClicks, 0);
  const totalCalls = myProducts.reduce((acc, p) => acc + p.callClicks, 0) + myServices.reduce((acc, s) => acc + s.callClicks, 0);

  const handleCreateNewBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizName.trim()) return;

    createBusinessProfile({
      ownerId: 'seller_emmanuel',
      name: newBizName,
      slug: newBizName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      logo: '/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png',
      coverImage: '/src/assets/images/hero_douala_commercial_hub_1793883026227.jpg',
      tagline: newBizTagline || 'Authentic Cameroon Business',
      description: 'Newly registered business on ERNEXIA discovery network.',
      businessType: newBizType,
      categories: ['Electronics & Computers'],
      verificationStatus: 'pending_verification',
      whatsappNumber: newBizPhone,
      telephone: newBizPhone,
      branches: [
        {
          id: `br_${Date.now()}`,
          name: 'Main Branch',
          address: newBizAddress || 'Boulevard de la Liberté, Akwa',
          neighborhood: 'Akwa',
          city: 'Douala',
          region: 'Littoral',
          telephone: newBizPhone,
          openingHours: 'Mon - Sat: 08:30 - 18:30',
          isPrimary: true,
          coordinates: { lat: 4.0511, lng: 9.7085 }
        }
      ],
      delivery: {
        available: true,
        pickupOnly: false,
        coverage: 'city',
        coverageDetails: 'Express delivery within Douala',
        instructions: 'Direct agreement with merchant'
      },
      featured: false
    });

    setNewBizName('');
    setNewBizTagline('');
    setNewBizAddress('');
    setShowNewBizModal(false);
  };

  const handleSendReply = (reviewId: string) => {
    if (!replyText.trim()) return;
    respondToReview(reviewId, replyText);
    setReplyText('');
    setReplyReviewId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Multi-Business Switcher & Header Bar (SRS §3.2 & §4.12) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <span>SELLER DASHBOARD</span>
            <span aria-hidden="true">·</span>
            <span>Multi-Business Ownership</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {currentBusiness?.name}
            </h1>
            {currentBusiness?.verificationStatus === 'verified' ? (
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-[#20A66B] border border-emerald-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified Merchant</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                <span>Verification Pending</span>
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 mt-1">
            {currentBusiness?.branches[0]?.address || 'Douala, Cameroon'}
          </p>
        </div>

        {/* Business Switcher Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
            <Building2 className="w-4 h-4 text-[#1455B8]" />
            <div className="text-left">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Switch Managed Business</span>
              <select
                value={activeSellerBusinessId}
                onChange={(e) => setActiveSellerBusinessId(e.target.value)}
                className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
              >
                {myBusinesses.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={() => setShowNewBizModal(true)}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1 transition-colors"
            title="Register another business"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Business</span>
          </button>

          <button
            onClick={() => currentBusiness && setActiveDetailBusiness(currentBusiness)}
            className="px-4 py-2.5 bg-blue-50 text-[#1455B8] hover:bg-blue-100 text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
          >
            View Public Profile ↗
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Catalog Views</span>
            <Eye className="w-4 h-4 text-[#1455B8]" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono-numbers">
            {totalViews.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Across Douala visitors</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Direct WhatsApp Clicks</span>
            <MessageSquare className="w-4 h-4 text-[#25D366]" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono-numbers">
            {totalWhatsApp.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#20A66B] font-medium mt-1">Direct buyer inquiries</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Phone Calls (tel:)</span>
            <Phone className="w-4 h-4 text-[#1455B8]" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono-numbers">
            {totalCalls.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Showroom call inquiries</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Active Ad Campaigns</span>
            <Sparkles className="w-4 h-4 text-[#FF8A00]" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono-numbers">
            {myCampaigns.filter(c => c.status === 'active').length}
          </div>
          <div className="text-[11px] text-amber-600 font-medium mt-1">Sponsored placements</div>
        </div>
      </div>

      {/* Main Tabbed Management Interface */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 px-6 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-6 text-xs font-bold text-slate-600">
            <button
              onClick={() => setActiveTab('listings')}
              className={`py-4 border-b-2 transition-colors ${
                activeTab === 'listings' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              Listings ({myProducts.length + myServices.length})
            </button>
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`py-4 border-b-2 transition-colors ${
                activeTab === 'campaigns' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              Advertising & Promotions ({myCampaigns.length})
            </button>
            <button
              onClick={() => setActiveTab('delivery')}
              className={`py-4 border-b-2 transition-colors ${
                activeTab === 'delivery' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              Delivery Coverage Settings
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`py-4 border-b-2 transition-colors ${
                activeTab === 'reviews' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              Customer Reviews ({myReviews.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'listings' && (
              <button
                onClick={() => setShowCreateListing(true)}
                className="px-4 py-2 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Publish New Offering</span>
              </button>
            )}
            {activeTab === 'campaigns' && (
              <button
                onClick={() => setShowCreateCampaign(true)}
                className="px-4 py-2 bg-[#FF8A00] hover:bg-[#e67c00] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Launch New Promotion</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Content: Listings */}
        {activeTab === 'listings' && (
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Offering</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price (XAF)</th>
                    <th className="py-3 px-4">Publication</th>
                    <th className="py-3 px-4">Moderation</th>
                    <th className="py-3 px-4">WA Clicks</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* Products */}
                  {myProducts.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img src={p.mainImage} alt={p.title} className="w-10 h-10 object-cover rounded-lg shrink-0 border" />
                          <div>
                            <div className="font-bold text-slate-900 line-clamp-1">{p.title}</div>
                            <span className="text-[10px] text-slate-400">Product · {p.condition}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-600">{p.category}</td>
                      <td className="py-3 px-4 font-mono-numbers font-bold text-slate-900">
                        {p.priceType === 'exact' && p.priceXAF ? `${p.priceXAF.toLocaleString()} XAF` : (
                          <span className="text-[#FF8A00] font-sans text-[11px] font-semibold">Price on request</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {p.publicationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          p.moderationStatus === 'approved' ? 'text-blue-700 bg-blue-50' : 'text-amber-700 bg-amber-50'
                        }`}>
                          {p.moderationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono-numbers font-bold text-[#25D366]">
                        {p.whatsappClicks}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setActiveDetailItem({ type: 'product', item: p })}
                            className="p-1.5 text-slate-400 hover:text-[#1455B8]"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteProductListing(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Services */}
                  {myServices.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img src={s.mainImage} alt={s.title} className="w-10 h-10 object-cover rounded-lg shrink-0 border" />
                          <div>
                            <div className="font-bold text-slate-900 line-clamp-1">{s.title}</div>
                            <span className="text-[10px] text-blue-600 font-semibold">Professional Service</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-600">{s.category}</td>
                      <td className="py-3 px-4 font-mono-numbers font-bold text-slate-900">
                        {s.priceType === 'starting_at' && s.startingPriceXAF ? `Starting at ${s.startingPriceXAF.toLocaleString()} XAF` : (
                          <span className="text-[#FF8A00] font-sans text-[11px] font-semibold">Quote on request</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {s.publicationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                          {s.moderationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono-numbers font-bold text-[#25D366]">
                        {s.whatsappClicks}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setActiveDetailItem({ type: 'service', item: s })}
                            className="p-1.5 text-slate-400 hover:text-[#1455B8]"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteServiceListing(s.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content: Advertising Campaigns (SRS §4.13) */}
        {activeTab === 'campaigns' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myCampaigns.map(camp => (
                <div key={camp.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">{camp.packageName}</span>
                      <span className="text-[11px] text-slate-500">Ref: {camp.paymentReference || 'Pending'}</span>
                    </div>

                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                      camp.status === 'active' ? 'bg-emerald-100 text-emerald-800' :
                      camp.status === 'pending_payment_verification' ? 'bg-amber-100 text-amber-800' :
                      camp.status === 'pending_approval' ? 'bg-blue-100 text-blue-800' :
                      'bg-slate-200 text-slate-700'
                    }`}>
                      {camp.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-200/60">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Package Price</span>
                      <span className="text-xs font-black font-mono-numbers text-slate-800">{camp.packagePriceXAF.toLocaleString()} XAF</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Ad Impressions</span>
                      <span className="text-xs font-black font-mono-numbers text-slate-800">{camp.impressions.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">WA Leads</span>
                      <span className="text-xs font-black font-mono-numbers text-[#20A66B]">{camp.whatsappClicks}</span>
                    </div>
                  </div>

                  {camp.status === 'pending_payment_verification' && (
                    <div className="p-2.5 bg-amber-50 rounded-lg text-amber-900 text-[11px] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Submitted via {camp.paymentMethod?.toUpperCase()}. Awaiting Finance Manager bank settlement confirmation.</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Delivery Settings (SRS §4.8) */}
        {activeTab === 'delivery' && (
          <div className="p-6 max-w-2xl space-y-4 text-xs">
            <h2 className="text-sm font-bold text-slate-900">Configure Delivery Arrangements</h2>
            <p className="text-slate-500">
              Customers will see these exact delivery policies on your listings. Remember, ERNEXIA does not operate delivery vehicles; arrangements are handled directly between you and your customers.
            </p>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Coverage Area</label>
              <select
                value={currentBusiness?.delivery.coverage}
                onChange={(e) => {
                  if (currentBusiness) {
                    updateBusinessProfile(currentBusiness.id, {
                      delivery: { ...currentBusiness.delivery, coverage: e.target.value as any }
                    });
                  }
                }}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="neighborhood">Neighborhood Only (e.g. Akwa & Bonanjo)</option>
                <option value="city">Douala Metropolis (All neighborhoods)</option>
                <option value="regional">Littoral & Centre (Douala & Yaoundé)</option>
                <option value="nationwide">All 10 Regions of Cameroon</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Standard Delivery Fee (XAF)</label>
              <input
                type="number"
                value={currentBusiness?.delivery.deliveryFeeXAF || 2000}
                onChange={(e) => {
                  if (currentBusiness) {
                    updateBusinessProfile(currentBusiness.id, {
                      delivery: { ...currentBusiness.delivery, deliveryFeeXAF: Number(e.target.value) }
                    });
                  }
                }}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono-numbers"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Delivery Description & Instructions</label>
              <textarea
                value={currentBusiness?.delivery.coverageDetails}
                onChange={(e) => {
                  if (currentBusiness) {
                    updateBusinessProfile(currentBusiness.id, {
                      delivery: { ...currentBusiness.delivery, coverageDetails: e.target.value }
                    });
                  }
                }}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg h-20 resize-none"
              />
            </div>
          </div>
        )}

        {/* Tab Content: Reviews & Reply */}
        {activeTab === 'reviews' && (
          <div className="p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Manage Customer Feedback</h2>
            <div className="space-y-3">
              {myReviews.map(r => (
                <div key={r.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{r.customerName} ({r.rating} ★)</span>
                    <span className="text-slate-400 text-[10px]">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{r.comment}</p>

                  {r.sellerResponse ? (
                    <div className="p-2.5 bg-blue-50 border-l-2 border-[#1455B8] rounded-r text-[11px] text-slate-700">
                      <strong>Your Reply:</strong> {r.sellerResponse.comment}
                    </div>
                  ) : (
                    <div>
                      {replyReviewId === r.id ? (
                        <div className="mt-2 space-y-2">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write official response..."
                            className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg"
                          />
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setReplyReviewId(null)}
                              className="px-3 py-1 bg-slate-200 text-slate-700 rounded text-[11px]"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSendReply(r.id)}
                              className="px-3 py-1 bg-[#1455B8] text-white font-bold rounded text-[11px]"
                            >
                              Post Reply
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setReplyReviewId(r.id)}
                          className="text-xs text-[#1455B8] font-bold hover:underline"
                        >
                          Reply to this customer
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Modals */}
      {showCreateListing && (
        <CreateListingModal onClose={() => setShowCreateListing(false)} />
      )}

      {showCreateCampaign && (
        <CreateCampaignModal onClose={() => setShowCreateCampaign(false)} />
      )}

      {/* Add New Business Profile Modal */}
      {showNewBizModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Register New Business Entity</h3>
              <button onClick={() => setShowNewBizModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleCreateNewBusiness} className="mt-4 space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official Business Name *</label>
                <input
                  type="text"
                  value={newBizName}
                  onChange={(e) => setNewBizName(e.target.value)}
                  placeholder="e.g. Douala Express Hardware & Timber"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business Type</label>
                <select
                  value={newBizType}
                  onChange={(e) => setNewBizType(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="physical_shop">Physical Store / Showroom</option>
                  <option value="service_provider">Service Agency / Consulting</option>
                  <option value="online_only">Online Merchant</option>
                  <option value="hybrid">Store & Workshop Atelier</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={newBizTagline}
                  onChange={(e) => setNewBizTagline(e.target.value)}
                  placeholder="e.g. Quality Industrial Tools & Building Materials"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Flagship Address (Douala)</label>
                <input
                  type="text"
                  value={newBizAddress}
                  onChange={(e) => setNewBizAddress(e.target.value)}
                  placeholder="e.g. Carrefour Ndokoti, Douala"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official WhatsApp Phone</label>
                <input
                  type="text"
                  value={newBizPhone}
                  onChange={(e) => setNewBizPhone(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono-numbers"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewBizModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1455B8] text-white font-bold rounded-lg shadow-sm"
                >
                  Create Business
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
