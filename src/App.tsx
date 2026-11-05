/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { DiscoverView } from './components/public/DiscoverView';
import { CategoriesView } from './components/public/CategoriesView';
import { ServicesView } from './components/public/ServicesView';
import { BusinessesView } from './components/public/BusinessesView';
import { AdvertiseView } from './components/public/AdvertiseView';
import { SellerDashboard } from './components/seller/SellerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CustomerDashboard } from './components/customer/CustomerDashboard';
import { ListingDetailModal } from './components/public/ListingDetailModal';
import { BusinessDetailModal } from './components/public/BusinessDetailModal';
import { ReportModal } from './components/public/ReportModal';

const AppContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Top Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'discover' && <DiscoverView />}
        {activeTab === 'categories' && <CategoriesView />}
        {activeTab === 'services' && <ServicesView />}
        {activeTab === 'businesses' && <BusinessesView />}
        {activeTab === 'advertise' && <AdvertiseView />}
        {activeTab === 'seller_portal' && <SellerDashboard />}
        {activeTab === 'admin_portal' && <AdminDashboard />}
        {activeTab === 'customer_account' && <CustomerDashboard />}
      </main>

      {/* Global Interactive Modals */}
      <ListingDetailModal />
      <BusinessDetailModal />
      <ReportModal />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
