import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  DollarSign,
  User,
  PlusCircle,
  CheckCircle,
  Calendar,
  AlertTriangle,
  History,
  FileText,
  Printer,
  Receipt,
  ArrowUpRight,
  Filter,
  Phone,
  Mail,
  ChevronRight,
  Share2
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Sale, ReceivablePayment } from '../types';
import { formatCurrency } from '../lib/utils';
import { AbonoReceiptModal } from './AbonoReceiptModal';
import { ReceivablesExportModal } from './ReceivablesExportModal';

export const ReceivablesView: React.FC = () => {
  const { sales, customers, receivablePayments, addReceivablePayment } = useStore();

  const [subTab, setSubTab] = useState<'invoices' | 'abonos_history'>('invoices');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCustomerFilter, setSelectedCustomerFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'sin_abonar' | 'con_abonos' | 'pagado' | 'vencido'>('todos');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('todos');

  // Helper for overdue check
  const isOverdue = (sale: Sale) => {
    if (sale.balanceDue <= 0) return false;
    if (!sale.dueDate) return false;
    const todayStr = new Date().toISOString().substring(0, 10);
    const dueStr = sale.dueDate.substring(0, 10);
    return dueStr < todayStr;
  };

  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta'>('SINPE Móvil');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Invoice History Modal State
  const [historyModalSale, setHistoryModalSale] = useState<Sale | null>(null);

  // Abono Receipt Modal State
  const [completedPayment, setCompletedPayment] = useState<ReceivablePayment | null>(null);
  const [viewingPayment, setViewingPayment] = useState<ReceivablePayment | null>(null);

  // Customer Statement Modal State
  const [selectedCustomerForStatement, setSelectedCustomerForStatement] = useState<string | null>(null);

  // Export Modal State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Pending / Partial Credit Sales
  const creditSales = sales.filter(s => s.type === 'credito');

  // Status Counts
  const countSinAbonar = creditSales.filter(s => s.balanceDue > 0 && (s.paidAmount || 0) <= 0).length;
  const countConAbonos = creditSales.filter(s => s.balanceDue > 0 && (s.paidAmount || 0) > 0).length;
  const countPagado = creditSales.filter(s => s.balanceDue <= 0).length;
  const countVencido = creditSales.filter(s => isOverdue(s)).length;

  const filteredCreditSales = creditSales.filter(s => {
    const term = (appliedSearch !== '' ? appliedSearch : search).trim().toLowerCase();
    const matchesSearch =
      !term ||
      s.saleNumber.toLowerCase().includes(term) ||
      (s.customerName && s.customerName.toLowerCase().includes(term));

    const matchesCust = selectedCustomerFilter === 'todos' || s.customerId === selectedCustomerFilter;

    let matchesStatus = true;
    if (statusFilter === 'sin_abonar') {
      matchesStatus = s.balanceDue > 0 && (s.paidAmount || 0) <= 0;
    } else if (statusFilter === 'con_abonos') {
      matchesStatus = s.balanceDue > 0 && (s.paidAmount || 0) > 0;
    } else if (statusFilter === 'pagado') {
      matchesStatus = s.balanceDue <= 0;
    } else if (statusFilter === 'vencido') {
      matchesStatus = isOverdue(s);
    }

    return matchesSearch && matchesCust && matchesStatus;
  });

  const totalPendingDebt = creditSales.reduce((acc, s) => acc + s.balanceDue, 0);
  const totalCollectedFromCredit = creditSales.reduce((acc, s) => acc + s.paidAmount, 0);

  // All credit payments history filtered
  const filteredReceivablePayments = receivablePayments.filter(p => {
    const relatedSale = sales.find(s => s.id === p.saleId);
    const relatedCustomer = customers.find(c => c.id === p.customerId);
    const customerName = relatedCustomer?.name || relatedSale?.customerName || '';
    const saleNum = relatedSale?.saleNumber || '';

    const matchesSearch =
      saleNum.toLowerCase().includes(search.toLowerCase()) ||
      customerName.toLowerCase().includes(search.toLowerCase()) ||
      (p.notes && p.notes.toLowerCase().includes(search.toLowerCase()));

    const matchesCust = selectedCustomerFilter === 'todos' || p.customerId === selectedCustomerFilter;
    const matchesMethod = paymentMethodFilter === 'todos' || p.paymentMethod === paymentMethodFilter;

    return matchesSearch && matchesCust && matchesMethod;
  });

  const totalAbonosAmount = filteredReceivablePayments.reduce((acc, p) => acc + p.amount, 0);

  const handleOpenPaymentModal = (sale: Sale) => {
    setSelectedSale(sale);
    setPaymentAmount(sale.balanceDue);
    setPaymentNotes(`Abono a comprobante ${sale.saleNumber}`);
    setPaymentError(null);
    setIsPaymentModalOpen(true);
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSale || paymentAmount <= 0) return;

    if (paymentAmount > selectedSale.balanceDue) {
      setPaymentError(`El monto a abonar (${formatCurrency(paymentAmount)}) excede el saldo pendiente (${formatCurrency(selectedSale.balanceDue)}).`);
      return;
    }

    const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const newP = await addReceivablePayment({
      saleId: selectedSale.id,
      customerId: selectedSale.customerId || '',
      date: dateStr,
      amount: paymentAmount,
      paymentMethod,
      notes: paymentNotes
    });

    setIsPaymentModalOpen(false);

    // If history modal for this sale is open, update its reference
    if (historyModalSale && historyModalSale.id === selectedSale.id) {
      const updatedSale = sales.find(s => s.id === selectedSale.id);
      if (updatedSale) {
        setHistoryModalSale({
          ...updatedSale,
          paidAmount: updatedSale.paidAmount + paymentAmount,
          balanceDue: Math.max(0, updatedSale.balanceDue - paymentAmount)
        });
      }
    }

    setSelectedSale(null);
    setCompletedPayment(newP);
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar with Title & Export Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-black text-slate-100 tracking-tight flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-rose-400" />
            <span>Gestión de Cuentas por Cobrar & Créditos</span>
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Control de cartera, abonos de clientes y saldos pendientes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <Share2 className="w-4 h-4" />
            <span>Exportar / Compartir Cuentas por Cobrar</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg border border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
            title="Imprimir pantalla"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span className="hidden md:inline">Imprimir</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-400">Total Cuentas por Cobrar</div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{formatCurrency(totalPendingDebt)}</div>
          <div className="text-xs text-slate-400 mt-1">Saldo pendiente acumulado de clientes</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">Total Cobrado de Créditos</div>
          <div className="text-2xl font-bold text-emerald-400 mt-2">{formatCurrency(totalCollectedFromCredit)}</div>
          <div className="text-xs text-slate-400 mt-1">Abonos e iniciales recibidos a la fecha</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-400">Facturas a Crédito Activas</div>
          <div className="text-2xl font-bold text-indigo-400 mt-2">
            {creditSales.filter(s => s.balanceDue > 0).length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Ventas pendientes de cancelación</div>
        </div>
      </div>

      {/* View Sub-Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
        <div className="flex items-center gap-2 p-1 bg-slate-900 rounded-xl border border-slate-800 shadow-xs">
          <button
            onClick={() => setSubTab('invoices')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subTab === 'invoices'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-950/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Facturas a Crédito</span>
          </button>
          <button
            onClick={() => setSubTab('abonos_history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subTab === 'abonos_history'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-950/60'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Historial de Abonos ({receivablePayments.length})</span>
          </button>
        </div>

        {selectedCustomerFilter !== 'todos' && (
          <button
            onClick={() => setSelectedCustomerForStatement(selectedCustomerFilter)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg text-xs border border-slate-800 cursor-pointer transition-colors"
          >
            <Receipt className="w-4 h-4 text-emerald-600" />
            <span>Ver Estado de Cuenta del Cliente</span>
          </button>
        )}
      </div>

      {/* SUBTAB 1: Facturas a Crédito */}
      {subTab === 'invoices' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <form
            onSubmit={e => {
              e.preventDefault();
              setAppliedSearch(search);
            }}
            className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs space-y-3"
          >
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex-1 flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar por cliente o número de venta..."
                    value={search}
                    onChange={e => {
                      setSearch(e.target.value);
                      setAppliedSearch(e.target.value);
                    }}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Buscar</span>
                </button>
              </div>

              <select
                value={selectedCustomerFilter}
                onChange={e => setSelectedCustomerFilter(e.target.value)}
                className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium shrink-0 cursor-pointer"
              >
                <option value="todos">Todos los Clientes</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Status Criteria Filters */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-emerald-400" />
                  Estado:
                </span>

                <button
                  type="button"
                  onClick={() => setStatusFilter('todos')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === 'todos'
                      ? 'bg-slate-800 text-slate-100 border border-slate-700 shadow-xs'
                      : 'bg-slate-950/50 text-slate-400 hover:text-slate-200 border border-slate-800/60'
                  }`}
                >
                  Todos ({creditSales.length})
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('sin_abonar')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    statusFilter === 'sin_abonar'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800 shadow-xs'
                      : 'bg-slate-950/50 text-slate-400 hover:text-amber-400 border border-slate-800/60'
                  }`}
                >
                  <span>Sin Abonar</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-900 text-[10px]">{countSinAbonar}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('con_abonos')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    statusFilter === 'con_abonos'
                      ? 'bg-blue-950 text-blue-300 border border-blue-800 shadow-xs'
                      : 'bg-slate-950/50 text-slate-400 hover:text-blue-400 border border-slate-800/60'
                  }`}
                >
                  <span>Con Abonos</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-900 text-[10px]">{countConAbonos}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('pagado')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    statusFilter === 'pagado'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 shadow-xs'
                      : 'bg-slate-950/50 text-slate-400 hover:text-emerald-400 border border-slate-800/60'
                  }`}
                >
                  <span>Pagado</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-900 text-[10px]">{countPagado}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('vencido')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    statusFilter === 'vencido'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800 shadow-xs'
                      : 'bg-slate-950/50 text-slate-400 hover:text-rose-400 border border-slate-800/60'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  <span>Plazo Vencido</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-900 text-[10px] text-rose-300">{countVencido}</span>
                </button>
              </div>

              {(statusFilter !== 'todos' || selectedCustomerFilter !== 'todos' || search !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('todos');
                    setSelectedCustomerFilter('todos');
                    setSearch('');
                    setAppliedSearch('');
                  }}
                  className="text-[11px] text-slate-400 hover:text-slate-200 underline font-medium transition-colors cursor-pointer"
                >
                  Limpiar Filtros
                </button>
              )}
            </div>
          </form>

          {/* Credit Sales Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 text-slate-400 text-[11px] uppercase tracking-wider font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Venta #</th>
                    <th className="p-3.5">Fecha</th>
                    <th className="p-3.5">Cliente</th>
                    <th className="p-3.5">Plazo / Vence</th>
                    <th className="p-3.5 text-right">Total Venta</th>
                    <th className="p-3.5 text-right">Abonado</th>
                    <th className="p-3.5 text-right">Saldo Pendiente</th>
                    <th className="p-3.5 text-center">Estado</th>
                    <th className="p-3.5 text-center">Acciones & Historial</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredCreditSales.length > 0 ? (
                    filteredCreditSales.map(s => {
                      const isPaid = s.balanceDue <= 0;
                      const isPartial = s.paidAmount > 0 && s.balanceDue > 0;
                      const overdue = isOverdue(s);
                      const saleAbonosCount = receivablePayments.filter(p => p.saleId === s.id).length;
                      const totalEvents = saleAbonosCount + (s.downPayment && s.downPayment > 0 ? 1 : 0);

                      return (
                        <tr key={s.id} className="hover:bg-slate-950/60 transition-colors">
                          <td className="p-3.5 font-mono text-emerald-400 font-bold">{s.saleNumber}</td>
                          <td className="p-3.5 text-slate-400 font-mono">{s.date}</td>
                          <td className="p-3.5 font-semibold text-slate-200">
                            {s.customerName}
                            {s.customerId && (
                              <button
                                onClick={() => setSelectedCustomerForStatement(s.customerId || null)}
                                className="block text-[10px] text-emerald-400 hover:underline font-normal mt-0.5 cursor-pointer"
                              >
                                Ver estado de cuenta &rarr;
                              </button>
                            )}
                          </td>
                          <td className="p-3.5 text-slate-300">
                            <div className="font-semibold text-indigo-400">{s.creditTermDays ? `${s.creditTermDays} días` : '30 días'}</div>
                            <div className={`text-[10px] font-mono font-semibold ${overdue ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>
                              Vence: {s.dueDate || 'N/A'} {overdue && '(Vencido)'}
                            </div>
                          </td>
                          <td className="p-3.5 text-right font-bold text-slate-100">{formatCurrency(s.total)}</td>
                          <td className="p-3.5 text-right font-semibold text-emerald-400">
                            {formatCurrency(s.paidAmount)}
                            {s.downPayment && s.downPayment > 0 && (
                              <div className="text-[10px] text-emerald-400/90 font-normal">
                                Prima: {formatCurrency(s.downPayment)} ({s.downPaymentMethod || 'Efectivo'})
                              </div>
                            )}
                          </td>
                          <td className="p-3.5 text-right font-bold text-rose-400">
                            {formatCurrency(s.balanceDue)}
                          </td>
                          <td className="p-3.5 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1 ${
                              isPaid
                                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80'
                                : overdue
                                ? 'bg-rose-950/90 text-rose-300 border border-rose-700/90 shadow-xs'
                                : isPartial
                                ? 'bg-blue-950/80 text-blue-300 border border-blue-800/80'
                                : 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                            }`}>
                              {overdue && !isPaid && <AlertTriangle className="w-3 h-3 text-rose-300 shrink-0" />}
                              {isPaid ? 'PAGADO' : overdue ? 'PLAZO VENCIDO' : isPartial ? 'CON ABONOS' : 'SIN ABONAR'}
                            </span>
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {!isPaid && (
                                <button
                                  onClick={() => handleOpenPaymentModal(s)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                                  title="Registrar nuevo abono a esta factura"
                                >
                                  <PlusCircle className="w-3.5 h-3.5" />
                                  <span>Abonar</span>
                                </button>
                              )}
                              <button
                                onClick={() => setHistoryModalSale(s)}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-800 transition-colors cursor-pointer flex items-center gap-1"
                                title="Ver historial de abonos de esta factura"
                              >
                                <History className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Abonos ({totalEvents})</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-slate-400 italic">
                        No hay cuentas por cobrar registradas que coincidan con la búsqueda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: Historial General de Abonos */}
      {subTab === 'abonos_history' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-1">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar abono por cliente, comprobante o nota..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>

                <select
                  value={selectedCustomerFilter}
                  onChange={e => setSelectedCustomerFilter(e.target.value)}
                  className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="todos">Todos los Clientes</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <select
                  value={paymentMethodFilter}
                  onChange={e => setPaymentMethodFilter(e.target.value)}
                  className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="todos">Todas las Formas de Pago</option>
                  <option value="SINPE Móvil">📱 SINPE Móvil</option>
                  <option value="Efectivo">💵 Efectivo</option>
                  <option value="Transferencia">🏦 Transferencia</option>
                  <option value="Tarjeta">💳 Tarjeta</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div className="text-xs font-bold text-slate-400 bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-800">
                Abonos Encontrados: <span className="text-emerald-400 font-mono">{filteredReceivablePayments.length}</span>
              </div>
            </div>
          </div>

          {/* Abonos Summary Header */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Recaudado por Abonos Filtrados</div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{formatCurrency(totalAbonosAmount)}</div>
            </div>
            {selectedCustomerFilter !== 'todos' && (
              <button
                onClick={() => setSelectedCustomerForStatement(selectedCustomerFilter)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs cursor-pointer shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Receipt className="w-4 h-4" />
                <span>Generar Informe de Cliente</span>
              </button>
            )}
          </div>

          {/* Abonos Log Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 text-slate-400 text-[11px] uppercase tracking-wider font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Fecha y Hora</th>
                    <th className="p-3.5">Cliente</th>
                    <th className="p-3.5">Factura / Venta #</th>
                    <th className="p-3.5">Forma de Pago</th>
                    <th className="p-3.5 text-right">Monto del Abono</th>
                    <th className="p-3.5">Notas / Detalle</th>
                    <th className="p-3.5 text-center">Detalle Factura</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredReceivablePayments.length > 0 ? (
                    filteredReceivablePayments.map(p => {
                      const relatedSale = sales.find(s => s.id === p.saleId);
                      const relatedCust = customers.find(c => c.id === p.customerId);
                      const customerName = relatedCust?.name || relatedSale?.customerName || 'Cliente';

                      return (
                        <tr key={p.id} className="hover:bg-slate-950/60 transition-colors">
                          <td className="p-3.5 font-mono text-slate-400">{p.date}</td>
                          <td className="p-3.5 font-bold text-slate-100">
                            {customerName}
                          </td>
                          <td className="p-3.5 font-mono font-bold text-emerald-400">
                            {relatedSale?.saleNumber || 'VTA-N/A'}
                          </td>
                          <td className="p-3.5">
                            <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-800 font-semibold text-[11px]">
                              {p.paymentMethod === 'SINPE Móvil' ? '📱 SINPE Móvil' : p.paymentMethod === 'Efectivo' ? '💵 Efectivo' : p.paymentMethod === 'Transferencia' ? '🏦 Transferencia' : p.paymentMethod}
                            </span>
                          </td>
                          <td className="p-3.5 text-right font-bold text-emerald-400 text-sm">
                            {formatCurrency(p.amount)}
                          </td>
                          <td className="p-3.5 text-slate-400 max-w-xs truncate">
                            {p.notes || '-'}
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setViewingPayment(p)}
                                className="px-2.5 py-1 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 font-bold text-xs rounded-lg border border-emerald-800 transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <Printer className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Recibo</span>
                              </button>
                              {relatedSale && (
                                <button
                                  type="button"
                                  onClick={() => setHistoryModalSale(relatedSale)}
                                  className="text-slate-400 hover:text-slate-200 font-medium text-xs hover:underline"
                                >
                                  Factura &rarr;
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                        No hay registro de abonos que coincida con los filtros aplicados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal 1: Register Payment Modal */}
      {isPaymentModalOpen && selectedSale && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">Registrar Abono a Crédito</h3>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-slate-400 hover:text-slate-300 font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs space-y-1 font-mono">
              <div className="text-slate-400">Comprobante: <span className="font-bold text-slate-200">{selectedSale.saleNumber}</span></div>
              <div className="text-slate-400">Cliente: <span className="font-bold text-slate-200">{selectedSale.customerName}</span></div>
              <div className="text-slate-400">Plazo / Vencimiento: <span className="font-bold text-indigo-400">{selectedSale.creditTermDays || 30} días ({selectedSale.dueDate || 'N/A'})</span></div>
              <div className="text-slate-400">Saldo Pendiente: <span className="font-bold text-rose-400">{formatCurrency(selectedSale.balanceDue)}</span></div>
            </div>

            <form onSubmit={handleProcessPayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Monto a Abonar (₡) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={selectedSale.balanceDue}
                  required
                  value={paymentAmount || ''}
                  onChange={e => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-emerald-400 font-bold text-base focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Forma de Pago</label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value as any)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="SINPE Móvil">📱 SINPE Móvil</option>
                  <option value="Efectivo">💵 Efectivo</option>
                  <option value="Transferencia">🏦 Transferencia Bancaria</option>
                  <option value="Tarjeta">💳 Tarjeta de Débito/Crédito</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              {paymentError && (
                <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-lg text-xs text-rose-300 font-medium">
                  {paymentError}
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notas / Detalle</label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={e => setPaymentNotes(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer shadow-xs"
                >
                  Confirmar Abono
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Per-Invoice Payment History Modal */}
      {historyModalSale && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <History className="w-5 h-5 text-emerald-400" />
                  <span>Historial de Abonos - {historyModalSale.saleNumber}</span>
                </h3>
                <p className="text-xs text-slate-400 font-medium">Cliente: {historyModalSale.customerName}</p>
              </div>
              <button
                onClick={() => setHistoryModalSale(null)}
                className="text-slate-400 hover:text-slate-300 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Invoice Summary Box */}
            <div className="grid grid-cols-3 gap-3 p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs">
              <div>
                <div className="text-slate-400 font-medium">Monto Total Venta</div>
                <div className="font-bold text-slate-100 text-sm mt-0.5">{formatCurrency(historyModalSale.total)}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Total Abonado</div>
                <div className="font-bold text-emerald-400 text-sm mt-0.5">{formatCurrency(historyModalSale.paidAmount)}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Saldo Pendiente</div>
                <div className="font-bold text-rose-400 text-sm mt-0.5">{formatCurrency(historyModalSale.balanceDue)}</div>
              </div>
            </div>

            {/* List of Payments */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Desglose de Movimientos</div>
              
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1 text-xs">
                {/* Initial Down Payment row if present */}
                {historyModalSale.downPayment && historyModalSale.downPayment > 0 && (
                  <div className="p-3 bg-emerald-950/60 rounded-lg border border-emerald-800/80 space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-emerald-300 flex items-center gap-1">
                        <span>🌟 Prima / Abono Inicial</span>
                      </span>
                      <span className="text-emerald-300 font-mono text-sm">{formatCurrency(historyModalSale.downPayment)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>{historyModalSale.date}</span>
                      <span className="font-semibold text-slate-300">{historyModalSale.downPaymentMethod || 'Efectivo'}</span>
                    </div>
                  </div>
                )}

                {/* Individual Receivable Payments */}
                {receivablePayments.filter(p => p.saleId === historyModalSale.id).length > 0 ? (
                  receivablePayments
                    .filter(p => p.saleId === historyModalSale.id)
                    .map((p, idx) => (
                      <div key={p.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex justify-between items-center font-bold">
                          <span className="text-slate-200 font-medium">Abono #{idx + 1}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-400 font-mono text-sm">{formatCurrency(p.amount)}</span>
                            <button
                              type="button"
                              onClick={() => setViewingPayment(p)}
                              className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                              title="Ver Comprobante de Abono"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                          <span>{p.date}</span>
                          <span className="font-semibold text-slate-300">{p.paymentMethod}</span>
                        </div>
                        {p.notes && (
                          <div className="text-[11px] text-slate-400 italic bg-slate-900 p-1.5 rounded border border-slate-800/60">
                            "{p.notes}"
                          </div>
                        )}
                      </div>
                    ))
                ) : (
                  !historyModalSale.downPayment && (
                    <div className="p-6 text-center text-slate-400 italic bg-slate-950/60 rounded-lg border border-slate-800">
                      No se han registrado abonos adicionales para esta factura.
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              {historyModalSale.balanceDue > 0 ? (
                <button
                  onClick={() => handleOpenPaymentModal(historyModalSale)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs cursor-pointer shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Registrar Nuevo Abono</span>
                </button>
              ) : (
                <div className="text-xs font-bold text-emerald-300 bg-emerald-950/80 px-3 py-1.5 rounded-lg border border-emerald-800 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>Factura Cancelada en su Totalidad</span>
                </div>
              )}

              <button
                onClick={() => setHistoryModalSale(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold text-xs cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Customer Account Statement Modal */}
      {selectedCustomerForStatement && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100">Estado de Cuenta y Historial de Abonos</h3>
                <p className="text-xs text-emerald-400 font-semibold">
                  {customers.find(c => c.id === selectedCustomerForStatement)?.name || 'Cliente'}
                </p>
              </div>
              <button
                onClick={() => setSelectedCustomerForStatement(null)}
                className="text-slate-400 hover:text-slate-300 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 flex-1 pr-1 text-xs">
              {/* Customer Data Header */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-950/60 rounded-lg border border-slate-800">
                <div>
                  <div className="text-slate-400">Teléfono</div>
                  <div className="font-bold text-slate-200">
                    {customers.find(c => c.id === selectedCustomerForStatement)?.phone || 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Límite Crédito</div>
                  <div className="font-bold text-slate-200">
                    {formatCurrency(customers.find(c => c.id === selectedCustomerForStatement)?.creditLimit || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Total Abonado</div>
                  <div className="font-bold text-emerald-400">
                    {formatCurrency(
                      creditSales
                        .filter(s => s.customerId === selectedCustomerForStatement)
                        .reduce((acc, s) => acc + s.paidAmount, 0)
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Deuda Actual</div>
                  <div className="font-bold text-rose-400">
                    {formatCurrency(
                      creditSales
                        .filter(s => s.customerId === selectedCustomerForStatement)
                        .reduce((acc, s) => acc + s.balanceDue, 0)
                    )}
                  </div>
                </div>
              </div>

              {/* All Abonos Section */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center justify-between">
                  <span>
                    Historial de Abonos Recibidos (
                    {receivablePayments.filter(p => p.customerId === selectedCustomerForStatement).length})
                  </span>
                  <span className="text-emerald-400 font-mono text-xs">
                    {formatCurrency(
                      receivablePayments
                        .filter(p => p.customerId === selectedCustomerForStatement)
                        .reduce((acc, p) => acc + p.amount, 0)
                    )}
                  </span>
                </h4>

                {receivablePayments.filter(p => p.customerId === selectedCustomerForStatement).length > 0 ? (
                  <div className="border border-slate-800 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-800 text-slate-400 font-bold border-b border-slate-800">
                        <tr>
                          <th className="p-2">Fecha</th>
                          <th className="p-2">Comprobante</th>
                          <th className="p-2">Forma de Pago</th>
                          <th className="p-2 text-right">Monto Abono</th>
                          <th className="p-2">Notas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                        {receivablePayments
                          .filter(p => p.customerId === selectedCustomerForStatement)
                          .map(p => {
                            const sale = sales.find(s => s.id === p.saleId);
                            return (
                              <tr key={p.id} className="hover:bg-slate-950/60">
                                <td className="p-2 text-slate-400">{p.date}</td>
                                <td className="p-2 font-bold text-emerald-400">{sale?.saleNumber || '-'}</td>
                                <td className="p-2 text-slate-200">{p.paymentMethod}</td>
                                <td className="p-2 text-right font-bold text-emerald-400">{formatCurrency(p.amount)}</td>
                                <td className="p-2 text-slate-400 italic">{p.notes || '-'}</td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 text-center text-slate-400 italic bg-slate-950/60 rounded-lg border border-slate-800">
                    No se han registrado abonos para este cliente.
                  </div>
                )}
              </div>

              {/* All Invoices Section */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider">
                  Facturas a Crédito del Cliente (
                  {creditSales.filter(s => s.customerId === selectedCustomerForStatement).length})
                </h4>

                {creditSales.filter(s => s.customerId === selectedCustomerForStatement).length > 0 ? (
                  <div className="border border-slate-800 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-800 text-slate-400 font-bold border-b border-slate-800">
                        <tr>
                          <th className="p-2">Venta #</th>
                          <th className="p-2">Fecha</th>
                          <th className="p-2 text-right">Total</th>
                          <th className="p-2 text-right">Abonado</th>
                          <th className="p-2 text-right">Saldo</th>
                          <th className="p-2 text-center">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-[11px]">
                        {creditSales
                          .filter(s => s.customerId === selectedCustomerForStatement)
                          .map(s => (
                            <tr key={s.id} className="hover:bg-slate-950/60">
                              <td className="p-2 font-mono font-bold text-emerald-400">{s.saleNumber}</td>
                              <td className="p-2 text-slate-400 font-mono">{s.date}</td>
                              <td className="p-2 text-right font-bold text-slate-100">{formatCurrency(s.total)}</td>
                              <td className="p-2 text-right font-semibold text-emerald-400">{formatCurrency(s.paidAmount)}</td>
                              <td className="p-2 text-right font-bold text-rose-400">{formatCurrency(s.balanceDue)}</td>
                              <td className="p-2 text-center font-bold">
                                {s.balanceDue <= 0 ? (
                                  <span className="text-emerald-300 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800 text-[10px]">PAGADO</span>
                                ) : (
                                  <span className="text-rose-300 bg-rose-950/80 px-1.5 py-0.5 rounded border border-rose-800 text-[10px]">PENDIENTE</span>
                                )}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 text-center text-slate-400 italic bg-slate-950/60 rounded-lg border border-slate-800">
                    Este cliente no tiene facturas a crédito registradas.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-800">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg text-xs cursor-pointer flex items-center gap-1.5 border border-slate-800"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Estado de Cuenta</span>
              </button>

              <button
                onClick={() => setSelectedCustomerForStatement(null)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer shadow-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Abono Receipt Modals */}
      {completedPayment && (
        <AbonoReceiptModal
          payment={completedPayment}
          sale={sales.find(s => s.id === completedPayment.saleId)}
          customer={customers.find(c => c.id === completedPayment.customerId)}
          onClose={() => setCompletedPayment(null)}
          onNewPayment={() => setCompletedPayment(null)}
        />
      )}

      {viewingPayment && (
        <AbonoReceiptModal
          payment={viewingPayment}
          sale={sales.find(s => s.id === viewingPayment.saleId)}
          customer={customers.find(c => c.id === viewingPayment.customerId)}
          onClose={() => setViewingPayment(null)}
        />
      )}

      {/* Export / Share Receivables Modal */}
      {isExportModalOpen && (
        <ReceivablesExportModal
          onClose={() => setIsExportModalOpen(false)}
          selectedCustomer={customers.find(c => c.id === selectedCustomerFilter)}
          totalPendingDebt={totalPendingDebt}
          totalCollectedFromCredit={totalCollectedFromCredit}
          activeInvoicesCount={creditSales.filter(s => s.balanceDue > 0).length}
          countSinAbonar={countSinAbonar}
          countConAbonos={countConAbonos}
          countPagado={countPagado}
          countVencido={countVencido}
        />
      )}
    </div>
  );
};

