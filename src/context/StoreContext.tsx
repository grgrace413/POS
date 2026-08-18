import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Customer,
  Supplier,
  Sale,
  AccountPayable,
  OperatingExpense,
  ReceivablePayment,
  PayablePayment,
  Invoice,
  ActiveTab,
  DateRangeFilter,
  ElectronicDocType,
  HaciendaStatus
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_SUPPLIERS,
  INITIAL_SALES,
  INITIAL_RECEIVABLE_PAYMENTS,
  INITIAL_PAYABLES,
  INITIAL_PAYABLE_PAYMENTS,
  INITIAL_EXPENSES,
  INITIAL_INVOICES
} from '../data/initialData';

interface StoreContextType {
  // Navigation & Filters
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  dateRange: DateRangeFilter;
  setDateRange: (range: DateRangeFilter) => void;

  // DB Sync Status
  dbConnected: boolean;

  // Entities
  products: Product[];
  categories: string[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: Sale[];
  receivablePayments: ReceivablePayment[];
  payables: AccountPayable[];
  payablePayments: PayablePayment[];
  expenses: OperatingExpense[];
  invoices: Invoice[];

  // Actions
  addCategory: (name: string) => Promise<void>;
  deleteCategory: (name: string) => Promise<void>;
  addProduct: (p: Omit<Product, 'id' | 'createdAt' | 'marginAmount' | 'marginPercent'>) => Promise<void>;
  updateProduct: (id: string, p: Omit<Product, 'id' | 'createdAt' | 'marginAmount' | 'marginPercent'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  adjustStock: (id: string, delta: number) => Promise<void>;

  addCustomer: (c: Omit<Customer, 'id' | 'createdAt' | 'currentDebt'>) => Promise<void>;
  updateCustomer: (id: string, c: Partial<Omit<Customer, 'id' | 'createdAt'>>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;

  addSupplier: (s: Omit<Supplier, 'id' | 'createdAt' | 'currentBalance'>) => Promise<void>;
  updateSupplier: (id: string, s: Partial<Omit<Supplier, 'id' | 'createdAt'>>) => Promise<void>;
  deleteSupplier: (id: string) => Promise<void>;

  addSale: (sale: Omit<Sale, 'id' | 'saleNumber' | 'status' | 'balanceDue' | 'paidAmount'>) => Promise<Sale>;
  addReceivablePayment: (payment: Omit<ReceivablePayment, 'id'>) => Promise<ReceivablePayment>;

  addPayable: (payable: Omit<AccountPayable, 'id' | 'paidAmount' | 'balanceDue' | 'status'>) => Promise<void>;
  addPayablePayment: (payment: Omit<PayablePayment, 'id'>) => Promise<void>;

  addExpense: (expense: Omit<OperatingExpense, 'id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;

  addInvoice: (inv: Omit<Invoice, 'id' | 'consecutiveNumber' | 'clave50Digits'>) => Promise<Invoice>;
  updateInvoiceStatus: (id: string, status: HaciendaStatus) => Promise<void>;
  createInvoiceFromSale: (sale: Sale, docType?: ElectronicDocType, receiverTaxId?: string, receiverEmail?: string) => Promise<Invoice>;

  resetToDefaultData: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const generateCRInvoicingData = (docType: ElectronicDocType, taxId: string = '3101789012', currentCount: number) => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear()).slice(-2);
  const dateCode = `${day}${month}${year}`;

  const cleanTax = taxId.replace(/[^0-9]/g, '').padStart(12, '0');
  const docTypeCode = docType === 'FE' ? '01' : docType === 'TE' ? '04' : docType === 'NC' ? '03' : '02';
  const seq = String(currentCount + 1).padStart(10, '0');
  const consecutiveNumber = `00100001${docTypeCode}${seq}`;

  const securityCode = Math.floor(10000000 + Math.random() * 90000000);
  const clave50Digits = `506${dateCode}${cleanTax}${consecutiveNumber}1${securityCode}`;

  return { consecutiveNumber, clave50Digits };
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [dbConnected, setDbConnected] = useState<boolean>(false);

  // Initialize Date Range to "Este mes" default
  const todayStr = new Date().toISOString().split('T')[0];
  const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  const [dateRange, setDateRange] = useState<DateRangeFilter>({
    preset: 'este_mes',
    startDate: firstDayOfMonth,
    endDate: todayStr
  });

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  // Categories State & Management
  const DEFAULT_CATEGORIES = ['General', 'Caballeros', 'Damas', 'Hogar'];
  const [categoryList, setCategoryList] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('app_inventory_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading categories from localStorage:', e);
    }
    return DEFAULT_CATEGORIES;
  });

  const categories = Array.from(new Set(['General', ...categoryList]));

  const addCategory = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) return;

    const next = Array.from(new Set([...categoryList, trimmed]));
    setCategoryList(next);
    try {
      localStorage.setItem('app_inventory_categories', JSON.stringify(next));
      await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed })
      });
    } catch (e) {
      console.error('Error saving category:', e);
    }
  };

  const deleteCategory = async (nameToDelete: string) => {
    const trimmed = nameToDelete.trim();
    if (!trimmed || trimmed.toLowerCase() === 'general') return;

    const updatedList = categoryList.filter(c => c.toLowerCase() !== trimmed.toLowerCase());
    setCategoryList(updatedList);
    try {
      localStorage.setItem('app_inventory_categories', JSON.stringify(updatedList));
      await fetch(`/api/categories/${encodeURIComponent(trimmed)}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.error('Error deleting category:', e);
    }

    setProducts(prevProducts =>
      prevProducts.map(p => {
        if (p.category && p.category.toLowerCase() === trimmed.toLowerCase()) {
          return { ...p, category: 'General' };
        }
        return p;
      })
    );
  };
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES);
  const [receivablePayments, setReceivablePayments] = useState<ReceivablePayment[]>(INITIAL_RECEIVABLE_PAYMENTS);
  const [payables, setPayables] = useState<AccountPayable[]>(INITIAL_PAYABLES);
  const [payablePayments, setPayablePayments] = useState<PayablePayment[]>(INITIAL_PAYABLE_PAYMENTS);
  const [expenses, setExpenses] = useState<OperatingExpense[]>(INITIAL_EXPENSES);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);

  // Fetch all data from Railway PostgreSQL on load
  const refreshData = async () => {
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const data = await res.json();
        if (data.categories && Array.isArray(data.categories) && data.categories.length > 0) {
          setCategoryList(data.categories);
        }
        setProducts(data.products || []);
        setCustomers(data.customers || []);
        setSuppliers(data.suppliers || []);
        setSales(data.sales || []);
        setReceivablePayments(data.receivablePayments || []);
        setPayables(data.payables || []);
        setPayablePayments(data.payablePayments || []);
        setExpenses(data.expenses || []);
        setInvoices(data.invoices || []);
        setDbConnected(true);
      }
    } catch (err) {
      console.error('Error refreshing data from PostgreSQL API:', err);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Actions with API sync
  const addProduct = async (p: Omit<Product, 'id' | 'createdAt' | 'marginAmount' | 'marginPercent'>) => {
    const costPrice = Number(p.costPrice) || 0;
    const sellingPrice = Number(p.sellingPrice) || 0;
    const marginAmount = sellingPrice - costPrice;
    const marginPercent = costPrice > 0 ? (marginAmount / costPrice) * 100 : 0;

    const newProduct: Product = {
      ...p,
      id: 'prod-' + Date.now(),
      costPrice,
      sellingPrice,
      marginAmount: Number(marginAmount.toFixed(2)),
      marginPercent: Number(marginPercent.toFixed(2)),
      createdAt: new Date().toISOString().split('T')[0]
    };

    setProducts(prev => [newProduct, ...prev]);

    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
    } catch (err) {
      console.error('API Error addProduct:', err);
    }
  };

  const updateProduct = async (id: string, p: Omit<Product, 'id' | 'createdAt' | 'marginAmount' | 'marginPercent'>) => {
    const costPrice = Number(p.costPrice) || 0;
    const sellingPrice = Number(p.sellingPrice) || 0;
    const marginAmount = sellingPrice - costPrice;
    const marginPercent = costPrice > 0 ? (marginAmount / costPrice) * 100 : 0;

    const updatedData = {
      ...p,
      costPrice,
      sellingPrice,
      marginAmount: Number(marginAmount.toFixed(2)),
      marginPercent: Number(marginPercent.toFixed(2))
    };

    setProducts(prev =>
      prev.map(item => (item.id === id ? { ...item, ...updatedData } : item))
    );

    try {
      await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
    } catch (err) {
      console.error('API Error updateProduct:', err);
    }
  };

  const deleteProduct = async (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('API Error deleteProduct:', err);
    }
  };

  const adjustStock = async (id: string, delta: number) => {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    const newStock = Math.max(0, prod.stock + delta);

    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, stock: newStock } : p))
    );

    try {
      await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...prod, stock: newStock })
      });
    } catch (err) {
      console.error('API Error adjustStock:', err);
    }
  };

  const addCustomer = async (c: Omit<Customer, 'id' | 'createdAt' | 'currentDebt'>) => {
    const newCust: Customer = {
      ...c,
      id: 'cust-' + Date.now(),
      currentDebt: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setCustomers(prev => [newCust, ...prev]);

    try {
      await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCust)
      });
    } catch (err) {
      console.error('API Error addCustomer:', err);
    }
  };

  const updateCustomer = async (id: string, c: Partial<Omit<Customer, 'id' | 'createdAt'>>) => {
    const existing = customers.find(item => item.id === id);
    if (!existing) return;
    const updated = { ...existing, ...c };

    setCustomers(prev =>
      prev.map(cust => (cust.id === id ? updated : cust))
    );

    try {
      await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.error('API Error updateCustomer:', err);
    }
  };

  const deleteCustomer = async (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    try {
      await fetch(`/api/customers/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('API Error deleteCustomer:', err);
    }
  };

  const addSupplier = async (s: Omit<Supplier, 'id' | 'createdAt' | 'currentBalance'>) => {
    const newSupp: Supplier = {
      ...s,
      id: 'supp-' + Date.now(),
      currentBalance: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setSuppliers(prev => [newSupp, ...prev]);

    try {
      await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSupp)
      });
    } catch (err) {
      console.error('API Error addSupplier:', err);
    }
  };

  const updateSupplier = async (id: string, s: Partial<Omit<Supplier, 'id' | 'createdAt'>>) => {
    const existing = suppliers.find(item => item.id === id);
    if (!existing) return;
    const updated = { ...existing, ...s };

    setSuppliers(prev =>
      prev.map(supp => (supp.id === id ? updated : supp))
    );

    try {
      await fetch(`/api/suppliers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.error('API Error updateSupplier:', err);
    }
  };

  const deleteSupplier = async (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
    try {
      await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('API Error deleteSupplier:', err);
    }
  };

  const addSale = async (saleData: Omit<Sale, 'id' | 'saleNumber' | 'status' | 'balanceDue' | 'paidAmount'>): Promise<Sale> => {
    const nextNum = 101 + sales.length;
    const saleNumber = `VTA-${String(nextNum).padStart(5, '0')}`;
    const id = 'sale-' + Date.now();

    const isCredit = saleData.type === 'credito';
    const downPayment = isCredit ? Math.min(saleData.downPayment || 0, saleData.total) : 0;
    const paidAmount = isCredit ? downPayment : saleData.total;
    const balanceDue = Math.max(0, saleData.total - paidAmount);
    const status = isCredit ? (balanceDue <= 0 ? 'completada' : (paidAmount > 0 ? 'parcial' : 'pendiente')) : 'completada';

    let dueDate = saleData.dueDate;
    if (isCredit && !dueDate) {
      const termDays = saleData.creditTermDays || 30;
      const dateObj = new Date(saleData.date);
      if (!isNaN(dateObj.getTime())) {
        dateObj.setDate(dateObj.getDate() + termDays);
        dueDate = dateObj.toISOString().split('T')[0];
      }
    }

    const newSale: Sale = {
      ...saleData,
      id,
      saleNumber,
      paidAmount,
      balanceDue,
      status,
      dueDate
    };

    // Optimistic UI updates
    setProducts(prev =>
      prev.map(p => {
        const item = saleData.items.find(i => i.productId === p.id);
        if (item) {
          return { ...p, stock: Math.max(0, p.stock - item.quantity) };
        }
        return p;
      })
    );

    if (isCredit && saleData.customerId) {
      setCustomers(prev =>
        prev.map(c =>
          c.id === saleData.customerId
            ? { ...c, currentDebt: c.currentDebt + balanceDue }
            : c
        )
      );
    }

    if (isCredit && downPayment > 0) {
      const initialPayment: ReceivablePayment = {
        id: 'rec-pay-init-' + Date.now(),
        saleId: id,
        customerId: saleData.customerId || '',
        date: saleData.date,
        amount: downPayment,
        paymentMethod: saleData.downPaymentMethod || 'Efectivo',
        notes: 'Abono inicial al momento de facturar'
      };
      setReceivablePayments(prev => [initialPayment, ...prev]);
    }

    setSales(prev => [newSale, ...prev]);

    try {
      await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSale)
      });
    } catch (err) {
      console.error('API Error addSale:', err);
    }

    return newSale;
  };

  const addReceivablePayment = async (paymentData: Omit<ReceivablePayment, 'id'>): Promise<ReceivablePayment> => {
    const id = 'rec-pay-' + Date.now();
    const newPayment: ReceivablePayment = { ...paymentData, id };

    setReceivablePayments(prev => [newPayment, ...prev]);

    setSales(prev =>
      prev.map(s => {
        if (s.id === paymentData.saleId) {
          const newPaid = s.paidAmount + paymentData.amount;
          const newBalance = Math.max(0, s.total - newPaid);
          const newStatus = newBalance <= 0 ? 'completada' : 'parcial';
          return {
            ...s,
            paidAmount: newPaid,
            balanceDue: newBalance,
            status: newStatus
          };
        }
        return s;
      })
    );

    setCustomers(prev =>
      prev.map(c => {
        if (c.id === paymentData.customerId) {
          return {
            ...c,
            currentDebt: Math.max(0, c.currentDebt - paymentData.amount)
          };
        }
        return c;
      })
    );

    try {
      await fetch('/api/receivable-payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPayment)
      });
    } catch (err) {
      console.error('API Error addReceivablePayment:', err);
    }

    return newPayment;
  };

  const addPayable = async (payableData: Omit<AccountPayable, 'id' | 'paidAmount' | 'balanceDue' | 'status'>) => {
    const id = 'pay-' + Date.now();
    const newPayable: AccountPayable = {
      ...payableData,
      id,
      paidAmount: 0,
      balanceDue: payableData.totalAmount,
      status: 'pendiente'
    };

    setPayables(prev => [newPayable, ...prev]);

    setSuppliers(prev =>
      prev.map(s =>
        s.id === payableData.supplierId
          ? { ...s, currentBalance: s.currentBalance + payableData.totalAmount }
          : s
      )
    );

    try {
      await fetch('/api/payables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPayable)
      });
    } catch (err) {
      console.error('API Error addPayable:', err);
    }
  };

  const addPayablePayment = async (paymentData: Omit<PayablePayment, 'id'>) => {
    const id = 'pay-log-' + Date.now();
    const newPayment: PayablePayment = { ...paymentData, id };

    setPayablePayments(prev => [newPayment, ...prev]);

    setPayables(prev =>
      prev.map(p => {
        if (p.id === paymentData.payableId) {
          const newPaid = p.paidAmount + paymentData.amount;
          const newBalance = Math.max(0, p.totalAmount - newPaid);
          const newStatus = newBalance <= 0 ? 'pagado' : 'parcial';
          return {
            ...p,
            paidAmount: newPaid,
            balanceDue: newBalance,
            status: newStatus
          };
        }
        return p;
      })
    );

    setSuppliers(prev =>
      prev.map(s =>
        s.id === paymentData.supplierId
          ? { ...s, currentBalance: Math.max(0, s.currentBalance - paymentData.amount) }
          : s
      )
    );

    try {
      await fetch('/api/payable-payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPayment)
      });
    } catch (err) {
      console.error('API Error addPayablePayment:', err);
    }
  };

  const addExpense = async (eData: Omit<OperatingExpense, 'id'>) => {
    const newExpense: OperatingExpense = {
      ...eData,
      id: 'exp-' + Date.now()
    };
    setExpenses(prev => [newExpense, ...prev]);

    try {
      await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExpense)
      });
    } catch (err) {
      console.error('API Error addExpense:', err);
    }
  };

  const deleteExpense = async (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    try {
      await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('API Error deleteExpense:', err);
    }
  };

  const addInvoice = async (invData: Omit<Invoice, 'id' | 'consecutiveNumber' | 'clave50Digits'>): Promise<Invoice> => {
    const { consecutiveNumber, clave50Digits } = generateCRInvoicingData(
      invData.docType,
      invData.issuerTaxId || '3101789012',
      invoices.length
    );

    const newInvoice: Invoice = {
      ...invData,
      id: 'inv-' + Date.now(),
      consecutiveNumber,
      clave50Digits,
      haciendaStatus: 'aceptada'
    };

    setInvoices(prev => [newInvoice, ...prev]);

    try {
      await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInvoice)
      });
    } catch (err) {
      console.error('API Error addInvoice:', err);
    }

    return newInvoice;
  };

  const updateInvoiceStatus = async (id: string, status: HaciendaStatus) => {
    setInvoices(prev =>
      prev.map(inv => (inv.id === id ? { ...inv, haciendaStatus: status } : inv))
    );

    try {
      await fetch(`/api/invoices/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (err) {
      console.error('API Error updateInvoiceStatus:', err);
    }
  };

  const createInvoiceFromSale = async (
    sale: Sale,
    docType: ElectronicDocType = sale.customerName && sale.customerName !== 'Cliente General' ? 'FE' : 'TE',
    receiverTaxId?: string,
    receiverEmail?: string
  ): Promise<Invoice> => {
    const existing = invoices.find(inv => inv.saleId === sale.id);
    if (existing) return existing;

    const matchedCust = customers.find(c => c.id === sale.customerId);

    const invoiceItems = sale.items.map(item => {
      const lineTotal = item.subtotal;
      const subtotalWithoutVat = lineTotal / 1.13;
      const vatAmount = lineTotal - subtotalWithoutVat;

      return {
        id: 'ii-' + Math.random().toString(36).substr(2, 9),
        description: item.productName,
        quantity: item.quantity,
        unitPrice: Number((subtotalWithoutVat / item.quantity).toFixed(2)),
        subtotal: Number(subtotalWithoutVat.toFixed(2)),
        vatRate: 13 as const,
        vatAmount: Number(vatAmount.toFixed(2)),
        total: lineTotal
      };
    });

    const subtotal = invoiceItems.reduce((acc, item) => acc + item.subtotal, 0);
    const vatTotal = invoiceItems.reduce((acc, item) => acc + item.vatAmount, 0);

    return await addInvoice({
      docType,
      date: sale.date,
      saleId: sale.id,
      saleNumber: sale.saleNumber,
      issuerName: 'EmprendeFlow Costa Rica S.A.',
      issuerTaxId: '3-101-789012',
      issuerEmail: 'facturacion@emprendeflow.cr',
      receiverName: sale.customerName || 'Cliente General',
      receiverTaxId: receiverTaxId || matchedCust?.taxId || '1-0000-0000',
      receiverEmail: receiverEmail || matchedCust?.email || 'cliente@correo.cr',
      paymentMethod: sale.paymentMethod === 'Crédito' ? 'Crédito' : sale.paymentMethod,
      saleType: sale.type,
      items: invoiceItems,
      subtotal: Number(subtotal.toFixed(2)),
      vatTotal: Number(vatTotal.toFixed(2)),
      total: sale.total,
      haciendaStatus: 'aceptada',
      notes: `Factura Electrónica emitida automáticamente para venta ${sale.saleNumber}`
    });
  };

  const resetToDefaultData = async () => {
    if (window.confirm('¿Está seguro de que desea reiniciar todos los datos a la configuración inicial de prueba en PostgreSQL?')) {
      try {
        await fetch('/api/db/reset', { method: 'POST' });
        await refreshData();
      } catch (err) {
        console.error('Error resetting database:', err);
      }
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        addCategory,
        deleteCategory,
        customers,
        suppliers,
        sales,
        receivablePayments,
        payables,
        payablePayments,
        expenses,
        invoices,
        activeTab,
        setActiveTab,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        dateRange,
        setDateRange,
        dbConnected,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addSale,
        addReceivablePayment,
        addPayable,
        addPayablePayment,
        addExpense,
        deleteExpense,
        addInvoice,
        updateInvoiceStatus,
        createInvoiceFromSale,
        resetToDefaultData,
        refreshData
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
