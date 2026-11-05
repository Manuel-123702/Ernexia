import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShieldCheck, 
  CreditCard, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Eye, 
  History,
  Store,
  Sparkles,
  Lock
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    products,
    services,
    businesses,
    campaigns,
    reports,
    auditLogs,
    updateListingModeration,
    verifyCampaignPayment,
    approveCampaign,
    verifyBusinessBadge,
    setActiveDetailItem,
    setActiveDetailBusiness
  } = useApp();

  const [adminTab, setAdminTab] = useState<'moderation' | 'finance' | 'campaigns' | 'businesses' | 'reports' | 'audit'>('moderation');

  // Filter queues
  const pendingProductModerations = products.filter(p => p.moderationStatus === 'pending_review' || p.moderationStatus === 'flagged');
  const pendingServiceModerations = services.filter(s => s.moderationStatus === 'pending_review' || s.moderationStatus === 'flagged');
  
  const pendingFinancePayments = campaigns.filter(c => c.status === 'pending_payment_verification');
  const pendingAdApprovals = campaigns.filter(c => c.status === 'pending_approval');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1">
            <Lock className="w-3.5 h-3.5" />
            <span>ERNEXIA CENTRAL GOVERNANCE & MODERATION CONSOLE</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Platform Administration & Settlement Desk
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Operational role: Super Administrator / Content Moderator & Finance Desk.
          </p>
        </div>

        {/* Quick Queues Badge */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-800 px-4 py-2 rounded-xl border border-slate-700 text-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Moderation Queue</span>
            <span className="text-lg font-black text-amber-400 font-mono-numbers">
              {pendingProductModerations.length + pendingServiceModerations.length}
            </span>
          </div>

          <div className="bg-slate-800 px-4 py-2 rounded-xl border border-slate-700 text-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">MoMo Payments</span>
            <span className="text-lg font-black text-[#20A66B] font-mono-numbers">
              {pendingFinancePayments.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Admin Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 px-6 bg-slate-50 flex items-center gap-6 text-xs font-bold text-slate-600 overflow-x-auto">
          <button
            onClick={() => setAdminTab('moderation')}
            className={`py-4 border-b-2 transition-colors whitespace-nowrap ${
              adminTab === 'moderation' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Listing Moderation ({pendingProductModerations.length + pendingServiceModerations.length})
          </button>
          <button
            onClick={() => setAdminTab('finance')}
            className={`py-4 border-b-2 transition-colors whitespace-nowrap ${
              adminTab === 'finance' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Finance / MoMo Verification ({pendingFinancePayments.length})
          </button>
          <button
            onClick={() => setAdminTab('campaigns')}
            className={`py-4 border-b-2 transition-colors whitespace-nowrap ${
              adminTab === 'campaigns' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Ad Campaign Activation ({pendingAdApprovals.length})
          </button>
          <button
            onClick={() => setAdminTab('businesses')}
            className={`py-4 border-b-2 transition-colors whitespace-nowrap ${
              adminTab === 'businesses' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Merchant Verification Desk ({businesses.length})
          </button>
          <button
            onClick={() => setAdminTab('reports')}
            className={`py-4 border-b-2 transition-colors whitespace-nowrap ${
              adminTab === 'reports' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Safety Reports ({reports.length})
          </button>
          <button
            onClick={() => setAdminTab('audit')}
            className={`py-4 border-b-2 transition-colors whitespace-nowrap ${
              adminTab === 'audit' ? 'border-[#1455B8] text-[#1455B8]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Audit Log Ledger ({auditLogs.length})
          </button>
        </div>

        {/* Tab 1: Moderation Queue (SRS §4.3.2) */}
        {adminTab === 'moderation' && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Content Moderation Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review newly published products and services for price integrity, authenticity, and compliance.
              </p>
            </div>

            {pendingProductModerations.length === 0 && pendingServiceModerations.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                ✓ All listings have been reviewed and approved by moderators.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingProductModerations.map(p => {
                  const biz = businesses.find(b => b.id === p.businessId);
                  return (
                    <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <img src={p.mainImage} alt={p.title} className="w-16 h-16 object-cover rounded-lg border shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{p.title}</span>
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                              {p.moderationStatus}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Merchant: <strong>{biz?.name}</strong> · Category: {p.category}
                          </div>
                          <div className="text-xs font-mono-numbers font-bold text-slate-800 mt-1">
                            {p.priceType === 'exact' && p.priceXAF ? `${p.priceXAF.toLocaleString()} XAF` : 'Price on request'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-auto">
                        <button
                          onClick={() => setActiveDetailItem({ type: 'product', item: p })}
                          className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-300"
                        >
                          Inspect
                        </button>
                        <button
                          onClick={() => updateListingModeration(p.id, 'product', 'approved')}
                          className="px-4 py-1.5 bg-[#20A66B] hover:bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateListingModeration(p.id, 'product', 'restricted', 'Flagged by moderation')}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg"
                        >
                          Restrict
                        </button>
                      </div>
                    </div>
                  );
                })}

                {pendingServiceModerations.map(s => {
                  const biz = businesses.find(b => b.id === s.businessId);
                  return (
                    <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <img src={s.mainImage} alt={s.title} className="w-16 h-16 object-cover rounded-lg border shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{s.title}</span>
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                              Service · {s.moderationStatus}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Merchant: <strong>{biz?.name}</strong> · Category: {s.category}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-auto">
                        <button
                          onClick={() => updateListingModeration(s.id, 'service', 'approved')}
                          className="px-4 py-1.5 bg-[#20A66B] hover:bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm"
                        >
                          Approve Service
                        </button>
                        <button
                          onClick={() => updateListingModeration(s.id, 'service', 'restricted')}
                          className="px-3 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-lg"
                        >
                          Restrict
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Finance MoMo Verification Queue (SRS §4.13.3) */}
        {adminTab === 'finance' && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Advertising Payment Verification Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify MTN MoMo, Orange Money, or bank wire transactions against official company statements before campaigns can be activated.
              </p>
            </div>

            {pendingFinancePayments.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                ✓ No pending payments in the queue. All submissions verified.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingFinancePayments.map(camp => {
                  const biz = businesses.find(b => b.id === camp.businessId);
                  return (
                    <div key={camp.id} className="p-5 rounded-xl border border-slate-200 bg-amber-50/40 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-900">{camp.packageName}</span>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                              Payment Verification Needed
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            Merchant: <strong>{biz?.name}</strong> · Submitted: {new Date(camp.createdAt).toLocaleString()}
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block font-semibold">Payment Amount</span>
                          <span className="text-lg font-black text-slate-900 font-mono-numbers">
                            {camp.packagePriceXAF.toLocaleString()} <span className="text-xs">XAF</span>
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Payment Method:</span>
                          <span className="font-bold text-slate-800 uppercase">{camp.paymentMethod?.replace('_', ' ')}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Merchant Reference Code:</span>
                          <span className="font-mono-numbers font-bold text-[#1455B8]">{camp.paymentReference}</span>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">
                          Confirming settlement transfers status to "Pending Ad Approval"
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => verifyCampaignPayment(camp.id, false)}
                            className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold rounded-lg"
                          >
                            Reject (Unverified)
                          </button>

                          <button
                            onClick={() => verifyCampaignPayment(camp.id, true)}
                            className="px-4 py-1.5 bg-[#20A66B] hover:bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Confirm & Verify Settlement</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Campaign Activation (SRS §4.13.2) */}
        {adminTab === 'campaigns' && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Campaign Schedule & Activation Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Payments verified by Finance Desk. Advertising Manager reviews ad material and activates live broadcast.
              </p>
            </div>

            {pendingAdApprovals.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                ✓ No campaigns currently waiting for Advertising Manager activation.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingAdApprovals.map(camp => {
                  const biz = businesses.find(b => b.id === camp.businessId);
                  return (
                    <div key={camp.id} className="p-4 rounded-xl border border-slate-200 bg-blue-50/40 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{camp.packageName}</div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          Merchant: <strong>{biz?.name}</strong> · Verified By: {camp.paymentVerifiedBy}
                        </div>
                        <div className="text-[11px] text-[#20A66B] font-semibold mt-1">
                          ✓ Payment verified: {camp.packagePriceXAF.toLocaleString()} XAF
                        </div>
                      </div>

                      <button
                        onClick={() => approveCampaign(camp.id, true)}
                        className="px-4 py-2 bg-[#1455B8] hover:bg-[#103B7A] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Activate Live Campaign</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Merchant Verification Desk */}
        {adminTab === 'businesses' && (
          <div className="p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Registered Businesses & RCCM Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {businesses.map(b => (
                <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs">{b.name}</span>
                      {b.verificationStatus === 'verified' && (
                        <CheckCircle2 className="w-4 h-4 text-[#20A66B]" />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">{b.branches[0]?.address || 'Douala'}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Owner ID: {b.ownerId}</div>
                  </div>

                  <button
                    onClick={() => verifyBusinessBadge(b.id, b.verificationStatus !== 'verified')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      b.verificationStatus === 'verified'
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold'
                    }`}
                  >
                    {b.verificationStatus === 'verified' ? 'Revoke Badge' : 'Verify Merchant'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Safety Reports */}
        {adminTab === 'reports' && (
          <div className="p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">User Filed Reports & Violations</h2>
            {reports.map(rep => (
              <div key={rep.id} className="p-4 rounded-xl border border-red-100 bg-red-50/30 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-red-900">Reason: {rep.reason.replace('_', ' ').toUpperCase()}</span>
                  <span className="text-[10px] text-slate-400">{new Date(rep.createdAt).toLocaleString()}</span>
                </div>
                <div className="text-slate-800">Target: <strong>{rep.targetTitle}</strong></div>
                <p className="text-slate-600">{rep.details}</p>
                <div className="text-[11px] text-slate-400">Reporter: {rep.reporterEmail}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 6: Immutable Audit Log Ledger (SRS §3.1 & §7.1) */}
        {adminTab === 'audit' && (
          <div className="p-6">
            <h2 className="text-sm font-bold text-slate-900 mb-3">System Audit Log Ledger</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 font-mono-numbers">
                <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Actor</th>
                    <th className="py-2.5 px-3">Entity</th>
                    <th className="py-2.5 px-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {auditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{log.action}</td>
                      <td className="py-2.5 px-3 text-slate-500">{log.actorEmail}</td>
                      <td className="py-2.5 px-3 text-[#1455B8]">{log.targetEntity}</td>
                      <td className="py-2.5 px-3 text-slate-600 font-sans">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
