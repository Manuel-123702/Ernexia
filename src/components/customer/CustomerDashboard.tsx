import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../public/ProductCard';
import { BusinessCard } from '../public/BusinessCard';
import { Heart, Building2, Star, Bell, User, MessageSquare } from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const {
    favoriteProductIds,
    favoriteBusinessIds,
    followedBusinessIds,
    products,
    businesses,
    reviews,
    setActiveTab
  } = useApp();

  const [activeTab, setActiveTabLocal] = useState<'favorites' | 'following' | 'reviews'>('favorites');

  const favoriteProducts = products.filter(p => favoriteProductIds.includes(p.id));
  const followedBusinesses = businesses.filter(b => followedBusinessIds.includes(b.id));
  const myReviews = reviews.filter(r => r.customerId === 'cust_marie');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Customer Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#EAF3FF] text-[#1455B8] flex items-center justify-center font-black text-xl border border-blue-200">
            MC
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">REGISTERED CUSTOMER ACCOUNT</div>
            <h1 className="text-xl font-black text-slate-900">Marie-Claire Ngo</h1>
            <p className="text-xs text-slate-500">Douala, Littoral · marie.ngo@gmail.com</p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('discover')}
          className="px-4 py-2 bg-[#1455B8] text-white text-xs font-bold rounded-xl hover:bg-[#103B7A] transition-colors"
        >
          Explore More Offerings →
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-6 bg-slate-50 flex items-center gap-6 text-xs font-bold text-slate-600">
          <button
            onClick={() => setActiveTabLocal('favorites')}
            className={`py-4 border-b-2 transition-colors ${
              activeTab === 'favorites' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Saved Favorites ({favoriteProducts.length})
          </button>
          <button
            onClick={() => setActiveTabLocal('following')}
            className={`py-4 border-b-2 transition-colors ${
              activeTab === 'following' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Followed Businesses ({followedBusinesses.length})
          </button>
          <button
            onClick={() => setActiveTabLocal('reviews')}
            className={`py-4 border-b-2 transition-colors ${
              activeTab === 'reviews' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            My Reviews ({myReviews.length})
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'favorites' && (
            <div>
              {favoriteProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteProducts.map(p => {
                    const biz = businesses.find(b => b.id === p.businessId);
                    return <ProductCard key={p.id} product={p} business={biz} />;
                  })}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-400">
                  You have not saved any products to your favorites yet.
                </div>
              )}
            </div>
          )}

          {activeTab === 'following' && (
            <div>
              {followedBusinesses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {followedBusinesses.map(b => (
                    <BusinessCard key={b.id} business={b} />
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-400">
                  You are not following any businesses yet.
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {myReviews.map(r => {
                const biz = businesses.find(b => b.id === r.businessId);
                return (
                  <div key={r.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{biz?.name}</span>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600">{r.comment}</p>
                    {r.sellerResponse && (
                      <div className="p-2.5 bg-blue-50 border-l-2 border-[#1455B8] rounded-r text-[11px] text-slate-700">
                        <strong>Seller Reply:</strong> {r.sellerResponse.comment}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
