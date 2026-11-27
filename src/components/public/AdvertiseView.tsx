import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CreateCampaignModal } from '../seller/CreateCampaignModal';
import { 
  Sparkles, 
  CheckCircle2, 
  TrendingUp, 
  Eye, 
  MessageSquare, 
  ShieldCheck, 
  ArrowRight,
  PhoneCall,
  Clock
} from 'lucide-react';

export const AdvertiseView: React.FC = () => {
  const { adPackages, setRole, setActiveTab } = useApp();
  const [showCampaignModal, setShowCampaignModal] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Hero Headline */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#FF8A00]" />
          <span>ERNEXIA MONETIZED VISIBILITY PACKAGES</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight" style={{ textWrap: 'balance' }}>
          Put Your Business in Front of Thousands of Active Buyers in Cameroon
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Standard business and product discovery is free. Boost your reach with high-impact sponsored placements, top search rankings, and direct WhatsApp leads.
        </p>

        <div className="pt-2 flex items-center justify-center gap-4">
          <button
            onClick={() => {
              setRole('seller');
              setShowCampaignModal(true);
            }}
            className="px-6 py-3 bg-[#FF8A00] hover:bg-[#e67c00] text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            <span>Launch a Promotion Campaign</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Package Pricing Cards (SRS §4.13.1) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {adPackages.map((pkg) => (
          <div
            key={pkg.id}
            className="bg-white rounded-2xl border-2 border-slate-200/90 hover:border-[#1455B8] p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded">
                  {pkg.badgeLabel}
                </span>
                <span className="text-xs text-slate-400 font-semibold">{pkg.durationDays} Days</span>
              </div>

              <h3 className="text-base font-extrabold text-slate-900 leading-snug">{pkg.name}</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">{pkg.description}</p>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Investment</span>
                <div className="text-2xl font-black text-slate-900 font-mono-numbers">
                  {pkg.priceXAF.toLocaleString()} <span className="text-xs font-semibold text-slate-600">XAF</span>
                </div>
              </div>

              <ul className="mt-4 space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-4">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#20A66B] shrink-0" />
                  <span>Pinned {pkg.placement.replace('_', ' ')}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#20A66B] shrink-0" />
                  <span>Direct WhatsApp contact clicks</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#20A66B] shrink-0" />
                  <span>Detailed campaign click analytics</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                setRole('seller');
                setShowCampaignModal(true);
              }}
              className="mt-6 w-full py-2.5 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-bold rounded-lg shadow-sm transition-colors text-center"
            >
              Select Package
            </button>
          </div>
        ))}
      </div>

      {/* 4-Step Advertising Workflow Explanation (SRS §4.13.2 & §4.13.3) */}
      <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200 space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-lg font-bold text-slate-900">How Promotion Verification Works</h2>
          <p className="text-xs text-slate-500 mt-1">
            Compliant Cameroon financial workflow ensuring fraud prevention and verified ad delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 space-y-2">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-[#1455B8] font-bold text-xs flex items-center justify-center">
              1
            </div>
            <h4 className="text-xs font-bold text-slate-900">Select Offering & Tier</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Choose your business profile, physical product, or service to promote.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 space-y-2">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-[#1455B8] font-bold text-xs flex items-center justify-center">
              2
            </div>
            <h4 className="text-xs font-bold text-slate-900">Pay via MoMo or Orange</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Pay exact XAF package price using official merchant codes (*126# or #150#).
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 space-y-2">
            <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center">
              3
            </div>
            <h4 className="text-xs font-bold text-slate-900">Finance Verification</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              ERNEXIA Finance verifies settlement with telecoms. Receipts alone do not trigger activation.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 space-y-2">
            <div className="w-7 h-7 rounded-full bg-emerald-100 text-[#20A66B] font-bold text-xs flex items-center justify-center">
              4
            </div>
            <h4 className="text-xs font-bold text-slate-900">Live Campaign Serving</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Ad Manager reviews the copy and activates your sponsored tag with real-time analytics.
            </p>
          </div>
        </div>
      </div>

      {showCampaignModal && (
        <CreateCampaignModal onClose={() => setShowCampaignModal(false)} />
      )}
    </div>
  );
};
