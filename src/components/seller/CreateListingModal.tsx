import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PriceType, ListingCondition, AvailabilityStatus, DeliveryDetails } from '../../types';
import { X, Plus, Trash2, Image, AlertCircle } from 'lucide-react';
import { PRODUCT_CATEGORIES, SERVICE_CATEGORIES } from '../../data/initialData';

interface CreateListingModalProps {
  onClose: () => void;
}

export const CreateListingModal: React.FC<CreateListingModalProps> = ({ onClose }) => {
  const { 
    activeSellerBusinessId, 
    businesses, 
    createProductListing, 
    createServiceListing 
  } = useApp();

  const business = businesses.find(b => b.id === activeSellerBusinessId);
  const [listingType, setListingType] = useState<'product' | 'service'>('product');

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [priceType, setPriceType] = useState<PriceType>('exact');
  const [priceXAF, setPriceXAF] = useState<string>('150000');
  const [condition, setCondition] = useState<ListingCondition>('new');
  const [availability, setAvailability] = useState<AvailabilityStatus>('available');
  const [description, setDescription] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState(business?.branches[0]?.id || '');
  
  // Image selection / custom URL
  const [mainImage, setMainImage] = useState('/src/assets/images/featured_electronics_douala_1793883025963.jpg');

  // Specifications
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([
    { key: 'Warranty', value: '1 Year Local Warranty' },
    { key: 'Origin', value: 'Original Imported' }
  ]);

  const handleAddSpec = () => {
    setSpecs([...specs, { key: '', value: '' }]);
  };

  const handleRemoveSpec = (idx: number) => {
    setSpecs(specs.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !business) return;

    const delivery: DeliveryDetails = business.delivery || {
      available: true,
      pickupOnly: false,
      coverage: 'city',
      coverageDetails: 'Express courier across Douala.',
      instructions: 'Inspection allowed upon delivery.'
    };

    if (listingType === 'product') {
      const specifications: Record<string, string> = {};
      specs.forEach(s => {
        if (s.key.trim() && s.value.trim()) specifications[s.key] = s.value;
      });

      createProductListing({
        businessId: business.id,
        branchId: selectedBranchId || business.branches[0]?.id,
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description,
        mainImage,
        additionalImages: [],
        category,
        priceType,
        priceXAF: priceType === 'exact' ? Number(priceXAF) : undefined,
        condition,
        availability,
        delivery,
        specifications,
        publicationStatus: 'published',
        moderationStatus: 'pending_review' // SRS requirement: flagged for subsequent moderation!
      });
    } else {
      createServiceListing({
        businessId: business.id,
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description,
        mainImage,
        category,
        priceType,
        startingPriceXAF: priceType === 'starting_at' ? Number(priceXAF) : undefined,
        coverageAreas: ['Douala & Littoral Region', 'CEMAC Corridor'],
        availability,
        contactInstructions: 'Contact via WhatsApp with project specifications.',
        publicationStatus: 'published',
        moderationStatus: 'pending_review'
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">Publish New Offering</h2>
            <div className="text-xs text-slate-500 mt-0.5">
              Publishing under: <strong className="text-[#1455B8]">{business?.name}</strong>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          
          {/* Segmented Type Switcher */}
          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => { setListingType('product'); setCategory(PRODUCT_CATEGORIES[0]); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                listingType === 'product' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Physical Product
            </button>
            <button
              type="button"
              onClick={() => { setListingType('service'); setCategory(SERVICE_CATEGORIES[0]); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                listingType === 'service' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Professional Service
            </button>
          </div>

          {/* Title */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {listingType === 'product' ? 'Product Name & Model' : 'Service Title'} *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={listingType === 'product' ? 'e.g. HP OMEN 16 Gaming Laptop 16GB RTX 4060' : 'e.g. Commercial Air Conditioning Installation & Audit'}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#1455B8]"
              required
            />
          </div>

          {/* Category & Branch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              >
                {(listingType === 'product' ? PRODUCT_CATEGORIES : SERVICE_CATEGORIES).map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Associated Showroom Branch</label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              >
                {business?.branches.map(br => (
                  <option key={br.id} value={br.id}>{br.name} ({br.neighborhood})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing Rules (SRS §4.3.1: Exact Price or Price on Request) */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <label className="block font-semibold text-slate-800">Cameroon Pricing Model (XAF)</label>
            
            <div className="flex gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="priceType"
                  value="exact"
                  checked={priceType === 'exact'}
                  onChange={() => setPriceType('exact')}
                  className="text-[#1455B8]"
                />
                <span className="font-medium text-slate-700">Exact XAF Price</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="priceType"
                  value="request"
                  checked={priceType === 'request'}
                  onChange={() => setPriceType('request')}
                  className="text-[#1455B8]"
                />
                <span className="font-medium text-slate-700">Price on Request</span>
              </label>

              {listingType === 'service' && (
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="priceType"
                    value="starting_at"
                    checked={priceType === 'starting_at'}
                    onChange={() => setPriceType('starting_at')}
                    className="text-[#1455B8]"
                  />
                  <span className="font-medium text-slate-700">Starting at XAF</span>
                </label>
              )}
            </div>

            {(priceType === 'exact' || priceType === 'starting_at') && (
              <div className="relative max-w-xs">
                <input
                  type="number"
                  value={priceXAF}
                  onChange={(e) => setPriceXAF(e.target.value)}
                  placeholder="e.g. 250000"
                  className="w-full p-2 pr-14 bg-white border border-slate-200 rounded-lg font-mono-numbers text-slate-900 font-bold"
                  min="0"
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-xs">
                  XAF
                </span>
              </div>
            )}
          </div>

          {/* Condition & Availability (if Product) */}
          {listingType === 'product' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Item Condition</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="new">Brand New (Original Factory Sealed)</option>
                  <option value="refurbished">Certified Refurbished</option>
                  <option value="used">Gently Used / Tested</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Availability Status</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="available">In Stock (Immediate Douala Dispatch)</option>
                  <option value="temporarily_unavailable">Pre-Order / 48h Transit</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
            </div>
          )}

          {/* Image Chooser */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Main Commercial Photograph</label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {[
                { name: 'Tech Store', path: '/src/assets/images/featured_electronics_douala_1793883025963.jpg' },
                { name: 'Commercial Hub', path: '/src/assets/images/hero_douala_commercial_hub_1793883026227.jpg' },
                { name: 'Fashion Boutique', path: '/src/assets/images/featured_fashion_boutique_1793883027238.jpg' },
                { name: 'Consulting Suite', path: '/src/assets/images/featured_service_consulting_1793883026134.jpg' }
              ].map(img => (
                <button
                  type="button"
                  key={img.path}
                  onClick={() => setMainImage(img.path)}
                  className={`p-1 rounded-lg border text-left transition-all overflow-hidden ${
                    mainImage === img.path ? 'border-[#1455B8] ring-2 ring-blue-200' : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.path} alt={img.name} className="w-full h-12 object-cover rounded" />
                  <div className="text-[10px] text-slate-600 truncate mt-1 text-center">{img.name}</div>
                </button>
              ))}
            </div>
            <input
              type="text"
              value={mainImage}
              onChange={(e) => setMainImage(e.target.value)}
              placeholder="Or enter image URL..."
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 text-xs"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Description & Selling Points *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact details, warranty terms, accessories included, and origin..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg resize-none h-24"
              required
            />
          </div>

          {/* Specifications Table (if Product) */}
          {listingType === 'product' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">Technical Specifications</span>
                <button
                  type="button"
                  onClick={handleAddSpec}
                  className="text-xs text-[#1455B8] font-bold flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Spec Row</span>
                </button>
              </div>

              {specs.map((spec, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={spec.key}
                    onChange={(e) => {
                      const updated = [...specs];
                      updated[i].key = e.target.value;
                      setSpecs(updated);
                    }}
                    placeholder="Feature (e.g. RAM)"
                    className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) => {
                      const updated = [...specs];
                      updated[i].value = e.target.value;
                      setSpecs(updated);
                    }}
                    placeholder="Value (e.g. 32GB DDR5)"
                    className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSpec(i)}
                    className="p-2 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Moderation Policy Notice */}
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 flex items-start gap-2 text-amber-900 text-xs">
            <AlertCircle className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>Instant Publication:</strong> Your listing will become publicly searchable immediately. In accordance with ERNEXIA compliance (SRS §4.3.2), newly published listings are flagged for subsequent administrative moderation.
            </p>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#1455B8] hover:bg-[#103B7A] text-white font-bold rounded-lg shadow-sm"
            >
              Publish Listing Now
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
