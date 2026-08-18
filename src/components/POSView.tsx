import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  User,
  CreditCard,
  Banknote,
  Printer,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  UserPlus,
  FileText,
  Receipt,
  Tag,
  Percent,
  X,
  ChevronDown,
  Check
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, SaleType, SaleItem, Sale, DocumentType } from '../types';
import { formatCurrency } from '../lib/utils';
import { ReceiptModal } from './ReceiptModal';

export const POSView: React.FC = () => {
  const { products, customers, categories, addSale, addCustomer } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  
  // Cart state
  const [cartItems, setCartItems] = useState<SaleItem[]>([]);
  const [saleType, setSaleType] = useState<SaleType>('contado');
  const documentType: DocumentType = 'Recibo de Venta';
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [discountType, setDiscountType] = useState<'amount' | 'percent'>('amount');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const applyTax = false;
  const taxRate = 0;
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Otro'>('SINPE Móvil');
  
  // Credit Sale Options
  const [creditTermDays, setCreditTermDays] = useState<number>(30);
  const [isCustomTerm, setIsCustomTerm] = useState<boolean>(false);
  const [downPayment, setDownPayment] = useState<number>(0);
  const [downPaymentMethod, setDownPaymentMethod] = useState<'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Otro'>('SINPE Móvil');
  
  const [notes, setNotes] = useState<string>('');

  // Warning & Error Modal state
  const [posWarning, setPosWarning] = useState<string | null>(null);
  const [showCreditExceededConfirm, setShowCreditExceededConfirm] = useState<boolean>(false);

  // Receipt Modal state
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  // Quick New Customer Modal
  const [isQuickCustomerModalOpen, setIsQuickCustomerModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustCreditLimit, setNewCustCreditLimit] = useState<number>(200);

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const effectiveCategory = p.category || 'General';
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = selectedCategory === 'todas' || effectiveCategory.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  // Customer Filter & Dropdown State
  const [customerSearch, setCustomerSearch] = useState<string>('');
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState<boolean>(false);
  const customerDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (customerDropdownRef.current && !customerDropdownRef.current.contains(event.target as Node)) {
        setIsCustomerDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCustomersForPOS = customers.filter(c => {
    const term = customerSearch.toLowerCase().trim();
    if (!term) return true;
    return (
      c.name.toLowerCase().includes(term) ||
      (c.phone && c.phone.toLowerCase().includes(term)) ||
      (c.taxId && c.taxId.toLowerCase().includes(term))
    );
  });

  // Add product to cart
  const addToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => {
          if (item.productId === product.id) {
            const newQty = item.quantity + 1;
            const subtotal = newQty * item.unitPrice;
            const costTotal = newQty * item.unitCost;
            return {
              ...item,
              quantity: newQty,
              subtotal,
              costTotal,
              profitTotal: subtotal - costTotal
            };
          }
          return item;
        });
      } else {
        const subtotal = product.sellingPrice;
        const costTotal = product.costPrice;
        return [
          ...prev,
          {
            productId: product.id,
            productCode: product.code,
            productName: product.name,
            quantity: 1,
            unitCost: product.costPrice,
            unitPrice: product.sellingPrice,
            subtotal,
            costTotal,
            profitTotal: subtotal - costTotal
          }
        ];
      }
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCartItems(prev => {
      return prev
        .map(item => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;

            const subtotal = newQty * item.unitPrice;
            const costTotal = newQty * item.unitCost;
            return {
              ...item,
              quantity: newQty,
              subtotal,
              costTotal,
              profitTotal: subtotal - costTotal
            };
          }
          return item;
        })
        .filter(Boolean) as SaleItem[];
    });
  };

  const setCartQuantityDirectly = (productId: string, rawQty: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCartItems(prev => {
      return prev.map(item => {
        if (item.productId === productId) {
          const clampedQty = Math.max(1, rawQty);
          const subtotal = clampedQty * item.unitPrice;
          const costTotal = clampedQty * item.unitCost;
          return {
            ...item,
            quantity: clampedQty,
            subtotal,
            costTotal,
            profitTotal: subtotal - costTotal
          };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.productId !== productId));
  };

  // Cart Calculations
  const cartSubtotal = cartItems.reduce((acc, item) => acc + item.subtotal, 0);
  const cartCostTotal = cartItems.reduce((acc, item) => acc + item.costTotal, 0);

  // Discount calculation (Amount in colones vs Percentage)
  const discount = discountType === 'percent'
    ? Math.min(cartSubtotal, Math.round((cartSubtotal * ((discountValue || 0) / 100)) * 100) / 100)
    : Math.min(cartSubtotal, discountValue || 0);

  const netSubtotal = Math.max(0, cartSubtotal - discount);
  const taxTotal = applyTax ? Math.round((netSubtotal * (taxRate / 100)) * 100) / 100 : 0;
  const cartTotal = netSubtotal + taxTotal;
  const cartProfitTotal = cartTotal - cartCostTotal;

  // Down Payment & Credit Calculations
  const effectiveDownPayment = saleType === 'credito' ? Math.min(downPayment || 0, cartTotal) : 0;
  const netCreditDebt = Math.max(0, cartTotal - effectiveDownPayment);

  // Due Date Calculation
  const calculatedDueDateStr = (() => {
    const d = new Date();
    d.setDate(d.getDate() + (Number(creditTermDays) || 30));
    return d.toISOString().split('T')[0];
  })();

  // Credit Limit Check
  const availableCredit = selectedCustomer
    ? Math.max(0, selectedCustomer.creditLimit - selectedCustomer.currentDebt)
    : 0;

  const isExceedingCredit = saleType === 'credito' && selectedCustomer && netCreditDebt > availableCredit;

  const handleProcessSale = async (forceAuthorizeCredit = false) => {
    if (cartItems.length === 0) return;

    if (saleType === 'credito' && !selectedCustomerId) {
      setPosWarning('Para realizar una venta a crédito, debe seleccionar un cliente.');
      return;
    }

    if (saleType === 'credito' && downPayment > cartTotal) {
      setPosWarning('El abono inicial no puede ser mayor al monto total de la venta.');
      return;
    }

    if (isExceedingCredit && !forceAuthorizeCredit) {
      setShowCreditExceededConfirm(true);
      return;
    }
    setShowCreditExceededConfirm(false);

    const saleDate = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const created = await addSale({
      date: saleDate,
      type: saleType,
      customerId: selectedCustomerId || undefined,
      customerName: selectedCustomer ? selectedCustomer.name : 'Cliente General',
      items: cartItems,
      subtotal: cartSubtotal,
      discount,
      taxRate: applyTax ? taxRate : 0,
      taxTotal,
      total: cartTotal,
      costTotal: cartCostTotal,
      profitTotal: cartProfitTotal,
      paymentMethod: saleType === 'credito' ? 'Crédito' : paymentMethod,
      creditTermDays: saleType === 'credito' ? creditTermDays : undefined,
      downPayment: saleType === 'credito' ? effectiveDownPayment : 0,
      downPaymentMethod: saleType === 'credito' && effectiveDownPayment > 0 ? downPaymentMethod : undefined,
      dueDate: saleType === 'credito' ? calculatedDueDateStr : undefined,
      documentType,
      notes
    });

    setCompletedSale(created);

    // Reset Cart & Customer
    setCartItems([]);
    setDiscountValue(0);
    setDiscountType('amount');
    setDownPayment(0);
    setCreditTermDays(30);
    setIsCustomTerm(false);
    setNotes('');
    setSelectedCustomerId('');
    setCustomerSearch('');
  };

  const handleCreateQuickCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;

    await addCustomer({
      name: newCustName,
      phone: newCustPhone || 'Sin teléfono',
      creditLimit: newCustCreditLimit,
      notes: 'Creado desde el Punto de Venta'
    });

    setCustomerSearch(newCustName);
    setIsQuickCustomerModalOpen(false);
    setNewCustName('');
    setNewCustPhone('');
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Product Catalog Search (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Search & Category Filter */}
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3 shadow-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por código o nombre del producto..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
              />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedCategory('todas')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === 'todas'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                Todas
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredProducts.map(product => {
              const isOut = product.stock <= 0;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addToCart(product)}
                  className="bg-slate-900 border border-slate-800 hover:border-emerald-400 hover:bg-emerald-50/30 p-3.5 rounded-xl text-left flex flex-col justify-between transition-all group relative overflow-hidden cursor-pointer shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-slate-400 font-semibold">{product.code}</span>
                      <span className={`px-1.5 py-0.5 rounded font-bold ${
                        isOut 
                          ? 'text-amber-800 bg-amber-100 border border-amber-300' 
                          : 'text-slate-400 bg-slate-800'
                      }`}>
                        {isOut ? `Stock: ${product.stock}` : `${product.stock} ${product.unit || 'unid'}`}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-200 mt-1 line-clamp-2 leading-tight group-hover:text-emerald-600 transition-colors">
                      {product.name}
                    </h4>
                  </div>

                  <div className="mt-3 flex items-end justify-between border-t border-slate-800/60 pt-2">
                    <div>
                      <div className="text-[10px] text-slate-400 font-medium">Precio Público</div>
                      <div className="text-sm font-bold text-emerald-600">{formatCurrency(product.sellingPrice)}</div>
                    </div>
                    <div className="w-6 h-6 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs border border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      +
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Shopping Cart & Checkout (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Cesta de Venta</h3>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              {cartItems.reduce((a, b) => a + b.quantity, 0)} items
            </span>
          </div>

          {/* Sale Type Switch (Contado vs Crédito) */}
          <div className="p-1 bg-slate-950/60 rounded-lg border border-slate-800 flex gap-1">
            <button
              onClick={() => setSaleType('contado')}
              className={`flex-1 py-2 rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                saleType === 'contado'
                  ? 'bg-emerald-600 text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Banknote className="w-3.5 h-3.5" />
              <span>Venta Contado</span>
            </button>
            <button
              onClick={() => setSaleType('credito')}
              className={`flex-1 py-2 rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                saleType === 'credito'
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Venta Crédito</span>
            </button>
          </div>

          {/* Customer Selector with Search */}
          <div className="space-y-1.5 relative" ref={customerDropdownRef}>
            <div className="flex items-center justify-between text-xs">
              <label className="text-slate-400 font-semibold flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-emerald-600" />
                <span>Cliente {saleType === 'credito' ? '(Requerido para Crédito) *' : '(Opcional)'}</span>
              </label>
              <button
                type="button"
                onClick={() => setIsQuickCustomerModalOpen(true)}
                className="text-[11px] font-bold text-emerald-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3 h-3" />
                <span>+ Nuevo Cliente</span>
              </button>
            </div>

            {/* Search Input Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar cliente por nombre, teléfono o ID..."
                value={selectedCustomer ? selectedCustomer.name : customerSearch}
                onFocus={() => setIsCustomerDropdownOpen(true)}
                onChange={e => {
                  setCustomerSearch(e.target.value);
                  if (selectedCustomerId) {
                    setSelectedCustomerId('');
                  }
                  setIsCustomerDropdownOpen(true);
                }}
                className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-200 font-medium focus:outline-none focus:border-emerald-500 focus:bg-slate-900 transition-all shadow-xs"
              />

              {(selectedCustomerId || customerSearch) ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomerId('');
                    setCustomerSearch('');
                    setIsCustomerDropdownOpen(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-400 rounded-full hover:bg-slate-700 transition-colors cursor-pointer"
                  title="Limpiar búsqueda / cliente"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              )}
            </div>

            {/* Filtered Dropdown List */}
            {isCustomerDropdownOpen && (
              <div className="absolute z-30 left-0 right-0 mt-1 bg-slate-900 border border-slate-800 rounded-xl shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-800/60">
                {/* Default option: General */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomerId('');
                    setCustomerSearch('');
                    setIsCustomerDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 text-xs flex items-center justify-between hover:bg-emerald-50/60 transition-colors cursor-pointer ${
                    !selectedCustomerId ? 'bg-emerald-50/80 text-emerald-700 font-bold' : 'text-slate-400 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>-- Cliente General / Contado --</span>
                  </div>
                  {!selectedCustomerId && <Check className="w-4 h-4 text-emerald-600" />}
                </button>

                {/* Filtered Customers */}
                {filteredCustomersForPOS.length > 0 ? (
                  filteredCustomersForPOS.map(c => {
                    const isSelected = c.id === selectedCustomerId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedCustomerId(c.id);
                          setCustomerSearch(c.name);
                          setIsCustomerDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2.5 text-xs flex items-center justify-between hover:bg-emerald-50/60 transition-colors cursor-pointer ${
                          isSelected ? 'bg-emerald-50/80 text-emerald-700 font-bold' : 'text-slate-200'
                        }`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-1.5">
                            <span>{c.name}</span>
                            {c.taxId && <span className="text-[10px] text-slate-400 font-mono font-normal">({c.taxId})</span>}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5 font-normal">
                            <span>Tel: {c.phone}</span>
                            <span>•</span>
                            <span>Deuda: <strong className={c.currentDebt > 0 ? 'text-rose-600' : 'text-slate-300'}>{formatCurrency(c.currentDebt)}</strong></span>
                            <span>•</span>
                            <span>Límite: <strong>{formatCurrency(c.creditLimit)}</strong></span>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })
                ) : (
                  <div className="p-3 text-center text-xs text-slate-400 italic">
                    No se encontraron clientes con "{customerSearch}".
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomerDropdownOpen(false);
                        setNewCustName(customerSearch);
                        setIsQuickCustomerModalOpen(true);
                      }}
                      className="block mx-auto mt-1.5 text-emerald-600 font-bold hover:underline not-italic cursor-pointer"
                    >
                      + Registrar "{customerSearch}"
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Credit Info Display */}
            {saleType === 'credito' && selectedCustomer && (
              <div className={`p-2.5 rounded-lg text-xs border ${
                isExceedingCredit
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              }`}>
                <div className="flex items-center justify-between font-medium">
                  <span>Límite Crédito: {formatCurrency(selectedCustomer.creditLimit)}</span>
                  <span>Deuda Actual: {formatCurrency(selectedCustomer.currentDebt)}</span>
                </div>
                <div className="mt-1 font-bold flex items-center justify-between">
                  <span>Disponible para Crédito:</span>
                  <span>{formatCurrency(availableCredit)}</span>
                </div>
                {isExceedingCredit && (
                  <div className="mt-1 text-[11px] font-bold text-rose-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>¡Alerta! El total supera el crédito disponible del cliente.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="max-h-52 overflow-y-auto space-y-2 pr-1 border-t border-b border-slate-800 py-3">
            {cartItems.length > 0 ? (
              cartItems.map(item => {
                const currentStock = products.find(p => p.id === item.productId)?.stock ?? 0;
                const isOverStock = item.quantity > currentStock;

                return (
                  <div key={item.productId} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                    <div className="flex-1 pr-2">
                      <div className="font-semibold text-slate-200 truncate flex items-center gap-1.5">
                        <span>{item.productName}</span>
                        {isOverStock && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300 shrink-0" title={`Stock actual en inventario: ${currentStock}`}>
                            Stock: {currentStock}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {formatCurrency(item.unitPrice)} c/u &bull; Costo: {formatCurrency(item.unitCost)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-slate-700 rounded bg-slate-900 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-200 transition-all">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, -1)}
                          className="p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                          title="Disminuir"
                        >
                          <Minus className="w-3 h-3" />
                        </button>

                        <input
                          type="number"
                          min="1"
                          value={item.quantity || ''}
                          onChange={e => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val)) {
                              setCartQuantityDirectly(item.productId, val);
                            }
                          }}
                          onBlur={e => {
                            if (!e.target.value || parseInt(e.target.value, 10) < 1) {
                              setCartQuantityDirectly(item.productId, 1);
                            }
                          }}
                          className="w-14 text-center bg-transparent text-xs font-bold font-mono text-emerald-700 focus:outline-none focus:bg-slate-800 py-0.5 rounded transition-colors"
                          title="Digitar cualquier cantidad requerida"
                        />

                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, 1)}
                          className="p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                          title="Aumentar"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="w-16 text-right font-mono font-bold text-emerald-700">
                        {formatCurrency(item.subtotal)}
                      </div>

                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 italic">
                La cesta está vacía. Seleccione productos a la izquierda para vender.
              </div>
            )}
          </div>

          {/* Payment Method (if Contado) */}
          {saleType === 'contado' && (
            <div className="space-y-1.5 pt-1">
              <span className="text-slate-400 font-semibold text-xs block">Forma de Pago (Contado):</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['SINPE Móvil', 'Efectivo', 'Tarjeta', 'Transferencia', 'Otro'] as const).map(method => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                      paymentMethod === method
                        ? 'bg-emerald-600 text-white font-bold shadow-xs'
                        : 'bg-slate-950/60 text-slate-400 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {method === 'SINPE Móvil' && <span className="text-xs">📱</span>}
                    <span>{method}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Credit Terms & Down Payment Options (if Crédito) */}
          {saleType === 'credito' && (
            <div className="p-3 bg-slate-950/60 rounded-xl border border-emerald-200 space-y-3 text-xs">
              {/* Plazo de Crédito */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-slate-300 font-semibold">
                  <span>Plazo de Crédito:</span>
                  <span className="text-[11px] font-mono text-emerald-700 font-bold">Vence: {calculatedDueDateStr}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {[15, 30, 45, 60, 90].map(days => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => {
                        setCreditTermDays(days);
                        setIsCustomTerm(false);
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                        !isCustomTerm && creditTermDays === days
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-100 border border-slate-800'
                      }`}
                    >
                      {days} días
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsCustomTerm(true)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      isCustomTerm
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-100 border border-slate-800'
                    }`}
                  >
                    Otro
                  </button>
                </div>

                {isCustomTerm && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-slate-400 text-[11px]">Días personalizados:</span>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={creditTermDays || ''}
                      onChange={e => setCreditTermDays(parseInt(e.target.value) || 1)}
                      className="w-20 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs font-mono font-bold focus:outline-none focus:border-emerald-500"
                    />
                    <span className="text-slate-400 text-[11px]">días</span>
                  </div>
                )}
              </div>

              {/* Abono Inicial al momento de facturar */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-semibold flex items-center gap-1">
                    <span>Abono Inicial / Prima:</span>
                    <span className="text-[10px] text-slate-400 font-normal">(Opcional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={cartTotal}
                    step="100"
                    value={downPayment || ''}
                    onChange={e => setDownPayment(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="w-28 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-right text-emerald-700 font-mono font-bold text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1 pt-1 border-t border-slate-800">
                  <span className="text-[11px] text-slate-400 block font-semibold">Método de Pago para el Abono:</span>
                  <div className="grid grid-cols-2 gap-1">
                    {(['SINPE Móvil', 'Efectivo', 'Tarjeta', 'Transferencia', 'Otro'] as const).map(method => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setDownPaymentMethod(method)}
                        className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                          downPaymentMethod === method
                            ? 'bg-emerald-600 text-white font-bold'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-100 border border-slate-800'
                        }`}
                      >
                        {method === 'SINPE Móvil' && <span>📱</span>}
                        <span>{method}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Calculations Summary */}
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400 font-medium">
              <span>Subtotal Productos:</span>
              <span className="font-mono font-bold">{formatCurrency(cartSubtotal)}</span>
            </div>

            {/* Sección de Descuento (Monto en ₡ o Porcentaje %) */}
            <div className="pt-1.5 border-t border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-bold text-[11px] flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Descuento:</span>
                </span>

                {/* Selector de Tipo (₡ Monto vs % Porcentaje) */}
                <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setDiscountType('amount')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                      discountType === 'amount'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ₡ Monto
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiscountType('percent')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                      discountType === 'percent'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    % Porcentaje
                  </button>
                </div>
              </div>

              {/* Input de Descuento */}
              <div className="space-y-1 pl-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400 font-medium">
                    {discountType === 'amount' ? 'Monto en Colones:' : 'Porcentaje:'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {discountValue > 0 && (
                      <button
                        type="button"
                        onClick={() => setDiscountValue(0)}
                        className="text-rose-600 hover:text-rose-700 text-[10px] font-bold underline cursor-pointer mr-1"
                      >
                        Limpiar
                      </button>
                    )}
                    <span className="text-[11px] text-slate-400 font-mono font-bold">
                      {discountType === 'amount' ? '₡' : '%'}
                    </span>
                    <input
                      type="number"
                      min="0"
                      max={discountType === 'percent' ? 100 : cartSubtotal}
                      step={discountType === 'percent' ? 1 : 100}
                      value={discountValue || ''}
                      onChange={e => {
                        const val = parseFloat(e.target.value) || 0;
                        setDiscountValue(val < 0 ? 0 : val);
                      }}
                      placeholder="0"
                      className="w-24 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-right text-emerald-700 font-mono font-bold text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Resumen del descuento aplicado */}
                {discount > 0 && (
                  <div className="flex justify-between items-center text-[11px] font-mono text-emerald-700 pt-1 border-t border-slate-800">
                    <span>Descuento aplicado:</span>
                    <span className="font-bold">
                      -{formatCurrency(discount)} {discountType === 'percent' ? `(${discountValue}%)` : `(${((discount / (cartSubtotal || 1)) * 100).toFixed(1)}%)`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-slate-400 text-[11px] font-mono font-medium">
                <span>Subtotal Neto:</span>
                <span>{formatCurrency(netSubtotal)}</span>
              </div>
            )}

            <div className="flex justify-between items-center text-sm font-bold text-slate-100 pt-2 border-t border-slate-800">
              <span>TOTAL VENTA:</span>
              <span className="text-emerald-700 text-lg font-black font-mono">{formatCurrency(cartTotal)}</span>
            </div>

            {saleType === 'credito' && (
              <div className="border-t border-slate-800 pt-1.5 space-y-1 font-mono text-[11px]">
                {effectiveDownPayment > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>- Abono Inicial ({downPaymentMethod}):</span>
                    <span>-{formatCurrency(effectiveDownPayment)}</span>
                  </div>
                )}
                <div className="flex justify-between text-indigo-700 font-bold text-xs">
                  <span>SALDO A CRÉDITO:</span>
                  <span>{formatCurrency(netCreditDebt)}</span>
                </div>
              </div>
            )}

            {/* Estimated Net Profit */}
            <div className="flex justify-between text-[11px] text-teal-700 font-semibold pt-1 border-t border-slate-800">
              <span>Ganancia Bruta Estimada:</span>
              <span>+{formatCurrency(cartProfitTotal)}</span>
            </div>
          </div>

          {/* Submit Sale Button */}
          <button
            disabled={cartItems.length === 0}
            onClick={handleProcessSale}
            className={`w-full py-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs ${
              cartItems.length === 0
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : saleType === 'credito'
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            <span>
              {saleType === 'credito' ? 'REGISTRAR VENTA A CRÉDITO' : 'COMPLETAR VENTA AL CONTADO'}
            </span>
          </button>
        </div>
      </div>

      {/* Sale Receipt Modal */}
      {completedSale && (
        <ReceiptModal
          sale={completedSale}
          onClose={() => setCompletedSale(null)}
          onNewSale={() => setCompletedSale(null)}
        />
      )}

      {/* Quick Customer Modal */}
      {isQuickCustomerModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100">Registrar Cliente Rápido</h3>
            <form onSubmit={handleCreateQuickCustomer} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={newCustName}
                  onChange={e => setNewCustName(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Teléfono</label>
                <input
                  type="text"
                  value={newCustPhone}
                  onChange={e => setNewCustPhone(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Límite de Crédito (₡)</label>
                <input
                  type="number"
                  min="0"
                  value={newCustCreditLimit}
                  onChange={e => setNewCustCreditLimit(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsQuickCustomerModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:bg-slate-800 cursor-pointer font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer shadow-xs"
                >
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POS Warning Modal */}
      {posWarning && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-sm font-bold text-slate-100">Atención</h3>
            </div>
            <p className="text-xs text-slate-400 font-medium">{posWarning}</p>
            <div className="flex justify-end pt-2 border-t border-slate-800/60">
              <button
                type="button"
                onClick={() => setPosWarning(null)}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Credit Exceeded Confirmation Modal */}
      {showCreditExceededConfirm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-sm font-bold text-slate-100">Límite de Crédito Superado</h3>
            </div>
            <p className="text-xs text-slate-400">
              El saldo financiado a crédito (<strong className="text-slate-100">{formatCurrency(netCreditDebt)}</strong>) supera el crédito disponible (<strong className="text-slate-100">{formatCurrency(availableCredit)}</strong>) de <strong className="text-slate-100">{selectedCustomer?.name}</strong>.
              <br /><br />
              ¿Desea autorizar esta venta de todos modos?
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/60">
              <button
                type="button"
                onClick={() => setShowCreditExceededConfirm(false)}
                className="px-3.5 py-1.5 rounded-lg text-slate-400 hover:bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleProcessSale(true)}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
              >
                Autorizar Venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
