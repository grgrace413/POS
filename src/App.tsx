import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { LoginView } from './components/LoginView';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';

import { DashboardView } from './components/DashboardView';
import { InventoryView } from './components/InventoryView';
import { POSView } from './components/POSView';
import { SalesReportView } from './components/SalesReportView';
import { ProfitReportView } from './components/ProfitReportView';
import { ReceivablesView } from './components/ReceivablesView';
import { PayablesView } from './components/PayablesView';
import { SuppliersView } from './components/SuppliersView';
import { CustomersView } from './components/CustomersView';

const MainContent: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();
  const { activeTab } = useStore();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-3">
        <div className="w-8 h-8 border-3 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
        <span className="text-xs font-medium">Verificando sesión...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginView />;
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'inventory':
        return <InventoryView />;
      case 'pos':
        return <POSView />;
      case 'sales':
        return <SalesReportView />;
      case 'profit':
        return <ProfitReportView />;
      case 'receivables':
        return <ReceivablesView />;
      case 'payables':
        return <PayablesView />;
      case 'suppliers':
        return <SuppliersView />;
      case 'customers':
        return <CustomersView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-600 selection:text-white">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col bg-slate-950">
        <Header />
        <div className="flex-1 overflow-y-auto pb-12">
          {renderActiveTab()}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <MainContent />
      </StoreProvider>
    </AuthProvider>
  );
}

