import { Product, Customer, Supplier, Sale, AccountPayable, OperatingExpense, ReceivablePayment, PayablePayment, Invoice } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    code: 'PRD-001',
    barcode: '7441001234567',
    name: 'Café Orgánico Gourmet 500g',
    category: 'General',
    costPrice: 2800,
    sellingPrice: 5500,
    marginAmount: 2700,
    marginPercent: 96.43,
    stock: 45,
    minStock: 10,
    unit: 'Unidad',
    description: 'Café en grano tostado medio de altura de Tarrazú.',
    createdAt: '2026-06-01'
  },
  {
    id: 'prod-2',
    code: 'PRD-002',
    barcode: '7441001234574',
    name: 'Camiseta Algodón Premium S/M/L',
    category: 'Caballeros',
    costPrice: 4500,
    sellingPrice: 9800,
    marginAmount: 5300,
    marginPercent: 117.78,
    stock: 28,
    minStock: 15,
    unit: 'Unidad',
    description: 'Camiseta 100% algodón hilado en anillo.',
    createdAt: '2026-06-02'
  },
  {
    id: 'prod-3',
    code: 'PRD-003',
    barcode: '7441001234581',
    name: 'Kit Cuidado Facial Botánico',
    category: 'Damas',
    costPrice: 8000,
    sellingPrice: 18500,
    marginAmount: 10500,
    marginPercent: 131.25,
    stock: 8,
    minStock: 10,
    unit: 'Set',
    description: 'Incluye limpiador, tónico y crema hidratante.',
    createdAt: '2026-06-05'
  },
  {
    id: 'prod-4',
    code: 'PRD-004',
    name: 'Audífonos Bluetooth Sport',
    category: 'General',
    costPrice: 7500,
    sellingPrice: 16000,
    marginAmount: 8500,
    marginPercent: 113.33,
    stock: 19,
    minStock: 5,
    unit: 'Unidad',
    description: 'Inalámbricos con cancelación de ruido pasiva.',
    createdAt: '2026-06-10'
  },
  {
    id: 'prod-5',
    code: 'PRD-005',
    name: 'Miel de Abeja Pura 1L',
    category: 'General',
    costPrice: 3200,
    sellingPrice: 7000,
    marginAmount: 3800,
    marginPercent: 118.75,
    stock: 3,
    minStock: 8,
    unit: 'Frasco',
    description: 'Miel artesanal 100% pura de Guanacaste.',
    createdAt: '2026-06-12'
  },
  {
    id: 'prod-6',
    code: 'PRD-006',
    name: 'Termo Acero Inoxidable 750ml',
    category: 'General',
    costPrice: 4000,
    sellingPrice: 10500,
    marginAmount: 6500,
    marginPercent: 162.50,
    stock: 32,
    minStock: 10,
    unit: 'Unidad',
    description: 'Mantiene frío por 24h y caliente por 12h.',
    createdAt: '2026-06-15'
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'María Fernanda Gómez',
    phone: '+506 8812-3456',
    email: 'maria.gomez@email.cr',
    address: 'Av. Central #45, San José',
    taxId: '1-1234-0567',
    creditLimit: 150000,
    currentDebt: 41500,
    notes: 'Cliente preferencial, paga puntualmente sus cuotas.',
    createdAt: '2026-05-10'
  },
  {
    id: 'cust-2',
    name: 'Boutique La Elegancia S.A.',
    phone: '+506 2221-9080',
    email: 'compras@laelegancia.cr',
    address: 'Zona Comercial Norte, Local 12',
    taxId: '3-101-987654',
    creditLimit: 500000,
    currentDebt: 210000,
    notes: 'Compras al por mayor. Crédito a 30 días.',
    createdAt: '2026-05-15'
  },
  {
    id: 'cust-3',
    name: 'Carlos Alberto Rodríguez',
    phone: '+506 8765-4321',
    email: 'carlos.rodriguez@gmail.com',
    address: 'Residencial Los Laureles, Casa 8B',
    taxId: '1-0876-0543',
    creditLimit: 100000,
    currentDebt: 0,
    notes: 'Suele comprar al contado.',
    createdAt: '2026-06-01'
  },
  {
    id: 'cust-4',
    name: 'Restaurante El Gourmet',
    phone: '+506 2255-4433',
    email: 'proveeduria@elgourmet.cr',
    address: 'Paseo de los Estudiantes #102',
    taxId: '3-102-456789',
    creditLimit: 300000,
    currentDebt: 121500,
    notes: 'Pedido semanal de café y miel.',
    createdAt: '2026-06-10'
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'supp-1',
    name: 'Distribuidora Agrícola del Valle',
    contactPerson: 'Roberto Solís',
    phone: '+506 2440-1122',
    email: 'contacto@agricoladelvalle.cr',
    address: 'Zona Industrial Alajuela, Bodega 4',
    taxId: '3-101-112233',
    category: 'Insumos Alimentos',
    currentBalance: 140000,
    notes: 'Proveedor de café y miel.',
    createdAt: '2026-05-01'
  },
  {
    id: 'supp-2',
    name: 'Textiles & Confecciones S.A.',
    contactPerson: 'Lucía Méndez',
    phone: '+506 2233-4455',
    email: 'ventas@textilescr.com',
    address: 'Heredia Centro, Calle 5',
    taxId: '3-101-445566',
    category: 'Textil',
    currentBalance: 95000,
    notes: 'Entregas en 5 días hábiles.',
    createdAt: '2026-05-05'
  },
  {
    id: 'supp-3',
    name: 'Importadora Tecnológica Global',
    contactPerson: 'Kevin Chen',
    phone: '+506 2289-0011',
    email: 'ventas@tecno-global.cr',
    address: 'Pavas, San José, Edificio Tech',
    taxId: '3-101-778899',
    category: 'Electrónica y Hogar',
    currentBalance: 0,
    notes: 'Garantía de 12 meses en dispositivos.',
    createdAt: '2026-05-10'
  }
];

export const INITIAL_SALES: Sale[] = [
  {
    id: 'sale-101',
    saleNumber: 'VTA-00101',
    date: '2026-07-01 10:30',
    type: 'contado',
    customerName: 'Carlos Alberto Rodríguez',
    customerId: 'cust-3',
    items: [
      { productId: 'prod-1', productCode: 'PRD-001', productName: 'Café Orgánico Gourmet 500g', quantity: 2, unitCost: 2800, unitPrice: 5500, subtotal: 11000, costTotal: 5600, profitTotal: 5400 },
      { productId: 'prod-6', productCode: 'PRD-006', productName: 'Termo Acero Inoxidable 750ml', quantity: 1, unitCost: 4000, unitPrice: 10500, subtotal: 10500, costTotal: 4000, profitTotal: 6500 }
    ],
    subtotal: 21500,
    discount: 0,
    total: 21500,
    costTotal: 9600,
    profitTotal: 11900,
    paymentMethod: 'Efectivo',
    status: 'completada',
    paidAmount: 21500,
    balanceDue: 0
  },
  {
    id: 'sale-102',
    saleNumber: 'VTA-00102',
    date: '2026-07-05 14:15',
    type: 'credito',
    customerId: 'cust-1',
    customerName: 'María Fernanda Gómez',
    items: [
      { productId: 'prod-3', productCode: 'PRD-003', productName: 'Kit Cuidado Facial Botánico', quantity: 2, unitCost: 8000, unitPrice: 18500, subtotal: 37000, costTotal: 16000, profitTotal: 21000 },
      { productId: 'prod-2', productCode: 'PRD-002', productName: 'Camiseta Algodón Premium S/M/L', quantity: 2, unitCost: 4500, unitPrice: 9800, subtotal: 19600, costTotal: 9000, profitTotal: 10600 }
    ],
    subtotal: 56600,
    discount: 0,
    total: 56600,
    costTotal: 25000,
    profitTotal: 31600,
    paymentMethod: 'Crédito',
    status: 'parcial',
    paidAmount: 15100,
    balanceDue: 41500,
    dueDate: '2026-08-05',
    notes: 'Cliente abonó ₡15.100 el 10/07.'
  },
  {
    id: 'sale-103',
    saleNumber: 'VTA-00103',
    date: '2026-07-12 11:00',
    type: 'credito',
    customerId: 'cust-2',
    customerName: 'Boutique La Elegancia S.A.',
    items: [
      { productId: 'prod-2', productCode: 'PRD-002', productName: 'Camiseta Algodón Premium S/M/L', quantity: 20, unitCost: 4500, unitPrice: 9800, subtotal: 196000, costTotal: 90000, profitTotal: 106000 },
      { productId: 'prod-6', productCode: 'PRD-006', productName: 'Termo Acero Inoxidable 750ml', quantity: 10, unitCost: 4000, unitPrice: 10500, subtotal: 105000, costTotal: 40000, profitTotal: 65000 }
    ],
    subtotal: 301000,
    discount: 11000,
    total: 290000,
    costTotal: 130000,
    profitTotal: 160000,
    paymentMethod: 'Crédito',
    status: 'parcial',
    paidAmount: 80000,
    balanceDue: 210000,
    dueDate: '2026-08-12',
    notes: 'Descuento aplicado por volumen.'
  },
  {
    id: 'sale-104',
    saleNumber: 'VTA-00104',
    date: '2026-07-18 16:45',
    type: 'contado',
    customerName: 'Cliente General',
    items: [
      { productId: 'prod-4', productCode: 'PRD-004', productName: 'Audífonos Bluetooth Sport', quantity: 2, unitCost: 7500, unitPrice: 16000, subtotal: 32000, costTotal: 15000, profitTotal: 17000 },
      { productId: 'prod-5', productCode: 'PRD-005', productName: 'Miel de Abeja Pura 1L', quantity: 1, unitCost: 3200, unitPrice: 7000, subtotal: 7000, costTotal: 3200, profitTotal: 3800 }
    ],
    subtotal: 39000,
    discount: 0,
    total: 39000,
    costTotal: 18200,
    profitTotal: 20800,
    paymentMethod: 'Transferencia',
    status: 'completada',
    paidAmount: 39000,
    balanceDue: 0
  },
  {
    id: 'sale-105',
    saleNumber: 'VTA-00105',
    date: '2026-07-20 09:15',
    type: 'credito',
    customerId: 'cust-4',
    customerName: 'Restaurante El Gourmet',
    items: [
      { productId: 'prod-1', productCode: 'PRD-001', productName: 'Café Orgánico Gourmet 500g', quantity: 15, unitCost: 2800, unitPrice: 5500, subtotal: 82500, costTotal: 42000, profitTotal: 40500 },
      { productId: 'prod-5', productCode: 'PRD-005', productName: 'Miel de Abeja Pura 1L', quantity: 7, unitCost: 3200, unitPrice: 7000, subtotal: 49000, costTotal: 22400, profitTotal: 26600 }
    ],
    subtotal: 131500,
    discount: 10000,
    total: 121500,
    costTotal: 64400,
    profitTotal: 57100,
    paymentMethod: 'Crédito',
    status: 'pendiente',
    paidAmount: 0,
    balanceDue: 121500,
    dueDate: '2026-08-20',
    notes: 'Factura mensual insumos.'
  }
];

export const INITIAL_RECEIVABLE_PAYMENTS: ReceivablePayment[] = [
  {
    id: 'rec-pay-1',
    saleId: 'sale-102',
    customerId: 'cust-1',
    date: '2026-07-10 15:00',
    amount: 15100,
    paymentMethod: 'Transferencia',
    notes: 'Primer abono a venta VTA-00102'
  },
  {
    id: 'rec-pay-2',
    saleId: 'sale-103',
    customerId: 'cust-2',
    date: '2026-07-15 11:30',
    amount: 80000,
    paymentMethod: 'Transferencia',
    notes: 'Abono inicial VTA-00103'
  }
];

export const INITIAL_PAYABLES: AccountPayable[] = [
  {
    id: 'pay-1',
    invoiceNumber: 'FAC-PROV-901',
    supplierId: 'supp-1',
    supplierName: 'Distribuidora Agrícola del Valle',
    description: 'Compra de lotes de Café en grano y Miel artesanal',
    date: '2026-06-25',
    dueDate: '2026-07-25',
    totalAmount: 240000,
    paidAmount: 100000,
    balanceDue: 140000,
    status: 'parcial',
    category: 'Materia Prima / Inventario',
    notes: 'Abonados ₡100.000 el 05/07.'
  },
  {
    id: 'pay-2',
    invoiceNumber: 'FAC-PROV-442',
    supplierId: 'supp-2',
    supplierName: 'Textiles & Confecciones S.A.',
    description: 'Lote de 50 camisetas algodón',
    date: '2026-07-02',
    dueDate: '2026-08-02',
    totalAmount: 225000,
    paidAmount: 130000,
    balanceDue: 95000,
    status: 'parcial',
    category: 'Mercadería',
    notes: 'Abonado anticipo.'
  },
  {
    id: 'pay-3',
    invoiceNumber: 'FAC-PROV-118',
    supplierId: 'supp-3',
    supplierName: 'Importadora Tecnológica Global',
    description: 'Audífonos Bluetooth y termos de acero',
    date: '2026-07-10',
    dueDate: '2026-07-24',
    totalAmount: 180000,
    paidAmount: 180000,
    balanceDue: 0,
    status: 'pagado',
    category: 'Mercadería',
    notes: 'Pagado en totalidad el 15/07.'
  }
];

export const INITIAL_PAYABLE_PAYMENTS: PayablePayment[] = [
  {
    id: 'pay-log-1',
    payableId: 'pay-1',
    supplierId: 'supp-1',
    date: '2026-07-05',
    amount: 100000,
    paymentMethod: 'Transferencia',
    notes: 'Abono transferencia BAC'
  },
  {
    id: 'pay-log-2',
    payableId: 'pay-2',
    supplierId: 'supp-2',
    date: '2026-07-02',
    amount: 130000,
    paymentMethod: 'Transferencia',
    notes: 'Anticipo'
  },
  {
    id: 'pay-log-3',
    payableId: 'pay-3',
    supplierId: 'supp-3',
    date: '2026-07-15',
    amount: 180000,
    paymentMethod: 'Transferencia',
    notes: 'Cancelación total de factura'
  }
];

export const INITIAL_EXPENSES: OperatingExpense[] = [
  {
    id: 'exp-1',
    date: '2026-07-01',
    description: 'Servicio de Limpieza y Mantenimiento de Local',
    category: 'Mantenimiento',
    amount: 80000,
    paymentMethod: 'Transferencia',
    receiptNumber: 'REC-MANT-07',
    notes: 'Mantenimiento mensual del local.'
  },
  {
    id: 'exp-2',
    date: '2026-07-05',
    description: 'Servicios Públicos (Electricidad e Internet)',
    category: 'Servicios',
    amount: 45000,
    paymentMethod: 'Transferencia',
    receiptNumber: 'REC-SERV-07',
    notes: 'Luz y fibra óptica ICE/SUTEL.'
  },
  {
    id: 'exp-3',
    date: '2026-07-12',
    description: 'Suministros e Insumos de Oficina',
    category: 'Otros',
    amount: 25000,
    paymentMethod: 'Tarjeta',
    receiptNumber: 'INS-JUL-12',
    notes: 'Papelería e insumos.'
  },
  {
    id: 'exp-4',
    date: '2026-07-15',
    description: 'Mantenimiento de Sistema y Equipos POS',
    category: 'Mantenimiento',
    amount: 50000,
    paymentMethod: 'Transferencia',
    receiptNumber: 'MANT-EQU-JUL',
    notes: 'Soporte técnico y mantenimiento informático.'
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    consecutiveNumber: '00100001010000000001',
    clave50Digits: '50622072600010876054300100001010000000001198765432',
    docType: 'FE',
    date: '2026-07-01 10:30',
    saleId: 'sale-101',
    saleNumber: 'VTA-00101',
    issuerName: 'EmprendeFlow Costa Rica S.A.',
    issuerTaxId: '3-101-789012',
    issuerEmail: 'facturacion@emprendeflow.cr',
    receiverName: 'Carlos Alberto Rodríguez',
    receiverTaxId: '1-0876-0543',
    receiverEmail: 'carlos.rodriguez@gmail.com',
    paymentMethod: 'Efectivo',
    saleType: 'contado',
    items: [
      { id: 'ii-1', description: 'Café Orgánico Gourmet 500g', quantity: 2, unitPrice: 4867.26, subtotal: 9734.52, vatRate: 13, vatAmount: 1265.48, total: 11000 },
      { id: 'ii-2', description: 'Termo Acero Inoxidable 750ml', quantity: 1, unitPrice: 9292.04, subtotal: 9292.04, vatRate: 13, vatAmount: 1207.96, total: 10500 }
    ],
    subtotal: 19026.56,
    vatTotal: 2473.44,
    total: 21500,
    haciendaStatus: 'aceptada',
    notes: 'Comprobante electrónico aprobado por Ministerio de Hacienda CR.'
  },
  {
    id: 'inv-2',
    consecutiveNumber: '00100001010000000002',
    clave50Digits: '50622072600011234056700100001010000000002198765433',
    docType: 'FE',
    date: '2026-07-05 14:15',
    saleId: 'sale-102',
    saleNumber: 'VTA-00102',
    issuerName: 'EmprendeFlow Costa Rica S.A.',
    issuerTaxId: '3-101-789012',
    issuerEmail: 'facturacion@emprendeflow.cr',
    receiverName: 'María Fernanda Gómez',
    receiverTaxId: '1-1234-0567',
    receiverEmail: 'maria.gomez@email.cr',
    paymentMethod: 'Crédito',
    saleType: 'credito',
    items: [
      { id: 'ii-3', description: 'Kit Cuidado Facial Botánico', quantity: 2, unitPrice: 16371.68, subtotal: 32743.36, vatRate: 13, vatAmount: 4256.64, total: 37000 },
      { id: 'ii-4', description: 'Camiseta Algodón Premium S/M/L', quantity: 2, unitPrice: 8672.57, subtotal: 17345.14, vatRate: 13, vatAmount: 2254.86, total: 19600 }
    ],
    subtotal: 50088.50,
    vatTotal: 6511.50,
    total: 56600,
    haciendaStatus: 'aceptada',
    notes: 'Factura Electrónica a crédito 30 días.'
  },
  {
    id: 'inv-3',
    consecutiveNumber: '00100001040000000001',
    clave50Digits: '5062207260000000000000100001040000000001198765435',
    docType: 'TE',
    date: '2026-07-18 16:45',
    saleId: 'sale-104',
    saleNumber: 'VTA-00104',
    issuerName: 'EmprendeFlow Costa Rica S.A.',
    issuerTaxId: '3-101-789012',
    issuerEmail: 'facturacion@emprendeflow.cr',
    receiverName: 'Cliente General',
    paymentMethod: 'Transferencia',
    saleType: 'contado',
    items: [
      { id: 'ii-5', description: 'Audífonos Bluetooth Sport', quantity: 2, unitPrice: 14159.29, subtotal: 28318.58, vatRate: 13, vatAmount: 3681.42, total: 32000 },
      { id: 'ii-6', description: 'Miel de Abeja Pura 1L', quantity: 1, unitPrice: 6194.69, subtotal: 6194.69, vatRate: 13, vatAmount: 805.31, total: 7000 }
    ],
    subtotal: 34513.27,
    vatTotal: 4486.73,
    total: 39000,
    haciendaStatus: 'aceptada',
    notes: 'Tiquete Electrónico Consumidor Final.'
  }
];
