export type SaleType = 'contado' | 'credito';
export type DocumentType = 'Recibo de Venta' | 'Nota de Venta' | 'Factura Electrónica' | 'Tiquete Electrónico';
export type SaleStatus = 'completada' | 'pendiente' | 'parcial';
export type PayableStatus = 'pendiente' | 'parcial' | 'pagado';
export type ExpenseCategory = 'Servicios' | 'Mantenimiento' | 'Combustible' | 'Internet' | 'Otros';

export interface User {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'cajero' | 'supervisor' | string;
  createdAt?: string;
}

export interface Product {
  id: string;
  code: string;
  barcode?: string;         // Código de barras (EAN-13, UPC, Code128, etc.)
  name: string;
  category: string;
  costPrice: number;        // Precio Costo
  sellingPrice: number;     // Precio Venta Público
  marginAmount: number;     // Ganancia en $ (sellingPrice - costPrice)
  marginPercent: number;    // Margen % ((sellingPrice - costPrice) / costPrice * 100)
  stock: number;
  minStock: number;
  description?: string;
  supplierId?: string;
  unit: string;             // Unidades, kg, metros, etc.
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  phone2?: string;          // Teléfono Secundario / Adicional
  email?: string;
  address?: string;
  taxId?: string;           // Cédula / RUC / NIT
  creditLimit: number;      // Límite de Crédito
  currentDebt: number;      // Deuda Actual por Cobrar
  notes?: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
  taxId?: string;
  category?: string;
  currentBalance: number;   // Deuda Pendiente por Pagar
  notes?: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productCode: string;
  productName: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  subtotal: number;
  costTotal: number;
  profitTotal: number;
}

export type PaymentMethodOption = 'Efectivo' | 'SINPE Móvil' | 'Tarjeta' | 'Transferencia' | 'Crédito' | 'Otro';

export interface ReceivablePayment {
  id: string;
  saleId: string;
  customerId: string;
  date: string;
  amount: number;
  paymentMethod: 'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Otro';
  notes?: string;
}

export interface Sale {
  id: string;
  saleNumber: string;
  date: string;             // YYYY-MM-DD HH:mm
  type: SaleType;           // 'contado' | 'credito'
  customerId?: string;
  customerName?: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  costTotal: number;
  profitTotal: number;
  paymentMethod: 'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Crédito' | 'Otro';
  status: SaleStatus;
  paidAmount: number;       // Para crédito, cuánto se ha pagado hasta la fecha
  balanceDue: number;       // Cuánto falta por cobrar (total - paidAmount)
  creditTermDays?: number;  // Plazo de crédito en días (ej. 8, 15, 30, 60 días)
  downPayment?: number;     // Prima / Abono inicial al momento de facturar a crédito
  downPaymentMethod?: 'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Otro';
  dueDate?: string;         // Fecha de vencimiento para crédito
  taxRate?: number;         // Porcentaje de IVA (ej. 13%)
  taxTotal?: number;        // Monto de IVA en colones
  documentType?: DocumentType; // Factura Electrónica vs Tiquete Electrónico
  notes?: string;
}

export interface AccountPayable {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  description: string;
  date: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  status: PayableStatus;
  category?: string;
  notes?: string;
}

export interface PayablePayment {
  id: string;
  payableId: string;
  supplierId: string;
  date: string;
  amount: number;
  paymentMethod: 'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Otro';
  notes?: string;
}

export interface OperatingExpense {
  id: string;
  date: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  paymentMethod: 'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Otro';
  receiptNumber?: string;
  notes?: string;
}

export type ElectronicDocType = 'FE' | 'TE' | 'NC' | 'ND';
export type HaciendaStatus = 'aceptada' | 'pendiente' | 'rechazada';
export type VatRate = 13 | 4 | 2 | 1 | 0;

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  vatRate: VatRate;
  vatAmount: number;
  total: number;
}

export interface Invoice {
  id: string;
  consecutiveNumber: string;    // e.g. 00100001010000000001
  clave50Digits: string;         // e.g. 50622072600031017890120010000101000000000112345678
  docType: ElectronicDocType;    // FE: Factura Electrónica, TE: Tiquete Electrónico, NC: Nota de Crédito
  date: string;                  // YYYY-MM-DD HH:mm
  saleId?: string;               // VTA ID asociada
  saleNumber?: string;
  // Emisor
  issuerName: string;
  issuerTaxId: string;
  issuerEmail: string;
  // Receptor
  receiverName: string;
  receiverTaxId?: string;
  receiverEmail?: string;
  paymentMethod: 'Efectivo' | 'SINPE Móvil' | 'Transferencia' | 'Tarjeta' | 'Crédito' | 'Otro';
  saleType: SaleType;
  items: InvoiceItem[];
  subtotal: number;
  vatTotal: number;
  total: number;
  haciendaStatus: HaciendaStatus;
  notes?: string;
}

export interface DateRangeFilter {
  preset: 'hoy' | '7dias' | 'este_mes' | 'mes_anterior' | 'este_año' | 'todo' | 'personalizado';
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export type ActiveTab = 
  | 'dashboard'
  | 'inventory'
  | 'pos'
  | 'sales'
  | 'profit'
  | 'receivables'
  | 'payables'
  | 'suppliers'
  | 'customers';
