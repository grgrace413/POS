import React from 'react';
import {
  LayoutDashboard,
  PackageCheck,
  ShoppingBag,
  Receipt,
  CreditCard,
  FileSpreadsheet,
  Users,
  Truck,
  TrendingUp,
  RotateCcw,
  Coins,
  User as UserIcon,
  LogOut,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { ActiveTab } from '../types';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, isMobileMenuOpen, setIsMobileMenuOpen, products, sales, payables, resetToDefaultData } = useStore();
  const { user, logout } = useAuth();

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
  const pendingPayablesCount = payables.filter(p => p.status === 'pendiente' || p.status === 'parcial').length;

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number; badgeColor?: string }[] = [
    { id: 'dashboard', label: 'Panel General', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventario', icon: PackageCheck, badge: lowStockCount, badgeColor: 'bg-amber-100 text-amber-800 border border-amber-300' },
    { id: 'pos', label: 'Nueva Venta (POS)', icon: ShoppingBag },
    { id: 'sales', label: 'Reporte de Ventas', icon: Receipt },
    { id: 'profit', label: 'Reporte de Ganancias', icon: Coins },
    { id: 'receivables', label: 'Cuentas por Cobrar', icon: CreditCard },
    { id: 'payables', label: 'Cuentas por Pagar', icon: FileSpreadsheet, badge: pendingPayablesCount, badgeColor: 'bg-rose-100 text-rose-800 border border-rose-200' },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'suppliers', label: 'Proveedores', icon: Truck }
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const sidebarContent = (
    <>
      {/* Brand & Logo */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 bg-gradient-to-tr from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center font-bold text-white shrink-0 shadow-md shadow-emerald-500/25">
            <TrendingUp className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-white truncate">PIRINITA</h1>
            <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">Gestión & Finanzas</p>
          </div>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          className="md:hidden p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Navegación
        </div>

        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shadow-xs'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info & Reset */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/60 space-y-2">
        {user && (
          <div className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-xl flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0 truncate text-left">
                <p className="text-xs font-semibold text-slate-200 truncate leading-tight">
                  {user.name || user.username}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] text-slate-400 font-mono">@{user.username}</span>
                  <span className="text-[9px] px-1.5 py-0.2 bg-emerald-950 text-emerald-300 border border-emerald-800/50 rounded font-semibold uppercase">
                    {user.role}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                logout();
                setIsMobileMenuOpen(false);
              }}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg border border-transparent hover:border-rose-900/40 transition-colors cursor-pointer shrink-0"
              title="Cerrar Sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

        <button
          onClick={() => {
            resetToDefaultData();
            setIsMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700/80 border border-slate-700 transition-colors shadow-xs cursor-pointer"
          title="Restablecer datos de prueba"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          <span>Reiniciar Demo</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 border-r border-slate-800 flex-col h-screen sticky top-0 select-none z-20 shadow-xs">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <aside className="relative w-72 max-w-[85vw] bg-slate-900 border-r border-slate-800 h-full flex flex-col z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
