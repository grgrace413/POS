import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Search,
  Plus,
  DollarSign,
  Truck,
  Calendar,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AccountPayable } from '../types';
import { formatCurrency } from '../lib/utils';

export const PayablesView: React.FC = () => {
  const { payables, suppliers, addPayable, addPayablePayment } = useStore();

  const [search, setSearch] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('todos');

  // Add Payable Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [payableForm, setPayableForm] = useState({
    invoiceNumber: '',
    supplierId: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    totalAmount: 0,
    category: 'Mercadería',
    notes: ''
  });

  // Log Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPayable, setSelectedPayable] = useState<AccountPayable | null>(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'Transferencia' | 'Efectivo' | 'Tarjeta'>('Transferencia');
  const [paymentNotes, setPaymentNotes] = useState('');

  const filteredPayables = payables.filter(p => {
    const matchesSearch =
      p.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.supplierName.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());

    const matchesSupp = supplierFilter === 'todos' || p.supplierId === supplierFilter;

    return matchesSearch && matchesSupp;
  });

  const totalPayableBalance = payables.reduce((acc, p) => acc + p.balanceDue, 0);

  const handleOpenAddModal = () => {
    setPayableForm({
      invoiceNumber: `FAC-PROV-${Math.floor(100 + Math.random() * 900)}`,
      supplierId: suppliers[0]?.id || '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      totalAmount: 0,
      category: 'Mercadería',
      notes: ''
    });
    setIsAddModalOpen(true);
  };

  const handleCreatePayable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payableForm.supplierId || payableForm.totalAmount <= 0) return;

    const supp = suppliers.find(s => s.id === payableForm.supplierId);

    addPayable({
      ...payableForm,
      supplierName: supp ? supp.name : 'Proveedor'
    });

    setIsAddModalOpen(false);
  };

  const handleOpenPaymentModal = (p: AccountPayable) => {
    setSelectedPayable(p);
    setPaymentAmount(p.balanceDue);
    setPaymentNotes(`Pago a factura ${p.invoiceNumber}`);
    setIsPaymentModalOpen(true);
  };

  const handleProcessPayablePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayable || paymentAmount <= 0) return;

    addPayablePayment({
      payableId: selectedPayable.id,
      supplierId: selectedPayable.supplierId,
      date: new Date().toISOString().split('T')[0],
      amount: paymentAmount,
      paymentMethod,
      notes: paymentNotes
    });

    setIsPaymentModalOpen(false);
    setSelectedPayable(null);
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Header Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-400">Cuentas por Pagar a Proveedores</div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{formatCurrency(totalPayableBalance)}</div>
          <div className="text-xs text-slate-400 mt-1">Deuda total pendiente</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-400">Facturas Pendientes</div>
          <div className="text-2xl font-bold text-amber-400 mt-2">
            {payables.filter(p => p.balanceDue > 0).length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Facturas con saldo activo</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">Facturas Pagadas</div>
          <div className="text-2xl font-bold text-emerald-400 mt-2">
            {payables.filter(p => p.status === 'pagado').length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Canceladas totalmente</div>
        </div>
      </div>

      {/* Filter Bar & Add Button */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar factura o proveedor..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          <select
            value={supplierFilter}
            onChange={e => setSupplierFilter(e.target.value)}
            className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium"
          >
            <option value="todos">Todos los Proveedores</option>
            {suppliers.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>+ Registrar Factura por Pagar</span>
        </button>
      </div>

      {/* Payables Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 text-[11px] uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Factura #</th>
                <th className="p-3.5">Proveedor</th>
                <th className="p-3.5">Descripción</th>
                <th className="p-3.5">Emisión / Vencimiento</th>
                <th className="p-3.5 text-right">Monto Total</th>
                <th className="p-3.5 text-right">Abonado</th>
                <th className="p-3.5 text-right">Saldo Pendiente</th>
                <th className="p-3.5 text-center">Estado</th>
                <th className="p-3.5 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredPayables.length > 0 ? (
                filteredPayables.map(p => {
                  const isPaid = p.balanceDue <= 0;
                  const isPartial = p.paidAmount > 0 && p.balanceDue > 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-950/60 transition-colors">
                      <td className="p-3.5 font-mono text-slate-200 font-bold">{p.invoiceNumber}</td>
                      <td className="p-3.5 font-semibold text-slate-100">{p.supplierName}</td>
                      <td className="p-3.5 text-slate-400 max-w-xs truncate">{p.description}</td>
                      <td className="p-3.5 text-slate-400">
                        <div>Emisión: {p.date}</div>
                        <div className="text-[10px] text-amber-400 font-semibold">Vence: {p.dueDate}</div>
                      </td>
                      <td className="p-3.5 text-right font-bold text-slate-100">{formatCurrency(p.totalAmount)}</td>
                      <td className="p-3.5 text-right font-semibold text-emerald-400">{formatCurrency(p.paidAmount)}</td>
                      <td className="p-3.5 text-right font-bold text-rose-400">{formatCurrency(p.balanceDue)}</td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isPaid
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80'
                            : isPartial
                            ? 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                            : 'bg-rose-950/80 text-rose-300 border border-rose-800/80'
                        }`}>
                          {isPaid ? 'PAGADO' : isPartial ? 'ABONO PARCIAL' : 'PENDIENTE'}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        {!isPaid && (
                          <button
                            onClick={() => handleOpenPaymentModal(p)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
                          >
                            + Pagar a Proveedor
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 italic">
                    No hay cuentas por pagar registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Payable Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100">Registrar Factura por Pagar</h3>
            <form onSubmit={handleCreatePayable} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Proveedor *</label>
                <select
                  required
                  value={payableForm.supplierId}
                  onChange={e => setPayableForm({ ...payableForm, supplierId: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="">-- Seleccionar Proveedor --</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">N° Factura *</label>
                  <input
                    type="text"
                    required
                    value={payableForm.invoiceNumber}
                    onChange={e => setPayableForm({ ...payableForm, invoiceNumber: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Categoría</label>
                  <input
                    type="text"
                    value={payableForm.category}
                    onChange={e => setPayableForm({ ...payableForm, category: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Monto Total de la Factura (₡) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={payableForm.totalAmount || ''}
                  onChange={e => setPayableForm({ ...payableForm, totalAmount: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-bold text-sm focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Fecha Emisión</label>
                  <input
                    type="date"
                    value={payableForm.date}
                    onChange={e => setPayableForm({ ...payableForm, date: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Fecha Vencimiento</label>
                  <input
                    type="date"
                    value={payableForm.dueDate}
                    onChange={e => setPayableForm({ ...payableForm, dueDate: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Descripción / Concepto</label>
                <input
                  type="text"
                  placeholder="Ej. Compra de inventario café"
                  value={payableForm.description}
                  onChange={e => setPayableForm({ ...payableForm, description: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer shadow-xs"
                >
                  Guardar Factura
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Payment Modal */}
      {isPaymentModalOpen && selectedPayable && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100">Registrar Pago a Proveedor</h3>

            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs space-y-1 font-mono">
              <div className="text-slate-400">Proveedor: <span className="font-bold text-slate-200">{selectedPayable.supplierName}</span></div>
              <div className="text-slate-400">Factura: <span className="font-bold text-slate-200">{selectedPayable.invoiceNumber}</span></div>
              <div className="text-slate-400">Saldo Pendiente: <span className="font-bold text-rose-600">{formatCurrency(selectedPayable.balanceDue)}</span></div>
            </div>

            <form onSubmit={handleProcessPayablePayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Monto a Pagar (₡) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={selectedPayable.balanceDue}
                  required
                  value={paymentAmount || ''}
                  onChange={e => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-emerald-700 font-bold text-base focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Forma de Pago</label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value as any)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="Transferencia">Transferencia Bancaria</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Tarjeta">Tarjeta</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notas</label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={e => setPaymentNotes(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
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
                  Confirmar Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
