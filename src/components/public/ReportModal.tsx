import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const ReportModal: React.FC = () => {
  const { activeReportModal, setActiveReportModal, submitReport } = useApp();
  const [reason, setReason] = useState<'fraud' | 'misleading' | 'incorrect_price' | 'inappropriate_image' | 'fake_review' | 'impersonation' | 'policy_violation'>('incorrect_price');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!activeReportModal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport(activeReportModal.type, activeReportModal.id, activeReportModal.title, reason, details);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setActiveReportModal(null);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
            <ShieldAlert className="w-5 h-5" />
            <span>Report Policy Violation</span>
          </div>
          <button
            onClick={() => setActiveReportModal(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <div className="text-sm font-bold text-slate-800">Report Submitted</div>
            <p className="text-xs text-slate-500">
              Our moderation team will review "{activeReportModal.title}" according to ERNEXIA community safety standards.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
            <div>
              <span className="text-slate-500">Reporting Item:</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5 truncate">{activeReportModal.title}</div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Reason for report:</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as any)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              >
                <option value="incorrect_price">Incorrect Price or Currency Misrepresentation</option>
                <option value="fraud">Suspected Fraud or Counterfeit Merchandise</option>
                <option value="misleading">Misleading Specifications / Stock Not in Douala</option>
                <option value="inappropriate_image">Inappropriate / Copyrighted Images</option>
                <option value="impersonation">Business Impersonation</option>
                <option value="policy_violation">Other Terms of Service Breach</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Additional details for moderator:</label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Explain the issue with this listing or merchant..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg resize-none h-20"
                required
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveReportModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-sm"
              >
                Submit to Moderation
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
