import React from 'react';
import { useApp } from '../../context/AppContext';
import { Phone, MessageSquare, MapPin, Shield, CheckCircle, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveTab } = useApp();

  return (
    <footer className="bg-[#103B7A] text-slate-200 mt-20 border-t border-blue-900">
      {/* High-Impact Brand Banner */}
      <div className="border-b border-blue-900/60 bg-[#0d2f62] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <div className="text-xl font-bold text-white tracking-tight">
              ERNEXIA: Discover. Connect. Grow.
            </div>
            <p className="text-sm text-blue-200 mt-1">
              Cameroon's premier digital discovery network connecting physical shops, services & buyers in Douala and beyond.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('advertise')}
              className="px-5 py-2.5 bg-[#FF8A00] hover:bg-[#e67c00] text-white text-xs font-semibold rounded-lg shadow-sm transition-all whitespace-nowrap"
            >
              Promote on ERNEXIA
            </button>
            <button
              onClick={() => setActiveTab('businesses')}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Browse Verified Directory
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div className="space-y-4">
          <div className="bg-white p-2.5 rounded-lg inline-block shadow-sm">
            <img
              src="/assets/aistudio/Ernexia_Cameroon_Business_Network_Logo_795b7abd.png"
              alt="ERNEXIA"
              className="h-10 w-auto object-contain"
            />
          </div>
          <p className="text-xs text-blue-200 leading-relaxed">
            Direct customer-to-seller connections. No cart deductions, no checkout markups. Buy direct via WhatsApp or phone.
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs text-blue-300">
            <MapPin className="w-4 h-4 text-[#FF8A00]" />
            <span>Douala, Littoral Region, Cameroon</span>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Discovery Network</h4>
          <ul className="space-y-2 text-xs text-blue-200">
            <li><button onClick={() => setActiveTab('discover')} className="hover:text-white transition-colors">Featured Products</button></li>
            <li><button onClick={() => setActiveTab('services')} className="hover:text-white transition-colors">Professional Services</button></li>
            <li><button onClick={() => setActiveTab('businesses')} className="hover:text-white transition-colors">Douala Verified Shops</button></li>
            <li><button onClick={() => setActiveTab('categories')} className="hover:text-white transition-colors">Product Categories</button></li>
            <li><button onClick={() => setActiveTab('advertise')} className="hover:text-white transition-colors">Advertising Packages</button></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Merchant Ecosystem</h4>
          <ul className="space-y-2 text-xs text-blue-200">
            <li><span className="text-white font-medium">Multi-Business Dashboard</span></li>
            <li><span>Direct WhatsApp Contact Generation</span></li>
            <li><span>MTN MoMo & Orange Money Ad Payments</span></li>
            <li><span>RCCM Merchant Verification Standards</span></li>
            <li><span>Custom Delivery Area Configurations</span></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Platform Governance</h4>
          <div className="bg-blue-950/60 p-3 rounded-lg border border-blue-900/80 text-xs text-blue-200 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <Shield className="w-4 h-4" />
              <span>Direct Payment Model</span>
            </div>
            <p className="text-[11px] leading-relaxed text-blue-300">
              ERNEXIA does not process customer-to-seller product payments or operate delivery fleets. Product transactions are agreed directly between buyers and merchants.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-blue-900/80 py-6 px-4 text-xs text-blue-300 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} ERNEXIA Cameroon. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer">Terms of Service</span>
            <span className="hover:text-white cursor-pointer">Security & Moderation</span>
            <span className="hover:text-white cursor-pointer">PWA Installable App</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
