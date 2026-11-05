import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, CheckCircle2, ShieldCheck, CreditCard, Sparkles, AlertCircle } from 'lucide-react';

interface CreateCampaignModalProps {
  onClose: () => void;
}

export const CreateCampaignModal: React.FC<CreateCampaignModalProps> = ({ onClose }) => {
  const { 
    activeSellerBusinessId, 
    businesses, 
    products, 
    services, 
    adPackages, 
    createCampaign 
  } = useApp();

  const business = businesses.find(b => b.id === activeSellerBusinessId);
  const eligibleProducts = products.filter(p => p.businessId === activeSellerBusinessId);
  const eligibleServices = services.filter(s => s.businessId === activeSellerBusinessId);

  // Wizard state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedListingId, setSelectedListingId] = useState<string>(eligibleProducts[0]?.id || '');
  const [selectedPackageId, setSelectedPackageId] = useState<string>(adPackages[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'mtn_momo' | 'orange_money' | 'bank_transfer'>('mtn_momo');
  const [paymentReference, setPaymentReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const selectedPackage = adPackages.find(p => p.id === selectedPackageId) || adPackages[0];

  const handleCompleteSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!business || !paymentReference.trim()) return;

    setSubmitting(true);
    createCampaign({
      businessId: business.id,
      packageId: selectedPackage.id,
      listingId: selectedListingId || undefined,
      paymentMethod,
      paymentReference
    });

    setTimeout(() => {
      setSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2500);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">Launch Advertising Campaign</h2>
            <div className="text-xs text-slate-500 mt-0.5">
              Promoting: <strong className="text-[#1455B8]">{business?.name}</strong>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="my-4 flex items-center justify-between text-xs font-semibold px-2">
          <span className={step >= 1 ? 'text-[#1455B8]' : 'text-slate-400'}>1. Choose Package</span>
          <span className="text-slate-300">───</span>
          <span className={step >= 2 ? 'text-[#1455B8]' : 'text-slate-400'}>2. Select Target Item</span>
          <span className="text-slate-300">───</span>
          <span className={step >= 3 ? 'text-[#1455B8]' : 'text-slate-400'}>3. Payment Verification</span>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#20A66B] mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-slate-900">Payment Submitted for Verification</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              Your campaign payment reference has been recorded. In accordance with ERNEXIA financial policy (SRS §4.13.3), our Finance Manager will verify settlement with MTN/Orange before the campaign is activated.
            </p>
          </div>
        ) : (
          <div>
            {/* Step 1: Package Selection */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="text-xs font-semibold text-slate-700">Select an Advertising Package:</div>
                <div className="space-y-2.5">
                  {adPackages.map((pkg) => (
                    <div
                      key={pkg.id}
                      onClick={() => setSelectedPackageId(pkg.id)}
                      className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                        selectedPackageId === pkg.id 
                          ? 'border-[#1455B8] bg-blue-50/50 shadow-xs' 
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{pkg.name}</span>
                          <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                            {pkg.badgeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">{pkg.description}</p>
                        <div className="text-[11px] text-slate-400 mt-1">Duration: {pkg.durationDays} Days</div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-base font-black text-slate-900 font-mono-numbers">
                          {pkg.priceXAF.toLocaleString()} <span className="text-xs font-semibold text-slate-600">XAF</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-2 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-bold rounded-lg shadow-sm"
                  >
                    Continue to Target Item →
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Listing Selection */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="text-xs font-semibold text-slate-700">Choose which offering to highlight:</div>
                
                <div className="space-y-2">
                  <label className="p-3 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-slate-50">
                    <input
                      type="radio"
                      name="targetListing"
                      value=""
                      checked={selectedListingId === ''}
                      onChange={() => setSelectedListingId('')}
                      className="text-[#1455B8]"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900">Entire Business Profile ({business?.name})</div>
                      <div className="text-[11px] text-slate-500">Showcase your brand & showroom branches</div>
                    </div>
                  </label>

                  {eligibleProducts.map(p => (
                    <label key={p.id} className="p-3 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="targetListing"
                        value={p.id}
                        checked={selectedListingId === p.id}
                        onChange={() => setSelectedListingId(p.id)}
                        className="text-[#1455B8]"
                      />
                      <div className="flex-1 truncate">
                        <div className="text-xs font-bold text-slate-900 truncate">{p.title}</div>
                        <div className="text-[11px] text-slate-500">Product · {p.category}</div>
                      </div>
                      <span className="text-xs font-mono-numbers font-semibold text-slate-700">
                        {p.priceXAF ? `${p.priceXAF.toLocaleString()} XAF` : 'Price on request'}
                      </span>
                    </label>
                  ))}

                  {eligibleServices.map(s => (
                    <label key={s.id} className="p-3 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="targetListing"
                        value={s.id}
                        checked={selectedListingId === s.id}
                        onChange={() => setSelectedListingId(s.id)}
                        className="text-[#1455B8]"
                      />
                      <div className="flex-1 truncate">
                        <div className="text-xs font-bold text-slate-900 truncate">{s.title}</div>
                        <div className="text-[11px] text-slate-500">Service · {s.category}</div>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="pt-3 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-5 py-2 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-bold rounded-lg shadow-sm"
                  >
                    Continue to Payment →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Payment Details & Reference */}
            {step === 3 && (
              <form onSubmit={handleCompleteSubmission} className="space-y-4 text-xs">
                {/* Cost Summary Box */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-slate-500 text-[11px] block">Selected Package</span>
                    <strong className="text-slate-900 text-sm">{selectedPackage.name}</strong>
                    <span className="text-slate-400 block text-[10px]">Active for {selectedPackage.durationDays} days</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 text-[11px] block">Payable to ERNEXIA</span>
                    <div className="text-lg font-black text-slate-900 font-mono-numbers">
                      {selectedPackage.priceXAF.toLocaleString()} <span className="text-xs font-bold">XAF</span>
                    </div>
                  </div>
                </div>

                {/* Method Chooser */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Select Payment Method (Cameroon):</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('mtn_momo')}
                      className={`p-2.5 rounded-lg border text-center transition-colors ${
                        paymentMethod === 'mtn_momo' ? 'border-[#FF8A00] bg-amber-50 font-bold text-amber-900' : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">MTN MoMo</div>
                      <div className="text-[10px] text-slate-500">*126# Douala</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('orange_money')}
                      className={`p-2.5 rounded-lg border text-center transition-colors ${
                        paymentMethod === 'orange_money' ? 'border-[#FF8A00] bg-orange-50 font-bold text-orange-900' : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">Orange Money</div>
                      <div className="text-[10px] text-slate-500">#150# Douala</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank_transfer')}
                      className={`p-2.5 rounded-lg border text-center transition-colors ${
                        paymentMethod === 'bank_transfer' ? 'border-[#1455B8] bg-blue-50 font-bold text-blue-900' : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">Bank Transfer</div>
                      <div className="text-[10px] text-slate-500">Afriland / UBA</div>
                    </button>
                  </div>
                </div>

                {/* Instructions Box */}
                <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-200 text-blue-950 text-[11px] leading-relaxed">
                  {paymentMethod === 'mtn_momo' && (
                    <p>
                      Dial <strong>*126#</strong> &gt; Pay Merchant code <strong>677981245 (ERNEXIA SARL)</strong> with amount <strong>{selectedPackage.priceXAF.toLocaleString()} XAF</strong>. Copy your transaction reference SMS below.
                    </p>
                  )}
                  {paymentMethod === 'orange_money' && (
                    <p>
                      Dial <strong>#150#</strong> &gt; Merchant Pay &gt; Enter code <strong>4882199 (ERNEXIA SARL)</strong> with amount <strong>{selectedPackage.priceXAF.toLocaleString()} XAF</strong>. Paste transaction ID below.
                    </p>
                  )}
                  {paymentMethod === 'bank_transfer' && (
                    <p>
                      Transfer to <strong>ERNEXIA Cameroon SARL</strong>, Afriland First Bank Douala Branch, Account: <strong>10005-0012-09876543210-91</strong>.
                    </p>
                  )}
                </div>

                {/* Transaction Reference Input */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Transaction ID / Reference Code *
                  </label>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder={paymentMethod === 'mtn_momo' ? 'e.g. MOMO-CMR-981245002-XAF' : 'e.g. OM-CI-7788990-DLA'}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono-numbers text-slate-900 font-bold"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Our finance team verifies this reference code against bank statements before activating.
                  </span>
                </div>

                <div className="pt-3 flex justify-between items-center border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg"
                  >
                    ← Back
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 bg-[#FF8A00] hover:bg-[#e67c00] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
                  >
                    {submitting ? 'Submitting Reference...' : 'Submit Payment for Verification'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
