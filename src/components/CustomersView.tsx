import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Mail,
  CreditCard,
  History,
  AlertCircle,
  LayoutGrid,
  List
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Customer } from '../types';
import { formatCurrency } from '../lib/utils';

export const CustomersView: React.FC = () => {
  const { customers, addCustomer, updateCustomer, deleteCustomer, sales } = useStore();

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);

  // Customer History Drawer State
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);

  // Summary Metrics
  const totalCustomers = customers.length;
  const customersWithDebt = customers.filter(c => c.currentDebt > 0).length;
  const totalDebt = customers.reduce((sum, c) => sum + c.currentDebt, 0);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    phone2: '',
    email: '',
    address: '',
    taxId: '',
    creditLimit: 200,
    notes: ''
  });

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone2 && c.phone2.toLowerCase().includes(search.toLowerCase())) ||
    (c.taxId && c.taxId.toLowerCase().includes(search.toLowerCase()))
  );

  const handleOpenAddModal = () => {
    setEditingCustomerId(null);
    setFormData({
      name: '',
      phone: '',
      phone2: '',
      email: '',
      address: '',
      taxId: '',
      creditLimit: 250,
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (c: Customer) => {
    setEditingCustomerId(c.id);
    setFormData({
      name: c.name,
      phone: c.phone,
      phone2: c.phone2 || '',
      email: c.email || '',
      address: c.address || '',
      taxId: c.taxId || '',
      creditLimit: c.creditLimit,
      notes: c.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingCustomerId) {
      updateCustomer(editingCustomerId, formData);
    } else {
      addCustomer(formData);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Clientes Registrados */}
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Clientes</div>
            <div className="text-2xl font-extrabold text-slate-100 mt-1">{totalCustomers}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Clientes registrados</div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Clientes con Deuda Activa */}
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Con Deuda Activa</div>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">{customersWithDebt}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Clientes con saldo pendiente</div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Deuda Total */}
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Deuda Total</div>
            <div className="text-2xl font-extrabold text-rose-600 mt-1">{formatCurrency(totalDebt)}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Saldo acumulado por cobrar</div>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg border border-rose-100">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Add Customer Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar cliente por nombre, teléfono o identificación..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 font-medium focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Toggle Visualizaciones */}
          <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-slate-900 text-emerald-700 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Vista de Tarjetas / Tarjetero"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Tarjetas</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-slate-900 text-emerald-700 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Vista de Lista / Tabla"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Lista</span>
            </button>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-xs shrink-0"
        >
          <Users className="w-4 h-4 stroke-[2.5]" />
          <span>+ Registrar Nuevo Cliente</span>
        </button>
      </div>

      {/* Conditional Layout Rendering */}
      {viewMode === 'grid' ? (
        /* Customer Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map(c => {
              const availableCredit = Math.max(0, c.creditLimit - c.currentDebt);
              const customerSales = sales.filter(s => s.customerId === c.id);

              return (
                <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-xs">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-100">{c.name}</h3>
                        {c.taxId && <div className="text-[10px] text-slate-400 font-mono">ID: {c.taxId}</div>}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setHistoryCustomer(c)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                          title="Historial de compras"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(c)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                          title="Modificar cliente"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingCustomer(c)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Eliminar cliente"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{c.phone}</span>
                        {c.phone2 && <span className="text-[10px] text-slate-400 font-mono">/ {c.phone2}</span>}
                      </div>
                      {c.email && (
                        <div className="flex items-center gap-2 text-slate-400">
                          <Mail className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="truncate">{c.email}</span>
                        </div>
                      )}
                    </div>

                    {/* Credit Box */}
                    <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 space-y-1 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>Límite de Crédito:</span>
                        <span className="font-bold text-slate-100">{formatCurrency(c.creditLimit)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Deuda Actual:</span>
                        <span className={`font-bold ${c.currentDebt > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {formatCurrency(c.currentDebt)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                        <span>Crédito Disponible:</span>
                        <span className="font-bold text-emerald-700">{formatCurrency(availableCredit)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{customerSales.length} compras realizadas</span>
                    <span className="text-emerald-600 font-bold hover:underline cursor-pointer" onClick={() => setHistoryCustomer(c)}>
                      Ver Comprobantes &rarr;
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full p-8 text-center text-xs text-slate-400 italic bg-slate-900 rounded-xl border border-slate-800 shadow-xs">
              No se encontraron clientes registrados.
            </div>
          )}
        </div>
      ) : (
        /* Customer List Table */
        <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-3.5">Cliente</th>
                  <th className="p-3.5">Contacto</th>
                  <th className="p-3.5 text-right">Límite Crédito</th>
                  <th className="p-3.5 text-right">Deuda Actual</th>
                  <th className="p-3.5 text-right">Disponible</th>
                  <th className="p-3.5 text-center">Compras</th>
                  <th className="p-3.5 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map(c => {
                    const availableCredit = Math.max(0, c.creditLimit - c.currentDebt);
                    const customerSales = sales.filter(s => s.customerId === c.id);

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-100">{c.name}</div>
                          {c.taxId && <div className="text-[10px] text-slate-400 font-mono">ID: {c.taxId}</div>}
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                            <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{c.phone}</span>
                            {c.phone2 && <span className="text-[10px] text-slate-400 font-mono">/ {c.phone2}</span>}
                          </div>
                          {c.email && (
                            <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mt-0.5">
                              <Mail className="w-3 h-3 text-indigo-500 shrink-0" />
                              <span className="truncate max-w-[180px]">{c.email}</span>
                            </div>
                          )}
                        </td>
                        <td className="p-3.5 text-right font-semibold text-slate-200">
                          {formatCurrency(c.creditLimit)}
                        </td>
                        <td className="p-3.5 text-right font-bold">
                          <span className={c.currentDebt > 0 ? 'text-rose-600' : 'text-slate-400'}>
                            {formatCurrency(c.currentDebt)}
                          </span>
                        </td>
                        <td className="p-3.5 text-right font-bold text-emerald-700">
                          {formatCurrency(availableCredit)}
                        </td>
                        <td className="p-3.5 text-center">
                          <button
                            onClick={() => setHistoryCustomer(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-semibold text-[11px] transition-colors cursor-pointer"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>{customerSales.length} compras</span>
                          </button>
                        </td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleOpenEditModal(c)}
                              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                              title="Modificar cliente"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingCustomer(c)}
                              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                              title="Eliminar cliente"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-xs text-slate-400 italic">
                      No se encontraron clientes registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">
                {editingCustomerId ? 'Modificar Cliente' : 'Registrar Nuevo Cliente'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-300 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. María Fernanda Gómez"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Teléfono Principal *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 8888-8888"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Teléfono Secundario / Adicional</label>
                  <input
                    type="text"
                    placeholder="Ej. 2222-2222"
                    value={formData.phone2}
                    onChange={e => setFormData({ ...formData, phone2: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Identificación / Cédula</label>
                <input
                  type="text"
                  placeholder="Ej. 1-0111-0222"
                  value={formData.taxId}
                  onChange={e => setFormData({ ...formData, taxId: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Límite de Crédito Autorizado ($)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.creditLimit}
                  onChange={e => setFormData({ ...formData, creditLimit: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Dirección de Entrega</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-xs"
                >
                  {editingCustomerId ? 'Guardar Cambios' : 'Guardar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Drawer Modal */}
      {historyCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100">Historial del Cliente</h3>
                <p className="text-xs text-emerald-600 font-semibold">{historyCustomer.name}</p>
              </div>
              <button
                onClick={() => setHistoryCustomer(null)}
                className="text-slate-400 hover:text-slate-300 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* History Tabs */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Abonos e Historial Crediticio</div>

              {/* Receivable Payments list */}
              <div className="max-h-80 overflow-y-auto space-y-2 text-xs">
                {useStore().receivablePayments.filter(p => p.customerId === historyCustomer.id).length > 0 && (
                  <div className="mb-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-emerald-700 uppercase">Abonos a Créditos Registrados</div>
                    {useStore().receivablePayments
                      .filter(p => p.customerId === historyCustomer.id)
                      .map(p => {
                        const sale = sales.find(s => s.id === p.saleId);
                        return (
                          <div key={p.id} className="p-2.5 bg-emerald-50/60 rounded-lg border border-emerald-200/80 space-y-1">
                            <div className="flex justify-between font-bold">
                              <span className="text-slate-200 font-mono">Factura: {sale?.saleNumber || '-'}</span>
                              <span className="text-emerald-700 font-mono text-sm">{formatCurrency(p.amount)}</span>
                            </div>
                            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                              <span>{p.date}</span>
                              <span className="font-semibold">{p.paymentMethod}</span>
                            </div>
                            {p.notes && <div className="text-[11px] text-slate-400 italic">"{p.notes}"</div>}
                          </div>
                        );
                      })}
                  </div>
                )}

                <div className="text-[11px] font-bold text-slate-400 uppercase">Todas las Compras Realizadas</div>
                {sales.filter(s => s.customerId === historyCustomer.id).length > 0 ? (
                  sales.filter(s => s.customerId === historyCustomer.id).map(s => (
                    <div key={s.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-emerald-700 font-mono">{s.saleNumber}</span>
                        <span className="text-slate-100">{formatCurrency(s.total)}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>{s.date}</span>
                        <span className="uppercase font-semibold text-emerald-600">{s.type}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 italic bg-slate-950/60 rounded-lg border border-slate-800">
                    No registra compras vinculadas.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setHistoryCustomer(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold text-xs cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Customer Modal */}
      {deletingCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100">¿Eliminar cliente?</h3>
            <p className="text-xs text-slate-400">
              ¿Está seguro de que desea eliminar al cliente <strong className="text-slate-100">"{deletingCustomer.name}"</strong>?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/60">
              <button
                type="button"
                onClick={() => setDeletingCustomer(null)}
                className="px-3.5 py-1.5 rounded-lg text-slate-400 hover:bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCustomer(deletingCustomer.id);
                  setDeletingCustomer(null);
                }}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
