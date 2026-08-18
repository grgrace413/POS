import pg from 'pg';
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
} from './data/initialData.js';
import {
  Product,
  Customer,
  Supplier,
  Sale,
  ReceivablePayment,
  AccountPayable,
  PayablePayment,
  OperatingExpense,
  Invoice,
  User
} from './types.js';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:peFBhcdUGYEIjrSngMqDmziePDJdnQVM@trolley.proxy.rlwy.net:33343/railway';

export const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 5000
});

export async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Products table
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) PRIMARY KEY,
        code VARCHAR(64) NOT NULL,
        barcode VARCHAR(100),
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
        selling_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
        margin_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        margin_percent NUMERIC(8, 2) NOT NULL DEFAULT 0,
        stock INT NOT NULL DEFAULT 0,
        min_stock INT NOT NULL DEFAULT 5,
        unit VARCHAR(50) NOT NULL DEFAULT 'Unidad',
        description TEXT,
        created_at VARCHAR(50)
      );
    `);

    // Customers table
    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        phone_2 VARCHAR(50),
        email VARCHAR(255),
        address TEXT,
        tax_id VARCHAR(50),
        credit_limit NUMERIC(12, 2) NOT NULL DEFAULT 0,
        current_debt NUMERIC(12, 2) NOT NULL DEFAULT 0,
        notes TEXT,
        created_at VARCHAR(50)
      );
    `);

    // Suppliers table
    await client.query(`
      CREATE TABLE IF NOT EXISTS suppliers (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        contact_person VARCHAR(255),
        phone VARCHAR(50),
        email VARCHAR(255),
        address TEXT,
        tax_id VARCHAR(50),
        category VARCHAR(100),
        current_balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
        notes TEXT,
        created_at VARCHAR(50)
      );
    `);

    // Sales table
    await client.query(`
      CREATE TABLE IF NOT EXISTS sales (
        id VARCHAR(64) PRIMARY KEY,
        sale_number VARCHAR(64) NOT NULL,
        date VARCHAR(50) NOT NULL,
        type VARCHAR(20) NOT NULL,
        customer_id VARCHAR(64),
        customer_name VARCHAR(255),
        items JSONB NOT NULL DEFAULT '[]'::jsonb,
        subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
        discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        total NUMERIC(12, 2) NOT NULL DEFAULT 0,
        cost_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
        profit_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
        payment_method VARCHAR(50) NOT NULL,
        status VARCHAR(20) NOT NULL,
        paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        balance_due NUMERIC(12, 2) NOT NULL DEFAULT 0,
        credit_term_days INT DEFAULT 30,
        down_payment NUMERIC(12, 2) DEFAULT 0,
        down_payment_method VARCHAR(50),
        due_date VARCHAR(50),
        tax_rate NUMERIC(5, 2) DEFAULT 0,
        tax_total NUMERIC(12, 2) DEFAULT 0,
        document_type VARCHAR(50) DEFAULT 'Tiquete Electrónico',
        notes TEXT
      );
    `);

    // Ensure columns exist on existing tables
    await client.query(`
      ALTER TABLE products ADD COLUMN IF NOT EXISTS barcode VARCHAR(100);
      ALTER TABLE customers ADD COLUMN IF NOT EXISTS phone_2 VARCHAR(50);
      ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_term_days INT DEFAULT 30;
      ALTER TABLE sales ADD COLUMN IF NOT EXISTS down_payment NUMERIC(12, 2) DEFAULT 0;
      ALTER TABLE sales ADD COLUMN IF NOT EXISTS down_payment_method VARCHAR(50);
      ALTER TABLE sales ADD COLUMN IF NOT EXISTS tax_rate NUMERIC(5, 2) DEFAULT 0;
      ALTER TABLE sales ADD COLUMN IF NOT EXISTS tax_total NUMERIC(12, 2) DEFAULT 0;
      ALTER TABLE sales ADD COLUMN IF NOT EXISTS document_type VARCHAR(50) DEFAULT 'Tiquete Electrónico';
    `);

    // Receivable Payments
    await client.query(`
      CREATE TABLE IF NOT EXISTS receivable_payments (
        id VARCHAR(64) PRIMARY KEY,
        sale_id VARCHAR(64) NOT NULL,
        customer_id VARCHAR(64) NOT NULL,
        date VARCHAR(50) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        payment_method VARCHAR(50) NOT NULL,
        notes TEXT
      );
    `);

    // Account Payables
    await client.query(`
      CREATE TABLE IF NOT EXISTS account_payables (
        id VARCHAR(64) PRIMARY KEY,
        invoice_number VARCHAR(100) NOT NULL,
        supplier_id VARCHAR(64) NOT NULL,
        supplier_name VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        date VARCHAR(50) NOT NULL,
        due_date VARCHAR(50) NOT NULL,
        total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        balance_due NUMERIC(12, 2) NOT NULL DEFAULT 0,
        status VARCHAR(20) NOT NULL,
        category VARCHAR(100) NOT NULL,
        notes TEXT
      );
    `);

    // Payable Payments
    await client.query(`
      CREATE TABLE IF NOT EXISTS payable_payments (
        id VARCHAR(64) PRIMARY KEY,
        payable_id VARCHAR(64) NOT NULL,
        supplier_id VARCHAR(64) NOT NULL,
        date VARCHAR(50) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        payment_method VARCHAR(50) NOT NULL,
        notes TEXT
      );
    `);

    // Operating Expenses
    await client.query(`
      CREATE TABLE IF NOT EXISTS operating_expenses (
        id VARCHAR(64) PRIMARY KEY,
        date VARCHAR(50) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
        payment_method VARCHAR(50) NOT NULL,
        receipt_number VARCHAR(100),
        notes TEXT
      );
    `);

    // Invoices table
    await client.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id VARCHAR(64) PRIMARY KEY,
        consecutive_number VARCHAR(100) NOT NULL,
        clave_50_digits VARCHAR(100) NOT NULL,
        doc_type VARCHAR(20) NOT NULL,
        date VARCHAR(50) NOT NULL,
        sale_id VARCHAR(64),
        sale_number VARCHAR(64),
        issuer_name VARCHAR(255) NOT NULL,
        issuer_tax_id VARCHAR(50) NOT NULL,
        issuer_email VARCHAR(255) NOT NULL,
        receiver_name VARCHAR(255) NOT NULL,
        receiver_tax_id VARCHAR(50),
        receiver_email VARCHAR(255),
        payment_method VARCHAR(50) NOT NULL,
        sale_type VARCHAR(20) NOT NULL,
        items JSONB NOT NULL DEFAULT '[]'::jsonb,
        subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
        vat_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
        total NUMERIC(12, 2) NOT NULL DEFAULT 0,
        hacienda_status VARCHAR(20) NOT NULL,
        notes TEXT
      );
    `);

    // Categories table
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL
      );
    `);

    // Users table for Authentication
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'admin',
        created_at VARCHAR(50)
      );
    `);

    // Ensure default admin user exists
    await client.query(`
      INSERT INTO users (id, username, password, name, role, created_at)
      VALUES ('usr-admin', 'admin', 'admin', 'Administrador General', 'admin', '2026-01-01 00:00')
      ON CONFLICT (username) DO NOTHING;
    `);

    // Ensure default categories exist
    const defaultCats = ['General', 'Caballeros', 'Damas', 'Hogar'];
    for (const c of defaultCats) {
      await client.query(
        `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
        [c]
      );
    }

    await client.query('COMMIT');

    // Seed sample demo data only if explicitly requested via environment variable
    if (process.env.SEED_SAMPLE_DATA === 'true') {
      const { rows } = await client.query('SELECT COUNT(*) as count FROM products');
      if (parseInt(rows[0].count, 10) === 0) {
        console.log('SEED_SAMPLE_DATA is enabled. Seeding demo products, sales, and contacts...');
        await seedDatabase(client);
      }
    } else {
      console.log('Production mode: Database ready and clean (only Admin user and basic categories initialized).');
    }
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error initializing PostgreSQL schema:', err);
    throw err;
  } finally {
    client.release();
  }
}

async function seedDatabase(client: pg.PoolClient) {
  for (const p of INITIAL_PRODUCTS) {
    await client.query(
      `INSERT INTO products (id, code, barcode, name, category, cost_price, selling_price, margin_amount, margin_percent, stock, min_stock, unit, description, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       ON CONFLICT (id) DO NOTHING`,
      [p.id, p.code, p.barcode || '', p.name, p.category, p.costPrice, p.sellingPrice, p.marginAmount, p.marginPercent, p.stock, p.minStock, p.unit, p.description || '', p.createdAt]
    );
  }

  for (const c of INITIAL_CUSTOMERS) {
    await client.query(
      `INSERT INTO customers (id, name, phone, email, address, tax_id, credit_limit, current_debt, notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO NOTHING`,
      [c.id, c.name, c.phone || '', c.email || '', c.address || '', c.taxId || '', c.creditLimit, c.currentDebt, c.notes || '', c.createdAt]
    );
  }

  for (const s of INITIAL_SUPPLIERS) {
    await client.query(
      `INSERT INTO suppliers (id, name, contact_person, phone, email, address, tax_id, category, current_balance, notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO NOTHING`,
      [s.id, s.name, s.contactPerson || '', s.phone || '', s.email || '', s.address || '', s.taxId || '', s.category, s.currentBalance, s.notes || '', s.createdAt]
    );
  }

  for (const sale of INITIAL_SALES) {
    await client.query(
      `INSERT INTO sales (id, sale_number, date, type, customer_id, customer_name, items, subtotal, discount, total, cost_total, profit_total, payment_method, status, paid_amount, balance_due, due_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
       ON CONFLICT (id) DO NOTHING`,
      [
        sale.id, sale.saleNumber, sale.date, sale.type, sale.customerId || null, sale.customerName || '',
        JSON.stringify(sale.items), sale.subtotal, sale.discount, sale.total, sale.costTotal, sale.profitTotal,
        sale.paymentMethod, sale.status, sale.paidAmount, sale.balanceDue, sale.dueDate || null, sale.notes || ''
      ]
    );
  }

  for (const rp of INITIAL_RECEIVABLE_PAYMENTS) {
    await client.query(
      `INSERT INTO receivable_payments (id, sale_id, customer_id, date, amount, payment_method, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING`,
      [rp.id, rp.saleId, rp.customerId, rp.date, rp.amount, rp.paymentMethod, rp.notes || '']
    );
  }

  for (const ap of INITIAL_PAYABLES) {
    await client.query(
      `INSERT INTO account_payables (id, invoice_number, supplier_id, supplier_name, description, date, due_date, total_amount, paid_amount, balance_due, status, category, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (id) DO NOTHING`,
      [ap.id, ap.invoiceNumber, ap.supplierId, ap.supplierName, ap.description, ap.date, ap.dueDate, ap.totalAmount, ap.paidAmount, ap.balanceDue, ap.status, ap.category, ap.notes || '']
    );
  }

  for (const pp of INITIAL_PAYABLE_PAYMENTS) {
    await client.query(
      `INSERT INTO payable_payments (id, payable_id, supplier_id, date, amount, payment_method, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING`,
      [pp.id, pp.payableId, pp.supplierId, pp.date, pp.amount, pp.paymentMethod, pp.notes || '']
    );
  }

  for (const exp of INITIAL_EXPENSES) {
    await client.query(
      `INSERT INTO operating_expenses (id, date, description, category, amount, payment_method, receipt_number, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO NOTHING`,
      [exp.id, exp.date, exp.description, exp.category, exp.amount, exp.paymentMethod, exp.receiptNumber || '', exp.notes || '']
    );
  }

  for (const inv of INITIAL_INVOICES) {
    await client.query(
      `INSERT INTO invoices (id, consecutive_number, clave_50_digits, doc_type, date, sale_id, sale_number, issuer_name, issuer_tax_id, issuer_email, receiver_name, receiver_tax_id, receiver_email, payment_method, sale_type, items, subtotal, vat_total, total, hacienda_status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
       ON CONFLICT (id) DO NOTHING`,
      [
        inv.id, inv.consecutiveNumber, inv.clave50Digits, inv.docType, inv.date, inv.saleId || null, inv.saleNumber || null,
        inv.issuerName, inv.issuerTaxId, inv.issuerEmail, inv.receiverName, inv.receiverTaxId || '', inv.receiverEmail || '',
        inv.paymentMethod, inv.saleType, JSON.stringify(inv.items), inv.subtotal, inv.vatTotal, inv.total,
        inv.haciendaStatus, inv.notes || ''
      ]
    );
  }

  const defaultCats = ['General', 'Caballeros', 'Damas', 'Hogar'];
  for (const c of defaultCats) {
    await client.query(
      `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
      [c]
    );
  }

  console.log('Seeding completed successfully!');
}

// Data Mapper Functions
export async function getAllData() {
  try {
    const [
      productsRes,
      customersRes,
      suppliersRes,
      salesRes,
      receivablePaymentsRes,
      payablesRes,
      payablePaymentsRes,
      expensesRes,
      invoicesRes,
      categoriesRes
    ] = await Promise.all([
      pool.query('SELECT * FROM products ORDER BY created_at DESC'),
      pool.query('SELECT * FROM customers ORDER BY created_at DESC'),
      pool.query('SELECT * FROM suppliers ORDER BY created_at DESC'),
      pool.query('SELECT * FROM sales ORDER BY date DESC'),
      pool.query('SELECT * FROM receivable_payments ORDER BY date DESC'),
      pool.query('SELECT * FROM account_payables ORDER BY date DESC'),
      pool.query('SELECT * FROM payable_payments ORDER BY date DESC'),
      pool.query('SELECT * FROM operating_expenses ORDER BY date DESC'),
      pool.query('SELECT * FROM invoices ORDER BY date DESC'),
      pool.query('SELECT name FROM categories ORDER BY id ASC')
    ]);

    const products: Product[] = productsRes.rows.map(r => ({
      id: r.id,
      code: r.code,
      barcode: r.barcode || undefined,
      name: r.name,
      category: r.category,
      costPrice: Number(r.cost_price),
      sellingPrice: Number(r.selling_price),
      marginAmount: Number(r.margin_amount),
      marginPercent: Number(r.margin_percent),
      stock: r.stock,
      minStock: r.min_stock,
      unit: r.unit,
      description: r.description,
      createdAt: r.created_at
    }));

    const customers: Customer[] = customersRes.rows.map(r => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      phone2: r.phone_2 || undefined,
      email: r.email,
      address: r.address,
      taxId: r.tax_id,
      creditLimit: Number(r.credit_limit),
      currentDebt: Number(r.current_debt),
      notes: r.notes,
      createdAt: r.created_at
    }));

    const suppliers: Supplier[] = suppliersRes.rows.map(r => ({
      id: r.id,
      name: r.name,
      contactPerson: r.contact_person,
      phone: r.phone,
      email: r.email,
      address: r.address,
      taxId: r.tax_id,
      category: r.category,
      currentBalance: Number(r.current_balance),
      notes: r.notes,
      createdAt: r.created_at
    }));

    const sales: Sale[] = salesRes.rows.map(r => ({
      id: r.id,
      saleNumber: r.sale_number,
      date: r.date,
      type: r.type,
      customerId: r.customer_id,
      customerName: r.customer_name,
      items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items,
      subtotal: Number(r.subtotal),
      discount: Number(r.discount),
      total: Number(r.total),
      costTotal: Number(r.cost_total),
      profitTotal: Number(r.profit_total),
      paymentMethod: r.payment_method,
      status: r.status,
      paidAmount: Number(r.paid_amount),
      balanceDue: Number(r.balance_due),
      creditTermDays: r.credit_term_days ? Number(r.credit_term_days) : undefined,
      downPayment: r.down_payment ? Number(r.down_payment) : undefined,
      downPaymentMethod: r.down_payment_method || undefined,
      dueDate: r.due_date,
      taxRate: r.tax_rate ? Number(r.tax_rate) : undefined,
      taxTotal: r.tax_total ? Number(r.tax_total) : undefined,
      documentType: (r.document_type as any) || 'Tiquete Electrónico',
      notes: r.notes
    }));

    const receivablePayments: ReceivablePayment[] = receivablePaymentsRes.rows.map(r => ({
      id: r.id,
      saleId: r.sale_id,
      customerId: r.customer_id,
      date: r.date,
      amount: Number(r.amount),
      paymentMethod: r.payment_method,
      notes: r.notes
    }));

    const payables: AccountPayable[] = payablesRes.rows.map(r => ({
      id: r.id,
      invoiceNumber: r.invoice_number,
      supplierId: r.supplier_id,
      supplierName: r.supplier_name,
      description: r.description,
      date: r.date,
      dueDate: r.due_date,
      totalAmount: Number(r.total_amount),
      paidAmount: Number(r.paid_amount),
      balanceDue: Number(r.balance_due),
      status: r.status,
      category: r.category,
      notes: r.notes
    }));

    const payablePayments: PayablePayment[] = payablePaymentsRes.rows.map(r => ({
      id: r.id,
      payableId: r.payable_id,
      supplierId: r.supplier_id,
      date: r.date,
      amount: Number(r.amount),
      paymentMethod: r.payment_method,
      notes: r.notes
    }));

    const expenses: OperatingExpense[] = expensesRes.rows.map(r => ({
      id: r.id,
      date: r.date,
      description: r.description,
      category: r.category,
      amount: Number(r.amount),
      paymentMethod: r.payment_method,
      receiptNumber: r.receipt_number,
      notes: r.notes
    }));

    const invoices: Invoice[] = invoicesRes.rows.map(r => ({
      id: r.id,
      consecutiveNumber: r.consecutive_number,
      clave50Digits: r.clave_50_digits,
      docType: r.doc_type,
      date: r.date,
      saleId: r.sale_id,
      saleNumber: r.sale_number,
      issuerName: r.issuer_name,
      issuerTaxId: r.issuer_tax_id,
      issuerEmail: r.issuer_email,
      receiverName: r.receiver_name,
      receiverTaxId: r.receiver_tax_id,
      receiverEmail: r.receiver_email,
      paymentMethod: r.payment_method,
      saleType: r.sale_type,
      items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items,
      subtotal: Number(r.subtotal),
      vatTotal: Number(r.vat_total),
      total: Number(r.total),
      haciendaStatus: r.hacienda_status,
      notes: r.notes
    }));

    const dbCategories: string[] = categoriesRes.rows.map(r => r.name);

    return {
      products,
      categories: dbCategories,
      customers,
      suppliers,
      sales,
      receivablePayments,
      payables,
      payablePayments,
      expenses,
      invoices
    };
  } catch (err: any) {
    console.warn('Database query failed or connection lost, returning initial fallback data:', err?.message || err);
    return {
      products: INITIAL_PRODUCTS,
      categories: ['General', 'Caballeros', 'Damas', 'Calzado', 'Electrónica', 'Accesorios', 'Abarrotes', 'Bebidas'],
      customers: INITIAL_CUSTOMERS,
      suppliers: INITIAL_SUPPLIERS,
      sales: INITIAL_SALES,
      receivablePayments: INITIAL_RECEIVABLE_PAYMENTS,
      payables: INITIAL_PAYABLES,
      payablePayments: INITIAL_PAYABLE_PAYMENTS,
      expenses: INITIAL_EXPENSES,
      invoices: INITIAL_INVOICES
    };
  }
}

export async function addCategoryDb(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  await pool.query(
    'INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
    [trimmed]
  );
}

export async function deleteCategoryDb(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  await pool.query('DELETE FROM categories WHERE LOWER(name) = LOWER($1)', [trimmed]);
  await pool.query("UPDATE products SET category = 'General' WHERE LOWER(category) = LOWER($1)", [trimmed]);
}

export async function authenticateUserDb(username: string, password: string): Promise<User | null> {
  try {
    const res = await pool.query(
      'SELECT id, username, name, role, created_at FROM users WHERE LOWER(username) = LOWER($1) AND password = $2',
      [username.trim(), password]
    );
    if (res.rows.length > 0) {
      const r = res.rows[0];
      return {
        id: r.id,
        username: r.username,
        name: r.name,
        role: r.role,
        createdAt: r.created_at
      };
    }
    return null;
  } catch (err) {
    console.error('Error authenticating user in DB, checking local fallback:', err);
    // Fallback if DB connection issues happen
    if (username.trim().toLowerCase() === 'admin' && password === 'admin') {
      return {
        id: 'usr-admin',
        username: 'admin',
        name: 'Administrador General',
        role: 'admin',
        createdAt: '2026-01-01 00:00'
      };
    }
    return null;
  }
}

export async function getUsersDb(): Promise<User[]> {
  try {
    const res = await pool.query('SELECT id, username, name, role, created_at FROM users ORDER BY created_at ASC');
    return res.rows.map(r => ({
      id: r.id,
      username: r.username,
      name: r.name,
      role: r.role,
      createdAt: r.created_at
    }));
  } catch (err) {
    console.error('Error fetching users from DB:', err);
    return [
      {
        id: 'usr-admin',
        username: 'admin',
        name: 'Administrador General',
        role: 'admin',
        createdAt: '2026-01-01 00:00'
      }
    ];
  }
}

export async function createUserDb(user: { id: string; username: string; password: string; name: string; role: string; createdAt: string }) {
  await pool.query(
    `INSERT INTO users (id, username, password, name, role, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password, name = EXCLUDED.name, role = EXCLUDED.role`,
    [user.id, user.username, user.password, user.name, user.role, user.createdAt]
  );
}
