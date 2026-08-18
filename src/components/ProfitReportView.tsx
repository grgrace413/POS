import React, { useState } from 'react';
import {
  Coins,
  Search,
  Filter,
  DollarSign,
  Calendar,
  Eye,
  TrendingUp,
  Percent,
  Boxes,
  ArrowUpRight,
  Receipt,
  Scale,
  PieChart,
  ShoppingBag,
  Wallet,
  HandCoins,
  Printer,
  Share2,
  Download,
  MessageCircle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DateRangeFilter, Sale } from '../types';
import { formatCurrency, isDateInRange, getPresetDateRange } from '../lib/utils';
import { ProfitReportExportModal } from './ProfitReportExportModal';
import { ReceiptModal } from './ReceiptModal';

export const ProfitReportView: React.FC = () => {
  const { sales, receivablePayments, dateRange, setDateRange } = useStore();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'todas' | 'contado' | 'credito'>('todas');
  const [activeTab, setActiveTab] = useState<'sales' | 'products'>('sales');
  const [viewingSale, setViewingSale] = useState<Sale | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [viewingReceiptForSale, setViewingReceiptForSale] = useState<Sale | null>(null);

  const handlePresetChange = (preset: DateRangeFilter['preset']) => {
    if (preset === 'personalizado') {
      setDateRange(prev => ({ ...prev, preset: 'personalizado' }));
    } else {
      const dates = getPresetDateRange(preset);
      setDateRange({
        preset,
        startDate: dates.startDate,
        endDate: dates.endDate
      });
    }
  };

  // Filter Sales by Date, Search, and Type
  const filteredSales = sales.filter(s => {
    const matchesDate = isDateInRange(s.date, dateRange);
    const matchesSearch =
      s.saleNumber.toLowerCase().includes(search.toLowerCase()) ||
      (s.customerName && s.customerName.toLowerCase().includes(search.toLowerCase())) ||
      s.items.some(i => i.productName.toLowerCase().includes(search.toLowerCase()));

    const matchesType = typeFilter === 'todas' || s.type === typeFilter;

    return matchesDate && matchesSearch && matchesType;
  });

  // Global Totals
  const totalRevenue = filteredSales.reduce((acc, s) => acc + s.total, 0);
  const totalCost = filteredSales.reduce((acc, s) => acc + s.costTotal, 0);
  const totalGrossProfit = totalRevenue - totalCost;
  const globalMarginPercent = totalRevenue > 0 ? (totalGrossProfit / totalRevenue) * 100 : 0;

  // Contado breakdown
  const cashSales = filteredSales.filter(s => s.type === 'contado');
  const cashRevenue = cashSales.reduce((acc, s) => acc + s.total, 0);
  const cashCost = cashSales.reduce((acc, s) => acc + s.costTotal, 0);
  const cashProfit = cashRevenue - cashCost;
  const cashMarginPercent = cashRevenue > 0 ? (cashProfit / cashRevenue) * 100 : 0;

  // Crédito breakdown
  const creditSales = filteredSales.filter(s => s.type === 'credito');
  const creditRevenue = creditSales.reduce((acc, s) => acc + s.total, 0);
  const creditCost = creditSales.reduce((acc, s) => acc + s.costTotal, 0);
  const creditProfit = creditRevenue - creditCost;
  const creditMarginPercent = creditRevenue > 0 ? (creditProfit / creditRevenue) * 100 : 0;

  // Abonos de Crédito cobrados en el periodo
  const filteredReceivablePayments = receivablePayments.filter(p => isDateInRange(p.date, dateRange));
  const abonosCollectedTotal = filteredReceivablePayments.reduce((acc, p) => acc + p.amount, 0);

  // Recaudación Final de Jornada (Ganancias de Contado + Abonos / Cobros de Crédito)
  const totalRecaudadoJornada = cashProfit + abonosCollectedTotal;

  // Consolidated Product Sales for "Resumen por Productos"
  const productProfitMap = new Map<string, {
    productName: string;
    totalQty: number;
    totalRevenue: number;
    totalCost: number;
    profit: number;
  }>();

  filteredSales.forEach(s => {
    s.items.forEach(item => {
      const existing = productProfitMap.get(item.productId) || {
        productName: item.productName,
        totalQty: 0,
        totalRevenue: 0,
        totalCost: 0,
        profit: 0
      };

      const itemCostTotal = (item.costPrice || 0) * item.quantity;
      const itemRevenueTotal = item.subtotal;

      existing.totalQty += item.quantity;
      existing.totalRevenue += itemRevenueTotal;
      existing.totalCost += itemCostTotal;
      existing.profit += (itemRevenueTotal - itemCostTotal);

      productProfitMap.set(item.productId, existing);
    });
  });

  const productProfitList = Array.from(productProfitMap.values()).sort((a, b) => b.profit - a.profit);

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-100 tracking-tight flex items-center gap-2">
            <Coins className="w-6 h-6 text-emerald-600" />
            Reporte de Ganancias & Rentabilidad
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Análisis detallado de márgenes de utilidad, comparación de costos y ganancias de Contado y Crédito.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-emerald-950/80 border border-emerald-800 rounded-lg px-3 py-1.5 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Margen Global: {globalMarginPercent.toFixed(1)}%</span>
          </div>

          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <Share2 className="w-4 h-4" />
            <span>Exportar / Compartir Reporte</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg border border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
            title="Imprimir vista de reporte"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span className="hidden md:inline">Imprimir</span>
          </button>
        </div>
      </div>

      {/* Primary Profit Metrics & Cost vs Profit Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Utilidad / Ganancia Total */}
        <div className="bg-emerald-900 text-white rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-emerald-400" />
                Ganancia Bruta Total
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-800 text-emerald-200 border border-emerald-700">
                Utilidad Neta Venta
              </span>
            </div>
            <div className="text-3xl font-black mt-2 font-mono text-emerald-100">
              {formatCurrency(totalGrossProfit)}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-emerald-800 space-y-2 text-xs">
            <div className="flex items-center justify-between text-emerald-200">
              <span>Venta Total:</span>
              <strong className="text-white font-mono">{formatCurrency(totalRevenue)}</strong>
            </div>
            <div className="flex items-center justify-between text-emerald-200">
              <span>Costo de Mercancía:</span>
              <strong className="text-emerald-300 font-mono">{formatCurrency(totalCost)}</strong>
            </div>

            {/* Visual Bar Cost vs Profit */}
            <div className="pt-1">
              <div className="h-2 w-full bg-emerald-950 rounded-full overflow-hidden flex">
                <div
                  className="bg-amber-400 h-full"
                  style={{ width: `${totalRevenue > 0 ? (totalCost / totalRevenue) * 100 : 0}%` }}
                  title={`Costo: ${totalRevenue > 0 ? ((totalCost / totalRevenue) * 100).toFixed(1) : 0}%`}
                />
                <div
                  className="bg-emerald-400 h-full"
                  style={{ width: `${totalRevenue > 0 ? (totalGrossProfit / totalRevenue) * 100 : 0}%` }}
                  title={`Ganancia: ${globalMarginPercent.toFixed(1)}%`}
                />
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-emerald-300 mt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                  Costo ({totalRevenue > 0 ? ((totalCost / totalRevenue) * 100).toFixed(0) : 0}%)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  Ganancia ({globalMarginPercent.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Comparación Contado (Costo vs Ganancia) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Ganancia al Contado
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                Margen: {cashMarginPercent.toFixed(1)}%
              </span>
            </div>

            <div className="text-2xl font-black text-slate-100 mt-2 font-mono">
              {formatCurrency(cashProfit)}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-medium">Venta Contado Total:</span>
              <span className="font-bold text-slate-200 font-mono">{formatCurrency(cashRevenue)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-medium">Costo de Inversión Contado:</span>
              <span className="font-bold text-amber-400 font-mono">{formatCurrency(cashCost)}</span>
            </div>

            {/* Split Bar */}
            <div className="pt-1">
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${cashRevenue > 0 ? (cashCost / cashRevenue) * 100 : 0}%` }}
                />
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${cashRevenue > 0 ? (cashProfit / cashRevenue) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-1">
                <span>Costo: {formatCurrency(cashCost)}</span>
                <span className="text-emerald-400 font-bold">Ganancia: +{formatCurrency(cashProfit)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Comparación Crédito (Costo vs Ganancia) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-indigo-400" />
                Ganancia a Crédito
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                Margen: {creditMarginPercent.toFixed(1)}%
              </span>
            </div>

            <div className="text-2xl font-black text-slate-100 mt-2 font-mono">
              {formatCurrency(creditProfit)}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-medium">Venta Crédito Emitida:</span>
              <span className="font-bold text-slate-200 font-mono">{formatCurrency(creditRevenue)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-medium">Costo de Inversión Crédito:</span>
              <span className="font-bold text-amber-400 font-mono">{formatCurrency(creditCost)}</span>
            </div>

            {/* Split Bar */}
            <div className="pt-1">
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${creditRevenue > 0 ? (creditCost / creditRevenue) * 100 : 0}%` }}
                />
                <div
                  className="bg-indigo-500 h-full"
                  style={{ width: `${creditRevenue > 0 ? (creditProfit / creditRevenue) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-1">
                <span>Costo: {formatCurrency(creditCost)}</span>
                <span className="text-indigo-400 font-bold">Ganancia: +{formatCurrency(creditProfit)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Recaudado Final de Jornada (Ganancia Contado + Abonos Crédito Cobrados) */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm border border-slate-800 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-emerald-400" />
                Recaudado en Jornada
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-950 text-emerald-300 border border-emerald-800">
                Ganancia + Cobros
              </span>
            </div>

            <div className="text-2xl font-black text-emerald-300 mt-2 font-mono">
              {formatCurrency(totalRecaudadoJornada)}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Ganancia Contado:
              </span>
              <strong className="text-white font-mono">+{formatCurrency(cashProfit)}</strong>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1">
                <HandCoins className="w-3.5 h-3.5 text-indigo-400" />
                Abonos Crédito Cobrados:
              </span>
              <strong className="text-emerald-400 font-mono">+{formatCurrency(abonosCollectedTotal)}</strong>
            </div>
            <p className="text-[10px] text-slate-400 font-medium pt-1.5 border-t border-slate-800/80 leading-relaxed">
              Suma de la utilidad neta obtenida al contado y los cobros de cuotas/primo recibidos de ventas a crédito.
            </p>
          </div>
        </div>
      </div>

      {/* Date Range Filter Bar */}
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-slate-950 text-emerald-400 rounded-lg border border-slate-800 shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Filtro de Fecha para Ganancias</h3>
              <p className="text-[11px] text-slate-400 font-medium">
                {dateRange.preset === 'todo'
                  ? 'Calculando margen sobre todo el historial'
                  : dateRange.startDate && dateRange.endDate
                  ? `Periodo: ${dateRange.startDate} al ${dateRange.endDate}`
                  : 'Filtrado por rango de fecha'}
              </p>
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {(
              [
                { id: 'hoy', label: 'Hoy' },
                { id: '7dias', label: '7 Días' },
                { id: 'este_mes', label: 'Este Mes' },
                { id: 'mes_anterior', label: 'Mes Anterior' },
                { id: 'este_año', label: 'Año' },
                { id: 'todo', label: 'Todo' },
                { id: 'personalizado', label: 'Personalizado' }
              ] as const
            ).map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePresetChange(item.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  dateRange.preset === item.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Date Pickers */}
        <div className="flex flex-wrap items-center gap-3 pt-0.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-400">Desde:</span>
            <input
              type="date"
              value={dateRange.startDate || ''}
              onChange={e => {
                setDateRange(prev => ({
                  ...prev,
                  preset: 'personalizado',
                  startDate: e.target.value
                }));
              }}
              className="bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-400">Hasta:</span>
            <input
              type="date"
              value={dateRange.endDate || ''}
              onChange={e => {
                setDateRange(prev => ({
                  ...prev,
                  preset: 'personalizado',
                  endDate: e.target.value
                }));
              }}
              className="bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          {(dateRange.startDate || dateRange.endDate || dateRange.preset !== 'todo') && (
            <button
              type="button"
              onClick={() => handlePresetChange('todo')}
              className="text-xs text-emerald-600 hover:text-emerald-800 font-semibold hover:underline ml-auto cursor-pointer"
            >
              Ver Todo el Histórico
            </button>
          )}
        </div>
      </div>

      {/* Search & Modality Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-1">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por comprobante, cliente o producto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-lg text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Modality Filter */}
          <div className="flex items-center gap-1.5 border-l border-slate-800 pl-3">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-400">Modalidad:</span>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as any)}
              className="bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:border-emerald-500"
            >
              <option value="todas">Todas (Contado & Crédito)</option>
              <option value="contado">Solo Contado</option>
              <option value="credito">Solo Crédito</option>
            </select>
          </div>
        </div>

        {/* Quick View Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('sales')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sales'
                ? 'bg-slate-900 text-emerald-400 shadow-xs'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Por Comprobantes ({filteredSales.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'products'
                ? 'bg-slate-900 text-emerald-400 shadow-xs'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>Por Productos ({productProfitList.length})</span>
          </button>
        </div>
      </div>

      {/* Main Table Content */}
      {activeTab === 'sales' ? (
        /* Profit per Sale Table */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="p-3.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-emerald-400" />
              Desglose de Ganancia por Venta / Comprobante
            </h3>
            <span className="text-xs font-bold text-slate-400">
              Utilidad Total en Lista: <span className="text-emerald-400 font-mono font-black">{formatCurrency(totalGrossProfit)}</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 text-[11px] uppercase tracking-wider font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Comprobante #</th>
                  <th className="p-3.5">Fecha</th>
                  <th className="p-3.5">Cliente</th>
                  <th className="p-3.5">Tipo</th>
                  <th className="p-3.5 text-right">Precio Venta</th>
                  <th className="p-3.5 text-right">Costo Inversión</th>
                  <th className="p-3.5 text-right font-black text-emerald-400">Ganancia Bruta (₡)</th>
                  <th className="p-3.5 text-right">Margen (%)</th>
                  <th className="p-3.5 text-center">Ver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSales.length > 0 ? (
                  filteredSales.map(s => {
                    const saleMarginPct = s.total > 0 ? (s.profitTotal / s.total) * 100 : 0;

                    return (
                      <tr key={s.id} className="hover:bg-slate-950/60 transition-colors">
                        <td className="p-3.5 font-mono text-emerald-400 font-bold">{s.saleNumber}</td>
                        <td className="p-3.5 text-slate-400">{s.date}</td>
                        <td className="p-3.5 font-semibold text-slate-200">{s.customerName || 'Cliente General'}</td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.type === 'credito'
                              ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-800/80'
                              : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80'
                          }`}>
                            {s.type === 'credito' ? 'CRÉDITO' : 'CONTADO'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right font-bold text-slate-100 font-mono">
                          {formatCurrency(s.total)}
                        </td>
                        <td className="p-3.5 text-right font-semibold text-amber-400 font-mono">
                          {formatCurrency(s.costTotal)}
                        </td>
                        <td className="p-3.5 text-right font-black text-emerald-400 font-mono text-sm bg-emerald-950/40 border-x border-emerald-900/50">
                          +{formatCurrency(s.profitTotal)}
                        </td>
                        <td className="p-3.5 text-right">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                            saleMarginPct >= 35
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : saleMarginPct >= 20
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-amber-950 text-amber-300 border border-amber-800'
                          }`}>
                            {saleMarginPct.toFixed(1)}%
                          </span>
                        </td>
                        <td className="p-3.5 text-center">
                          <button
                            onClick={() => setViewingSale(s)}
                            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                            title="Ver detalle de items"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400 italic">
                      No hay ventas para calcular ganancias en el periodo seleccionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Profit per Product Consolidated Table */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="p-3.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Boxes className="w-4 h-4 text-emerald-400" />
              Ranking de Productos por Ganancia Generada
            </h3>
            <span className="text-xs text-slate-400 font-medium">
              Ordenados por mayor aporte a la utilidad bruta
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 text-[11px] uppercase tracking-wider font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Producto</th>
                  <th className="p-3.5 text-center">Unidades Vendidas</th>
                  <th className="p-3.5 text-right">Total Inversión (Costo)</th>
                  <th className="p-3.5 text-right">Total Venta Público</th>
                  <th className="p-3.5 text-right font-black text-emerald-400">Ganancia Generada (₡)</th>
                  <th className="p-3.5 text-right">Margen Promedio (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {productProfitList.length > 0 ? (
                  productProfitList.map((item, idx) => {
                    const itemMarginPct = item.totalRevenue > 0 ? (item.profit / item.totalRevenue) * 100 : 0;

                    return (
                      <tr key={idx} className="hover:bg-slate-950/60 transition-colors">
                        <td className="p-3.5 font-bold text-slate-100 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-800 flex items-center justify-center text-[10px] font-black text-slate-400">
                            #{idx + 1}
                          </span>
                          <span>{item.productName}</span>
                        </td>
                        <td className="p-3.5 text-center font-mono font-bold text-slate-300">
                          {item.totalQty} u.
                        </td>
                        <td className="p-3.5 text-right font-semibold text-amber-400 font-mono">
                          {formatCurrency(item.totalCost)}
                        </td>
                        <td className="p-3.5 text-right font-bold text-slate-100 font-mono">
                          {formatCurrency(item.totalRevenue)}
                        </td>
                        <td className="p-3.5 text-right font-black text-emerald-400 font-mono text-sm bg-emerald-950/40 border-x border-emerald-900/50">
                          +{formatCurrency(item.profit)}
                        </td>
                        <td className="p-3.5 text-right">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                            itemMarginPct >= 35
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : itemMarginPct >= 20
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-amber-950 text-amber-300 border border-amber-800'
                          }`}>
                            {itemMarginPct.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      No hay productos vendidos en el rango de fechas seleccionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sale Detail Modal */}
      {viewingSale && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100">
                  Análisis de Ganancia: {viewingSale.saleNumber}
                </h3>
                <p className="text-xs text-slate-400">{viewingSale.date} - {viewingSale.customerName || 'Cliente General'}</p>
              </div>
              <button
                onClick={() => setViewingSale(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Venta Público</div>
                <div className="text-base font-bold text-slate-100 mt-0.5 font-mono">{formatCurrency(viewingSale.total)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-amber-400">Costo Total</div>
                <div className="text-base font-bold text-amber-400 mt-0.5 font-mono">{formatCurrency(viewingSale.costTotal)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-emerald-400">Ganancia Bruta</div>
                <div className="text-base font-black text-emerald-400 mt-0.5 font-mono">+{formatCurrency(viewingSale.profitTotal)}</div>
              </div>
            </div>

            {/* Items Breakdown Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Desglose por Artículo</h4>
              <div className="border border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 font-bold border-b border-slate-800">
                    <tr>
                      <th className="p-2">Producto</th>
                      <th className="p-2 text-center">Cant</th>
                      <th className="p-2 text-right">Costo U.</th>
                      <th className="p-2 text-right">Precio U.</th>
                      <th className="p-2 text-right font-bold text-emerald-400">Ganancia</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {viewingSale.items.map((item, idx) => {
                      const itemCost = item.costPrice || 0;
                      const itemProfit = (item.unitPrice - itemCost) * item.quantity;

                      return (
                        <tr key={idx}>
                          <td className="p-2 font-semibold text-slate-200">{item.productName}</td>
                          <td className="p-2 text-center font-mono">{item.quantity}</td>
                          <td className="p-2 text-right text-amber-400 font-mono">{formatCurrency(itemCost)}</td>
                          <td className="p-2 text-right text-slate-200 font-mono">{formatCurrency(item.unitPrice)}</td>
                          <td className="p-2 text-right font-bold text-emerald-400 font-mono">+{formatCurrency(itemProfit)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const saleToView = viewingSale;
                  setViewingSale(null);
                  setViewingReceiptForSale(saleToView);
                }}
                className="px-3.5 py-2 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Ver / Imprimir Comprobante de Venta</span>
              </button>

              <button
                type="button"
                onClick={() => setViewingSale(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export / Share Profit Report Modal */}
      {isExportModalOpen && (
        <ProfitReportExportModal
          onClose={() => setIsExportModalOpen(false)}
          dateRangeText={
            dateRange.preset === 'hoy'
              ? 'Hoy'
              : dateRange.preset === 'ayer'
              ? 'Ayer'
              : dateRange.preset === 'este_mes'
              ? 'Este Mes'
              : dateRange.preset === 'mes_anterior'
              ? 'Mes Anterior'
              : `${dateRange.startDate || 'Inicio'} a ${dateRange.endDate || 'Hoy'}`
          }
          totalRevenue={totalRevenue}
          totalCost={totalCost}
          totalGrossProfit={totalGrossProfit}
          globalMarginPercent={globalMarginPercent}
          cashRevenue={cashRevenue}
          cashProfit={cashProfit}
          creditRevenue={creditRevenue}
          creditProfit={creditProfit}
          abonosCollectedTotal={abonosCollectedTotal}
          totalRecaudadoJornada={totalRecaudadoJornada}
          topProducts={productProfitList}
        />
      )}

      {/* Sale Receipt Modal for individual sales */}
      {viewingReceiptForSale && (
        <ReceiptModal
          sale={viewingReceiptForSale}
          onClose={() => setViewingReceiptForSale(null)}
        />
      )}
    </div>
  );
};
