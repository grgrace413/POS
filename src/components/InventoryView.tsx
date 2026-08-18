import React, { useState } from 'react';
import {
  PackagePlus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Plus,
  Minus,
  AlertCircle,
  Percent,
  Coins,
  Boxes,
  ArrowUpDown,
  Layers,
  Tags,
  Tag,
  Barcode,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { formatCurrency } from '../lib/utils';

export const InventoryView: React.FC = () => {
  const {
    products,
    categories,
    addCategory,
    deleteCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    suppliers
  } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [stockStatusFilter, setStockStatusFilter] = useState<string>('todos');

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [catError, setCatError] = useState('');
  const [catSuccess, setCatSuccess] = useState('');
  const [deletingCatName, setDeletingCatName] = useState<string | null>(null);

  // Inline category creation state for Product Modal
  const [isCreatingCatInline, setIsCreatingCatInline] = useState(false);
  const [inlineCatName, setInlineCatName] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  // Stock Adjust Modal State
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustProductId, setAdjustProductId] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(1);
  const [adjustType, setAdjustType] = useState<'entrada' | 'salida'>('entrada');

  // Barcode Generator Helper
  const generateRandomBarcode = () => {
    return '744' + Math.floor(100000000 + Math.random() * 900000000);
  };

  // Form State
  const [formData, setFormData] = useState<{
    code: string;
    barcode: string;
    name: string;
    category: string;
    costPrice: number;
    sellingPrice: number;
    stock: number;
    minStock: number;
    unit: string;
    description: string;
    supplierId: string;
  }>({
    code: '',
    barcode: '',
    name: '',
    category: 'General',
    costPrice: 0,
    sellingPrice: 0,
    stock: 0,
    minStock: 5,
    unit: 'Unidad',
    description: '',
    supplierId: ''
  });

  // Real-time Margin Calculations for Form
  const calcMarginAmount = Math.max(0, formData.sellingPrice - formData.costPrice);
  const calcMarginPercent = formData.costPrice > 0 ? (calcMarginAmount / formData.costPrice) * 100 : 0;

  // Category Handlers
  const handleAddCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError('');
    setCatSuccess('');
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      setCatError(`Ya existe una categoría llamada "${trimmed}".`);
      return;
    }

    await addCategory(trimmed);
    setNewCatName('');
    setCatSuccess(`Categoría "${trimmed}" agregada con éxito.`);
  };

  const handleCreateCategoryInline = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inlineCatName.trim();
    if (!trimmed) return;

    if (!categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      await addCategory(trimmed);
    }
    setFormData(prev => ({ ...prev, category: trimmed }));
    setInlineCatName('');
    setIsCreatingCatInline(false);
  };

  const confirmDeleteCategory = async (catName: string) => {
    setCatError('');
    setCatSuccess('');
    await deleteCategory(catName);
    setDeletingCatName(null);
    setCatSuccess(`Categoría "${catName}" eliminada con éxito.`);
  };

  // Filter Products
  const filteredProducts = products.filter(p => {
    const effectiveCategory = p.category || 'General';

    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.toLowerCase().includes(search.toLowerCase())) ||
      effectiveCategory.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory === 'todas' || effectiveCategory.toLowerCase() === selectedCategory.toLowerCase();

    let matchesStock = true;
    if (stockStatusFilter === 'bajo') {
      matchesStock = p.stock <= p.minStock && p.stock > 0;
    } else if (stockStatusFilter === 'agotado') {
      matchesStock = p.stock === 0;
    } else if (stockStatusFilter === 'normal') {
      matchesStock = p.stock > p.minStock;
    }

    return matchesSearch && matchesCategory && matchesStock;
  });

  const handleOpenAddModal = () => {
    setEditingProductId(null);
    const nextCode = `PRD-${String(products.length + 1).padStart(3, '0')}`;
    setFormData({
      code: nextCode,
      barcode: generateRandomBarcode(),
      name: '',
      category: 'General',
      costPrice: 0,
      sellingPrice: 0,
      stock: 10,
      minStock: 5,
      unit: 'Unidad',
      description: '',
      supplierId: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProductId(p.id);
    setFormData({
      code: p.code,
      barcode: p.barcode || '',
      name: p.name,
      category: p.category,
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      stock: p.stock,
      minStock: p.minStock,
      unit: p.unit || 'Unidad',
      description: p.description || '',
      supplierId: p.supplierId || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingProductId) {
      updateProduct(editingProductId, formData);
    } else {
      addProduct(formData);
    }

    setIsModalOpen(false);
  };

  const handleOpenAdjustModal = (id: string) => {
    setAdjustProductId(id);
    setAdjustAmount(1);
    setAdjustType('entrada');
    setIsAdjustModalOpen(true);
  };

  const handleSaveStockAdjust = () => {
    if (!adjustProductId) return;
    const delta = adjustType === 'entrada' ? adjustAmount : -adjustAmount;
    adjustStock(adjustProductId, delta);
    setIsAdjustModalOpen(false);
  };

  const totalProductLines = products.length;
  const totalUnitsInStock = products.reduce((acc, p) => acc + p.stock, 0);
  const totalInventoryCostValue = products.reduce((acc, p) => acc + p.costPrice * p.stock, 0);
  const totalInventoryRetailValue = products.reduce((acc, p) => acc + p.sellingPrice * p.stock, 0);
  const totalPotentialProfit = totalInventoryRetailValue - totalInventoryCostValue;

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Top Header & Valuation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Líneas de Producto */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs border-l-4 border-l-emerald-600">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-200 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Líneas de Producto</div>
            <div className="text-xl font-extrabold text-slate-100">{totalProductLines} <span className="text-xs font-semibold text-emerald-600">líneas</span></div>
            <div className="text-[10px] text-slate-400 font-medium">{totalUnitsInStock} unidades en stock</div>
          </div>
        </div>

        {/* Inversión Costo */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg border border-amber-200 shrink-0">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Inversión (Costo)</div>
            <div className="text-xl font-bold text-slate-100">{formatCurrency(totalInventoryCostValue)}</div>
            <div className="text-[10px] text-slate-400 font-medium">Costo de adquisición acumulado</div>
          </div>
        </div>

        {/* Valor Venta */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs">
          <div className="p-3 bg-indigo-50 text-indigo-700 font-black text-lg leading-none rounded-lg border border-indigo-200 shrink-0 w-11 h-11 flex items-center justify-center">
            ₡
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Valor Venta Público</div>
            <div className="text-xl font-bold text-slate-100">{formatCurrency(totalInventoryRetailValue)}</div>
            <div className="text-[10px] text-slate-400 font-medium">Valor total al cliente (en colones)</div>
          </div>
        </div>

        {/* Ganancia Proyectada */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-lg border border-teal-200 shrink-0">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Ganancia Proyectada</div>
            <div className="text-xl font-bold text-teal-700">{formatCurrency(totalPotentialProfit)}</div>
            <div className="text-[10px] text-slate-400 font-medium">Margen bruto en almacén</div>
          </div>
        </div>
      </div>

      {/* Filter Bar & Add Button */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-1">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre, código o categoría..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium"
          >
            <option value="todas">Todas las Categorías</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockStatusFilter}
            onChange={e => setStockStatusFilter(e.target.value)}
            className="bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-medium"
          >
            <option value="todos">Todos los Estados</option>
            <option value="normal">Stock Normal</option>
            <option value="bajo">Stock Bajo (Alerta)</option>
            <option value="agotado">Agotado</option>
          </select>

          {/* Line Counter Badge */}
          <div className="text-[11px] font-semibold text-slate-400 bg-slate-800 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 shrink-0">
            <span>Líneas de producto:</span>
            <span className="font-extrabold text-emerald-700">{filteredProducts.length}</span>
            {filteredProducts.length !== products.length && (
              <span className="text-[10px] text-slate-400 font-medium">(de {products.length})</span>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => {
              setCatError('');
              setNewCatName('');
              setIsCategoryModalOpen(true);
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3.5 py-2 rounded-lg text-xs transition-colors cursor-pointer border border-slate-700"
          >
            <Tags className="w-4 h-4 text-emerald-600" />
            <span>Administrar Categorías ({categories.length})</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-xs"
          >
            <PackagePlus className="w-4 h-4 stroke-[2.5]" />
            <span>+ Registrar Nuevo Producto</span>
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 text-[11px] uppercase font-bold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Código</th>
                <th className="p-3.5">Producto</th>
                <th className="p-3.5">Categoría</th>
                <th className="p-3.5 text-right">Precio Costo</th>
                <th className="p-3.5 text-right">Precio Venta Público</th>
                <th className="p-3.5 text-right">Margen de Ganancia</th>
                <th className="p-3.5 text-center">Stock</th>
                <th className="p-3.5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.length > 0 ? (
                filteredProducts.map(p => {
                  const isLow = p.stock <= p.minStock && p.stock > 0;
                  const isOut = p.stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-950/60 transition-colors">
                      <td className="p-3.5 font-mono">
                        <div className="font-semibold text-slate-300">{p.code}</div>
                        {p.barcode ? (
                          <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-mono mt-0.5" title="Código de barras">
                            <Barcode className="w-3 h-3 text-cyan-400 shrink-0" />
                            <span>{p.barcode}</span>
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-500 italic mt-0.5">Sin c. barras</div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-200">{p.name}</div>
                        {p.description && <div className="text-[10px] text-slate-400 truncate max-w-xs">{p.description}</div>}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-800 text-[11px] font-medium">
                          {p.category || 'General'}
                        </span>
                      </td>

                      {/* Cost Price */}
                      <td className="p-3.5 text-right font-mono text-slate-400 font-medium">
                        {formatCurrency(p.costPrice)}
                      </td>

                      {/* Selling Price */}
                      <td className="p-3.5 text-right font-mono font-bold text-emerald-700">
                        {formatCurrency(p.sellingPrice)}
                      </td>

                      {/* Gain Margin */}
                      <td className="p-3.5 text-right">
                        <div className="font-mono font-bold text-teal-700">
                          +{formatCurrency(p.marginAmount)}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">
                          ({p.marginPercent.toFixed(1)}% margen)
                        </div>
                      </td>

                      {/* Stock Level */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                            isOut
                              ? 'bg-rose-100 text-rose-700 border border-rose-300'
                              : isLow
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}>
                            {p.stock} {p.unit || 'Unid'}
                          </span>

                          <button
                            onClick={() => handleOpenAdjustModal(p.id)}
                            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                            title="Ajustar stock (Entrada/Salida)"
                          >
                            <ArrowUpDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {isLow && <div className="text-[10px] text-amber-700 mt-0.5 font-semibold">Mínimo: {p.minStock}</div>}
                        {isOut && <div className="text-[10px] text-rose-600 mt-0.5 font-semibold">Agotado</div>}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                            title="Editar producto"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingProduct(p)}
                            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Eliminar producto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 italic">
                    No se encontraron productos que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">
                {editingProductId ? 'Editar Producto' : 'Registrar Nuevo Producto'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-300 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Código Interno / SKU *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={e => setFormData({ ...formData, code: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-400 font-semibold">Categoría</label>
                    {!isCreatingCatInline && (
                      <button
                        type="button"
                        onClick={() => setIsCreatingCatInline(true)}
                        className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>+ Nueva</span>
                      </button>
                    )}
                  </div>

                  {isCreatingCatInline ? (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Nombre nueva categoría..."
                        value={inlineCatName}
                        onChange={e => setInlineCatName(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleCreateCategoryInline();
                          }
                        }}
                        className="flex-1 bg-slate-950/60 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => handleCreateCategoryInline()}
                        disabled={!inlineCatName.trim()}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
                      >
                        Añadir
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreatingCatInline(false);
                          setInlineCatName('');
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-400 font-medium px-2 py-1.5 rounded-lg text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <select
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                    >
                      {categories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Barcode Field */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Código de Barras (EAN / UPC / Lectora)</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Barcode className="w-4 h-4 text-cyan-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="Escanea o escribe el código de barras (ej. 7441001234567)"
                      value={formData.barcode}
                      onChange={e => setFormData({ ...formData, barcode: e.target.value })}
                      className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, barcode: generateRandomBarcode() })}
                    className="bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 font-bold px-3 py-2 rounded-lg text-xs cursor-pointer border border-slate-700 flex items-center gap-1.5 shrink-0 transition-colors"
                    title="Generar un código de barras EAN-13 automático"
                  >
                    <Barcode className="w-3.5 h-3.5" />
                    <span>Generar EAN</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Puedes escribir, generar un código de barras o escanear directamente con la lectora de código de barras.
                </p>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Nombre del Producto *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Café Gourmet 500g"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-semibold"
                />
              </div>

              {/* Financial Margin Box */}
              <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wide">
                  Análisis Financiero de Precios & Margen
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Precio Costo (₡) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.costPrice || ''}
                      onChange={e => setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Precio Venta Público (₡) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.sellingPrice || ''}
                      onChange={e => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-emerald-700 font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Real-time calculated Profit Margin display */}
                <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Ganancia Unitaria: </span>
                    <span className="text-emerald-700 font-bold">{formatCurrency(calcMarginAmount)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Margen %: </span>
                    <span className="text-emerald-700 font-bold">{calcMarginPercent.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Stock Inicial</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Stock Mín. Alerta</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minStock}
                    onChange={e => setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Unidad</label>
                  <input
                    type="text"
                    placeholder="Unidad, kg..."
                    value={formData.unit}
                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Proveedor Habitual (Opcional)</label>
                <select
                  value={formData.supplierId}
                  onChange={e => setFormData({ ...formData, supplierId: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="">-- Sin asignar --</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Detalles adicionales..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:bg-slate-800 font-medium transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors cursor-pointer shadow-xs"
                >
                  {editingProductId ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Adjust Modal */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100">Ajuste de Stock de Inventario</h3>
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAdjustType('entrada')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  adjustType === 'entrada'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold'
                    : 'bg-slate-950/60 text-slate-400 border border-slate-800'
                }`}
              >
                + Entrada (Compra)
              </button>
              <button
                type="button"
                onClick={() => setAdjustType('salida')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  adjustType === 'salida'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 font-bold'
                    : 'bg-slate-950/60 text-slate-400 border border-slate-800'
                }`}
              >
                - Salida (Ajuste)
              </button>
            </div>

            <div>
              <label className="block text-slate-400 text-xs font-semibold mb-1">Cantidad de unidades:</label>
              <input
                type="number"
                min="1"
                value={adjustAmount}
                onChange={e => setAdjustAmount(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-bold text-center text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdjustModalOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:bg-slate-800 cursor-pointer font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveStockAdjust}
                className="px-4 py-1.5 rounded-lg text-xs bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer shadow-xs"
              >
                Aplicar Ajuste
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-50 rounded-full border border-rose-200">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-100">¿Eliminar producto?</h3>
            </div>
            <p className="text-xs text-slate-400">
              ¿Está seguro de que desea eliminar permanentemente el producto <strong className="text-slate-100">"{deletingProduct.name}"</strong> ({deletingProduct.code})? Esta acción no se puede deshacer.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/60">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="px-3.5 py-1.5 rounded-lg text-slate-400 hover:bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deletingProduct.id);
                  setDeletingProduct(null);
                }}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
                  <Tags className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Administrar Categorías</h3>
                  <p className="text-[11px] text-slate-400">Agrega o elimina categorías para clasificar los productos del inventario.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-300 p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form: Add New Category */}
            <form onSubmit={handleAddCategorySubmit} className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">Nueva Categoría</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ej. Calzado, Bebidas, Limpieza..."
                  value={newCatName}
                  onChange={e => {
                    setNewCatName(e.target.value);
                    if (catError) setCatError('');
                    if (catSuccess) setCatSuccess('');
                  }}
                  className="flex-1 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 font-medium focus:outline-none focus:border-emerald-500 focus:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={!newCatName.trim()}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar</span>
                </button>
              </div>
              {catError && (
                <p className="text-[11px] font-semibold text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{catError}</span>
                </p>
              )}
              {catSuccess && (
                <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 bg-emerald-950/60 border border-emerald-800/80 px-2.5 py-1.5 rounded-lg">
                  <span>✓ {catSuccess}</span>
                </p>
              )}
            </form>

            {/* List of active categories */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>Categorías Existentes ({categories.length})</span>
              </div>

              <div className="divide-y divide-slate-800/60 border border-slate-800 rounded-lg overflow-hidden bg-slate-50/50 max-h-64 overflow-y-auto">
                {categories.map(cat => {
                  const productCount = products.filter(p => p.category && p.category.toLowerCase() === cat.toLowerCase()).length;
                  const isDefault = cat.toLowerCase() === 'general';

                  return (
                    <div key={cat} className="p-3 bg-slate-900 flex items-center justify-between hover:bg-slate-950/60 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
                            <span>{cat}</span>
                            {isDefault && (
                              <span className="bg-slate-800 text-slate-400 border border-slate-800 text-[10px] px-1.5 py-0.5 rounded font-normal">
                                Principal
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {productCount} {productCount === 1 ? 'producto' : 'productos'}
                          </div>
                        </div>
                      </div>

                      {!isDefault && (
                        <button
                          type="button"
                          onClick={() => setDeletingCatName(cat)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title={`Eliminar categoría "${cat}"`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Category Modal */}
      {deletingCatName && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 shadow-2xl space-y-4">
            <div className="flex items-start gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-100 rounded-full border border-rose-200 shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100">¿Eliminar categoría "{deletingCatName}"?</h4>
                <p className="text-xs text-slate-400 mt-1">
                  {products.filter(p => p.category && p.category.toLowerCase() === deletingCatName.toLowerCase()).length > 0
                    ? `Los productos de la categoría "${deletingCatName}" serán automáticamente reasignados a la categoría "General".`
                    : 'Esta categoría actualmente no tiene productos asociados.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/60">
              <button
                type="button"
                onClick={() => setDeletingCatName(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3.5 py-2 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => confirmDeleteCategory(deletingCatName)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-xs"
              >
                Sí, Eliminar Categoría
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
