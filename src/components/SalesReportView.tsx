import React, { useState } from 'react';
import {
  Receipt,
  Search,
  Filter,
  CreditCard,
  DollarSign,
  Calendar,
  Eye,
  Printer,
  FileSpreadsheet,
  FileText,
  Wallet,
  HandCoins,
  TrendingUp,
  CheckCircle2,
  ArrowUpRight,
  HelpCircle,
  PiggyBank,
  Share2
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DateRangeFilter, Sale } from '../types';
import { formatCurrency, isDateInRange, getPresetDateRange } from '../lib/utils';
import { ReceiptModal } from './ReceiptModal';
import { SalesReportExportModal } from './SalesReportExportModal';

export const SalesReportView: React.FC = () => {
  const { sales, receivablePayments, customers, dateRange, setDateRange } = useStore();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'todas' | 'contado' | 'credito'>('todas');
  const [statusFilter, setStatusFilter] = useState<'todas' | 'completada' | 'pendiente' | 'parcial'>('todas');
  const [activeViewTab, setActiveViewTab] = useState<'sales' | 'payments'>('sales');

  const [viewingSale, setViewingSale] = useState<Sale | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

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

  // Filter Sales
  const filteredSales = sales.filter(s => {
    const matchesDate = isDateInRange(s.date, dateRange);
    const matchesSearch =
      s.saleNumber.toLowerCase().includes(search.toLowerCase()) ||
      (s.customerName && s.customerName.toLowerCase().includes(search.toLowerCase())) ||
      s.items.some(i => i.productName.toLowerCase().includes(search.toLowerCase()));

    const matchesType = typeFilter === 'todas' || s.type === typeFilter;
    const matchesStatus = statusFilter === 'todas' || s.status === statusFilter;

    return matchesDate && matchesSearch && matchesType && matchesStatus;
  });

  // Filter Receivable Payments (Abonos cobrados) in date range
  const filteredReceivablePayments = receivablePayments.filter(p => {
    const matchesDate = isDateInRange(p.date, dateRange);
    const sale = sales.find(s => s.id === p.saleId);
    const customer = customers.find(c => c.id === p.customerId);
    const matchesSearch =
      !search ||
      (p.notes && p.notes.toLowerCase().includes(search.toLowerCase())) ||
      (p.paymentMethod && p.paymentMethod.toLowerCase().includes(search.toLowerCase())) ||
      (sale && sale.saleNumber.toLowerCase().includes(search.toLowerCase())) ||
      (customer && customer.name.toLowerCase().includes(search.toLowerCase()));

    return matchesDate && matchesSearch;
  });

  // Calculate Metrics
  const totalSales = filteredSales.reduce((acc, s) => acc + s.total, 0);
  const totalCost = filteredSales.reduce((acc, s) => acc + s.costTotal, 0);
  const totalGrossProfit = totalSales - totalCost;

  const cashSalesTotal = filteredSales.filter(s => s.type === 'contado').reduce((acc, s) => acc + s.total, 0);
  const creditSalesTotal = filteredSales.filter(s => s.type === 'credito').reduce((acc, s) => acc + s.total, 0);

  // Abonos cobrados total
  const abonosCollectedTotal = filteredReceivablePayments.reduce((acc, p) => acc + p.amount, 0);

  // Total efectivamente cobrado (Contado + Abonos cobrados)
  const totalCobrado = cashSalesTotal + abonosCollectedTotal;

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar with Title & Export Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-black text-slate-100 tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-emerald-400" />
            <span>Reporte de Ventas & Recaudación</span>
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Resumen de ingresos por contado, créditos y abonos recuperados
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

      {/* Primary Collections & Revenue Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Cobrado */}
        <div className="bg-emerald-950/60 border-2 border-emerald-800/80 rounded-2xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span>Total Efectivamente Cobrado</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-900 text-emerald-200 border border-emerald-700">
              Ingreso Real
            </span>
          </div>
          <div className="text-3xl font-black text-emerald-300 mt-2 font-mono">{formatCurrency(totalCobrado)}</div>
          <div className="text-xs text-emerald-300 font-medium mt-2 flex flex-wrap items-center gap-1.5 pt-2 border-t border-emerald-800/80">
            <span className="bg-slate-900/80 px-2 py-0.5 rounded border border-emerald-800 text-[11px] font-semibold text-emerald-300">
              Contado: <strong>{formatCurrency(cashSalesTotal)}</strong>
            </span>
            <span className="text-emerald-400 font-bold">+</span>
            <span className="bg-slate-900/80 px-2 py-0.5 rounded border border-emerald-800 text-[11px] font-semibold text-emerald-300">
              Abonos: <strong>{formatCurrency(abonosCollectedTotal)}</strong>
            </span>
          </div>
        </div>

        {/* Ventas de Contado */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4" />
                <span>Ventas al Contado</span>
              </div>
              <span className="p-1.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-lg">
                <DollarSign className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-black text-slate-100 mt-2 font-mono">{formatCurrency(cashSalesTotal)}</div>
          </div>
          <div className="text-xs text-slate-400 font-medium mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between">
            <span>Cobro directo de caja</span>
            <span className="font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded text-[11px]">
              {filteredSales.filter(s => s.type === 'contado').length} ventas
            </span>
          </div>
        </div>

        {/* Abonos Cobrados */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <HandCoins className="w-4 h-4" />
                <span>Abonos Cobrados (Créditos)</span>
              </div>
              <span className="p-1.5 bg-indigo-950 text-indigo-400 border border-indigo-800 rounded-lg">
                <HandCoins className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-black text-slate-100 mt-2 font-mono">{formatCurrency(abonosCollectedTotal)}</div>
          </div>
          <div className="text-xs text-slate-400 font-medium mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between">
            <span>Primas y cuotas recuperadas</span>
            <span className="font-bold text-indigo-300 bg-indigo-950 border border-indigo-800 px-2 py-0.5 rounded text-[11px]">
              {filteredReceivablePayments.length} abonos
            </span>
          </div>
        </div>
      </div>

      {/* Secondary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Facturado (Ventas)</div>
          <div className="text-xl font-bold text-slate-100 mt-1 font-mono">{formatCurrency(totalSales)}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{filteredSales.length} comprobantes ({formatCurrency(creditSalesTotal)} a crédito)</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Ventas a Crédito Emitidas</div>
          <div className="text-xl font-bold text-indigo-400 mt-1 font-mono">{formatCurrency(creditSalesTotal)}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Financiamiento otorgado a clientes</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400">Ganancia Bruta Filtrada</div>
          <div className="text-xl font-bold text-teal-400 mt-1 font-mono">{formatCurrency(totalGrossProfit)}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Margen sobre facturación: <span className="font-bold text-emerald-400">{totalSales > 0 ? ((totalGrossProfit / totalSales) * 100).toFixed(1) : '0'}%</span>
          </div>
        </div>
      </div>

      {/* Date Range Filter Bar */}
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-200 shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Filtro de Fecha de Ventas</h3>
              <p className="text-[11px] text-slate-400 font-medium">
                {dateRange.preset === 'todo'
                  ? 'Mostrando todo el historial de ventas'
                  : dateRange.startDate && dateRange.endDate
                  ? `Rango activo: ${dateRange.startDate} al ${dateRange.endDate}`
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

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-1">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por comprobante, cliente o producto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value as any)}
            className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium"
          >
            <option value="todas">Todas las Modalidades</option>
            <option value="contado">Solo Ventas al Contado</option>
            <option value="credito">Solo Ventas a Crédito</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium"
          >
            <option value="todas">Todos los Estados</option>
            <option value="completada">Completada / Pagada</option>
            <option value="parcial">Abono Parcial</option>
            <option value="pendiente">Pendiente de Pago</option>
          </select>
        </div>
      </div>

      {/* View Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
        <div className="flex items-center gap-2 p-1 bg-slate-900 rounded-xl border border-slate-800 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveViewTab('sales')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeViewTab === 'sales'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Ventas Facturadas ({filteredSales.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveViewTab('payments')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeViewTab === 'payments'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <HandCoins className="w-4 h-4" />
            <span>Abonos Cobrados ({filteredReceivablePayments.length})</span>
          </button>
        </div>

        <div className="text-xs font-bold text-slate-400 bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-lg shrink-0">
          {activeViewTab === 'sales'
            ? `Facturado: ${formatCurrency(totalSales)}`
            : `Recaudado en Abonos: ${formatCurrency(abonosCollectedTotal)}`}
        </div>
      </div>

      {/* Content Table Area */}
      {activeViewTab === 'sales' ? (
        /* Sales History Table */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 text-[11px] uppercase tracking-wider font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Comprobante #</th>
                  <th className="p-3.5">Fecha & Hora</th>
                  <th className="p-3.5">Cliente</th>
                  <th className="p-3.5">Modalidad</th>
                  <th className="p-3.5 text-center">Items</th>
                  <th className="p-3.5 text-right">Total Venta</th>
                  <th className="p-3.5 text-right">Cobrado</th>
                  <th className="p-3.5 text-right">Saldo Pendiente</th>
                  <th className="p-3.5 text-right">Ganancia Bruta</th>
                  <th className="p-3.5 text-center">Ver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSales.length > 0 ? (
                  filteredSales.map(s => (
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
                          {s.type === 'credito' ? 'CRÉDITO' : `CONTADO (${s.paymentMethod})`}
                        </span>
                      </td>
                      <td className="p-3.5 text-center text-slate-400 font-mono font-semibold">
                        {s.items.reduce((acc, i) => acc + i.quantity, 0)}
                      </td>
                      <td className="p-3.5 text-right font-bold text-slate-100">
                        {formatCurrency(s.total)}
                      </td>
                      <td className="p-3.5 text-right text-emerald-400 font-bold">
                        {formatCurrency(s.paidAmount)}
                      </td>
                      <td className="p-3.5 text-right font-bold text-rose-400">
                        {s.balanceDue > 0 ? formatCurrency(s.balanceDue) : formatCurrency(0)}
                      </td>
                      <td className="p-3.5 text-right font-bold text-teal-400">
                        +{formatCurrency(s.profitTotal)}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setViewingSale(s)}
                            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                            title="Ver detalle"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-slate-400 italic">
                      No hay ventas registradas en el rango de fechas seleccionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Abonos Cobrados Table */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HandCoins className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Registro Detallado de Abonos e Iniciales Recibidos
              </h4>
            </div>
            <span className="text-xs text-indigo-400 font-bold">
              Total Recaudado: {formatCurrency(abonosCollectedTotal)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 text-[11px] uppercase tracking-wider font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Fecha & Hora</th>
                  <th className="p-3.5">Comprobante / Venta</th>
                  <th className="p-3.5">Cliente</th>
                  <th className="p-3.5">Método de Pago</th>
                  <th className="p-3.5">Notas / Concepto</th>
                  <th className="p-3.5 text-right">Monto Abonado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredReceivablePayments.length > 0 ? (
                  filteredReceivablePayments.map(p => {
                    const sale = sales.find(s => s.id === p.saleId);
                    const customer = customers.find(c => c.id === p.customerId);
                    const custName = customer?.name || sale?.customerName || 'Cliente General';

                    return (
                      <tr key={p.id} className="hover:bg-slate-950/60 transition-colors">
                        <td className="p-3.5 text-slate-400 font-mono">{p.date}</td>
                        <td className="p-3.5 font-mono text-indigo-400 font-bold">
                          {sale ? sale.saleNumber : 'Venta ' + p.saleId}
                        </td>
                        <td className="p-3.5 font-semibold text-slate-200">{custName}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-800">
                            {p.paymentMethod}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-400 italic">
                          {p.notes || 'Abono a cuenta por cobrar'}
                        </td>
                        <td className="p-3.5 text-right font-black text-emerald-400 font-mono text-sm">
                          +{formatCurrency(p.amount)}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      No se encontraron abonos registrados en el rango de fechas seleccionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Viewing Sale Detail Modal */}
      {/* Receipt Modal */}
      {viewingSale && (
        <ReceiptModal
          sale={viewingSale}
          onClose={() => setViewingSale(null)}
        />
      )}

      {/* Export / Share Sales Report Modal */}
      {isExportModalOpen && (
        <SalesReportExportModal
          onClose={() => setIsExportModalOpen(false)}
          dateRangeText={
            dateRange.preset === 'hoy'
              ? 'Hoy'
              : dateRange.preset === '7dias'
              ? 'Últimos 7 Días'
              : dateRange.preset === 'este_mes'
              ? 'Este Mes'
              : dateRange.preset === 'mes_anterior'
              ? 'Mes Anterior'
              : dateRange.preset === 'este_año'
              ? 'Este Año'
              : dateRange.preset === 'todo'
              ? 'Todo el Historial'
              : `${dateRange.startDate || 'Inicio'} a ${dateRange.endDate || 'Hoy'}`
          }
          totalCobrado={totalCobrado}
          cashSalesTotal={cashSalesTotal}
          cashSalesCount={filteredSales.filter(s => s.type === 'contado').length}
          abonosCollectedTotal={abonosCollectedTotal}
          abonosCollectedCount={filteredReceivablePayments.length}
          totalSales={totalSales}
          salesCount={filteredSales.length}
          creditSalesTotal={creditSalesTotal}
          creditSalesCount={filteredSales.filter(s => s.type === 'credito').length}
          totalCost={totalCost}
          totalGrossProfit={totalGrossProfit}
        />
      )}
    </div>
  );
};
