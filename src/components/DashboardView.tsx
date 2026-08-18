import React from 'react';
import {
  TrendingUp,
  DollarSign,
  CreditCard,
  FileSpreadsheet,
  AlertTriangle,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownRight,
  PackageCheck
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, isDateInRange } from '../lib/utils';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

export const DashboardView: React.FC = () => {
  const { sales, products, payables, expenses, dateRange, setActiveTab } = useStore();

  // Filter sales in current date range
  const rangeSales = sales.filter(s => isDateInRange(s.date, dateRange));

  const totalSalesAmount = rangeSales.reduce((acc, s) => acc + s.total, 0);
  const totalCost = rangeSales.reduce((acc, s) => acc + s.costTotal, 0);
  const grossProfit = totalSalesAmount - totalCost;
  const grossMarginPercent = totalSalesAmount > 0 ? (grossProfit / totalSalesAmount) * 100 : 0;

  // Receivables & Payables overall
  const totalReceivables = sales.reduce((acc, s) => acc + s.balanceDue, 0);
  const totalPayables = payables.reduce((acc, p) => acc + p.balanceDue, 0);

  // Low Stock Items
  const lowStockProducts = products.filter(p => p.stock <= p.minStock);

  // Sales by type
  const cashSalesTotal = rangeSales.filter(s => s.type === 'contado').reduce((acc, s) => acc + s.total, 0);
  const creditSalesTotal = rangeSales.filter(s => s.type === 'credito').reduce((acc, s) => acc + s.total, 0);

  const salesTypeData = [
    { name: 'Ventas Contado', value: cashSalesTotal, color: '#16a34a' },
    { name: 'Ventas Crédito', value: creditSalesTotal, color: '#4f46e5' }
  ];

  // Top products sold
  const productSalesMap: { [key: string]: { name: string; qty: number; revenue: number } } = {};
  rangeSales.forEach(s => {
    s.items.forEach(item => {
      if (!productSalesMap[item.productName]) {
        productSalesMap[item.productName] = { name: item.productName, qty: 0, revenue: 0 };
      }
      productSalesMap[item.productName].qty += item.quantity;
      productSalesMap[item.productName].revenue += item.subtotal;
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto text-slate-100">
      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sales */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Ventas del Período</span>
            <div className="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800/80">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-slate-100">{formatCurrency(totalSalesAmount)}</h3>
            <div className="flex items-center gap-1 mt-1 text-[11px] text-emerald-400 font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{rangeSales.length} transacciones</span>
            </div>
          </div>
        </div>

        {/* Gross Profit */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Ganancia Bruta</span>
            <div className="p-2 rounded-lg bg-teal-950/80 text-teal-400 border border-teal-800/80">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-slate-100">{formatCurrency(grossProfit)}</h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Margen promedio: <span className="text-teal-400 font-bold">{grossMarginPercent.toFixed(1)}%</span>
            </p>
          </div>
        </div>

        {/* Cuentas por Cobrar */}
        <div
          onClick={() => setActiveTab('receivables')}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/50 transition-colors cursor-pointer shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Cuentas por Cobrar</span>
            <div className="p-2 rounded-lg bg-indigo-950/80 text-indigo-400 border border-indigo-800/80">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-indigo-400">{formatCurrency(totalReceivables)}</h3>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              {sales.filter(s => s.balanceDue > 0).length} Facturas pendientes
            </p>
          </div>
        </div>

        {/* Cuentas por Pagar */}
        <div
          onClick={() => setActiveTab('payables')}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-rose-500/50 transition-colors cursor-pointer shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Cuentas por Pagar</span>
            <div className="p-2 rounded-lg bg-rose-950/80 text-rose-400 border border-rose-800/80">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-rose-400">{formatCurrency(totalPayables)}</h3>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              {payables.filter(p => p.balanceDue > 0).length} Pendientes a proveedores
            </p>
          </div>
        </div>
      </div>

      {/* Middle Section: Sales Distribution Chart & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales by Type (Contado vs Crédito) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Ventas: Contado vs Crédito</h3>
            <p className="text-xs text-slate-400 mt-0.5">Distribución de ingresos por modalidad de pago</p>
          </div>

          <div className="h-48 my-4 flex items-center justify-center">
            {totalSalesAmount > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {salesTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => formatCurrency(val)}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400 italic">Sin ventas en este período</div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
              <div>
                <div className="text-slate-400 text-[10px] font-medium">Contado</div>
                <div className="font-bold text-slate-200">{formatCurrency(cashSalesTotal)}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
              <div>
                <div className="text-slate-400 text-[10px] font-medium">Crédito</div>
                <div className="font-bold text-slate-200">{formatCurrency(creditSalesTotal)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Productos Más Vendidos</h3>
              <p className="text-xs text-slate-400 mt-0.5">Ranking por volumen de ventas del período</p>
            </div>
            <button
              onClick={() => setActiveTab('inventory')}
              className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
            >
              Ir a Inventario &rarr;
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {topProducts.length > 0 ? (
              topProducts.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded bg-emerald-950/80 text-emerald-300 font-bold text-xs flex items-center justify-center border border-emerald-800/80">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-200">{p.name}</div>
                      <div className="text-[10px] text-slate-400">{p.qty} unidades vendidas</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-mono font-bold text-emerald-400">{formatCurrency(p.revenue)}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 italic">No hay productos vendidos en el rango seleccionado</div>
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-200">
              Alerta de Stock Mínimo ({lowStockProducts.length})
            </h3>
          </div>
          <button
            onClick={() => setActiveTab('inventory')}
            className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
          >
            Ver Todo el Inventario &rarr;
          </button>
        </div>

        {lowStockProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/60 text-slate-400 text-[11px] uppercase font-bold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3">Código</th>
                  <th className="px-6 py-3">Producto</th>
                  <th className="px-6 py-3">Categoría</th>
                  <th className="px-6 py-3">Stock Actual</th>
                  <th className="px-6 py-3">Mínimo</th>
                  <th className="px-6 py-3">Precio Costo</th>
                  <th className="px-6 py-3 font-right">Precio Venta</th>
                  <th className="px-6 py-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {lowStockProducts.map(prod => (
                  <tr key={prod.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-3 font-mono text-slate-400 font-medium">{prod.code}</td>
                    <td className="px-6 py-3 font-semibold text-slate-200">{prod.name}</td>
                    <td className="px-6 py-3 text-slate-400">{prod.category}</td>
                    <td className="px-6 py-3 font-bold text-amber-400">{prod.stock} {prod.unit}s</td>
                    <td className="px-6 py-3 text-slate-400">{prod.minStock} {prod.unit}s</td>
                    <td className="px-6 py-3 font-mono text-slate-400">{formatCurrency(prod.costPrice)}</td>
                    <td className="px-6 py-3 font-mono font-bold text-emerald-400">{formatCurrency(prod.sellingPrice)}</td>
                    <td className="px-6 py-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/80">
                        Reponer Stock
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-slate-400 bg-slate-900/60">
            &check; Excelente, todos los productos están por encima de su stock mínimo de seguridad.
          </div>
        )}
      </div>
    </div>
  );
};
