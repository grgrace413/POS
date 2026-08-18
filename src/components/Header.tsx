import React from 'react';
import { ShoppingBag, Database, Menu, User as UserIcon, LogOut } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { DateRangePicker } from './DateRangePicker';

export const Header: React.FC = () => {
  const { activeTab, setActiveTab, dbConnected, setIsMobileMenuOpen } = useStore();
  const { user, logout } = useAuth();

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Panel de Control General', desc: 'Resumen ejecutivo de ventas, cuentas por cobrar, pagar e inventario' };
      case 'inventory':
        return { title: 'Gestión de Inventario', desc: 'Control de stock, precios de costo, precio venta público y márgenes de ganancia' };
      case 'pos':
        return { title: 'Punto de Venta / Registrar Venta', desc: 'Ventas al contado y crédito con selección de clientes y comprobantes' };
      case 'sales':
        return { title: 'Reporte Histórico de Ventas', desc: 'Filtrado de ventas por fechas, tipo (contado/crédito) y clientes' };
      case 'receivables':
        return { title: 'Cuentas por Cobrar (Fiados)', desc: 'Gestión de créditos otorgados a clientes y registro de abonos' };
      case 'payables':
        return { title: 'Cuentas por Pagar (Proveedores)', desc: 'Control de compras a crédito, facturas por pagar y abonos a proveedores' };
      case 'suppliers':
        return { title: 'Directorio de Proveedores', desc: 'Registro, modificación y consulta de información de proveedores' };
      case 'customers':
        return { title: 'Directorio de Clientes', desc: 'Registro, edición, límites de crédito y deudas de clientes' };
      case 'expenses':
        return { title: 'Gastos Operativos', desc: 'Registro de gastos fijos y variables para el cálculo de la utilidad neta' };
      case 'financial':
        return { title: 'Análisis Financiero', desc: 'Estado de Resultados (P&L) y Flujo de Caja (Cash Flow)' };
      default:
        return { title: 'PIRINITA', desc: 'Gestión integral' };
    }
  };

  const { title, desc } = getTabTitle();

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 py-3 md:py-0 min-h-[4rem] flex flex-col md:flex-row md:items-center justify-between gap-3 sticky top-0 z-10 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-100 tracking-tight">{title}</h2>
            <p className="text-[11px] text-slate-400 hidden sm:block">{desc}</p>
          </div>
        </div>

        <div className="md:hidden flex items-center gap-2">
          {activeTab !== 'pos' && (
            <button
              onClick={() => setActiveTab('pos')}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>POS</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold border ${
            dbConnected
              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
              : 'bg-amber-950/60 text-amber-300 border-amber-800/60'
          }`}
          title="Base de datos PostgreSQL en Railway"
        >
          <Database className="w-3.5 h-3.5 shrink-0" />
          <span>{dbConnected ? 'PostgreSQL' : 'Conectando DB...'}</span>
        </div>

        {activeTab !== 'pos' && (
          <button
            onClick={() => setActiveTab('pos')}
            className="hidden md:flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition-colors cursor-pointer shadow-sm shadow-emerald-900/40"
          >
            <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
            <span>+ Nueva Venta</span>
          </button>
        )}

        <DateRangePicker />

        {user && (
          <div className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-slate-800">
            <div className="flex items-center gap-2 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <UserIcon className="w-3 h-3" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-[11px] font-semibold text-slate-200 leading-tight truncate max-w-[100px]">{user.name || user.username}</p>
                <p className="text-[9px] text-emerald-400 uppercase font-mono leading-none">{user.role}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg border border-transparent hover:border-rose-900/50 transition-colors cursor-pointer"
              title="Cerrar Sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
