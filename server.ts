import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { pool, initDatabase, getAllData, addCategoryDb, deleteCategoryDb, authenticateUserDb, getUsersDb, createUserDb } from './src/db.js';

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // Non-blocking database initialization in background
  initDatabase().catch(err => {
    console.error('Database schema initialization error (app remains functional):', err.message || err);
  });

  // API Endpoints
  // Authentication
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ success: false, error: 'Usuario y contraseña requeridos' });
      }
      const user = await authenticateUserDb(username, password);
      if (!user) {
        return res.status(401).json({ success: false, error: 'Usuario o contraseña incorrectos' });
      }
      res.json({ success: true, user });
    } catch (err: any) {
      console.error('Login error:', err);
      res.status(500).json({ success: false, error: 'Error del servidor al procesar inicio de sesión' });
    }
  });

  app.get('/api/auth/users', async (req, res) => {
    try {
      const users = await getUsersDb();
      res.json({ success: true, users });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/auth/users', async (req, res) => {
    try {
      const { id, username, password, name, role } = req.body;
      if (!username || !password || !name) {
        return res.status(400).json({ success: false, error: 'Campos requeridos incompletos' });
      }
      const newUser = {
        id: id || `usr-${Date.now()}`,
        username,
        password,
        name,
        role: role || 'admin',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      };
      await createUserDb(newUser);
      res.json({ success: true, user: { id: newUser.id, username: newUser.username, name: newUser.name, role: newUser.role, createdAt: newUser.createdAt } });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/health', async (req, res) => {
    try {
      const dbRes = await pool.query('SELECT NOW() as now, version() as version;');
      res.json({
        status: 'ok',
        database: 'connected (PostgreSQL on Railway)',
        serverTime: dbRes.rows[0].now,
        pgVersion: dbRes.rows[0].version
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', database: 'failed', error: err.message });
    }
  });

  // Get all CRM/ERP data
  app.get('/api/data', async (req, res) => {
    try {
      const data = await getAllData();
      res.json(data);
    } catch (err: any) {
      console.error('Error fetching data:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // Products CRUD
  app.post('/api/products', async (req, res) => {
    try {
      const p = req.body;
      await pool.query(
        `INSERT INTO products (id, code, barcode, name, category, cost_price, selling_price, margin_amount, margin_percent, stock, min_stock, unit, description, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [p.id, p.code, p.barcode || '', p.name, p.category, p.costPrice, p.sellingPrice, p.marginAmount, p.marginPercent, p.stock, p.minStock, p.unit, p.description || '', p.createdAt]
      );
      res.json({ success: true, product: p });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/products/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const p = req.body;
      await pool.query(
        `UPDATE products SET
         code = $1, barcode = $2, name = $3, category = $4, cost_price = $5, selling_price = $6,
         margin_amount = $7, margin_percent = $8, stock = $9, min_stock = $10, unit = $11, description = $12
         WHERE id = $13`,
        [p.code, p.barcode || '', p.name, p.category, p.costPrice, p.sellingPrice, p.marginAmount, p.marginPercent, p.stock, p.minStock, p.unit, p.description || '', id]
      );
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/products/:id', async (req, res) => {
    try {
      await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Categories CRUD
  app.post('/api/categories', async (req, res) => {
    try {
      const { name } = req.body;
      if (!name) return res.status(400).json({ error: 'Name is required' });
      await addCategoryDb(name);
      res.json({ success: true, name });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/categories/:name', async (req, res) => {
    try {
      const name = req.params.name;
      await deleteCategoryDb(name);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Customers CRUD
  app.post('/api/customers', async (req, res) => {
    try {
      const c = req.body;
      await pool.query(
        `INSERT INTO customers (id, name, phone, phone_2, email, address, tax_id, credit_limit, current_debt, notes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [c.id, c.name, c.phone || '', c.phone2 || '', c.email || '', c.address || '', c.taxId || '', c.creditLimit, c.currentDebt || 0, c.notes || '', c.createdAt]
      );
      res.json({ success: true, customer: c });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/customers/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const c = req.body;
      await pool.query(
        `UPDATE customers SET
         name = $1, phone = $2, phone_2 = $3, email = $4, address = $5, tax_id = $6, credit_limit = $7, notes = $8
         WHERE id = $9`,
        [c.name, c.phone || '', c.phone2 || '', c.email || '', c.address || '', c.taxId || '', c.creditLimit, c.notes || '', id]
      );
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/customers/:id', async (req, res) => {
    try {
      await pool.query('DELETE FROM customers WHERE id = $1', [req.params.id]);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Suppliers CRUD
  app.post('/api/suppliers', async (req, res) => {
    try {
      const s = req.body;
      await pool.query(
        `INSERT INTO suppliers (id, name, contact_person, phone, email, address, tax_id, category, current_balance, notes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [s.id, s.name, s.contactPerson || '', s.phone || '', s.email || '', s.address || '', s.taxId || '', s.category, s.currentBalance || 0, s.notes || '', s.createdAt]
      );
      res.json({ success: true, supplier: s });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/suppliers/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const s = req.body;
      await pool.query(
        `UPDATE suppliers SET
         name = $1, contact_person = $2, phone = $3, email = $4, address = $5, tax_id = $6, category = $7, notes = $8
         WHERE id = $9`,
        [s.name, s.contactPerson || '', s.phone || '', s.email || '', s.address || '', s.taxId || '', s.category, s.notes || '', id]
      );
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/suppliers/:id', async (req, res) => {
    try {
      await pool.query('DELETE FROM suppliers WHERE id = $1', [req.params.id]);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Sales
  app.post('/api/sales', async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const sale = req.body;

      // Insert sale
      await client.query(
        `INSERT INTO sales (id, sale_number, date, type, customer_id, customer_name, items, subtotal, discount, total, cost_total, profit_total, payment_method, status, paid_amount, balance_due, credit_term_days, down_payment, down_payment_method, due_date, tax_rate, tax_total, document_type, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)`,
        [
          sale.id, sale.saleNumber, sale.date, sale.type, sale.customerId || null, sale.customerName || '',
          JSON.stringify(sale.items), sale.subtotal, sale.discount, sale.total, sale.costTotal, sale.profitTotal,
          sale.paymentMethod, sale.status, sale.paidAmount, sale.balanceDue,
          sale.creditTermDays || 30, sale.downPayment || 0, sale.downPaymentMethod || null,
          sale.dueDate || null, sale.taxRate || 0, sale.taxTotal || 0, sale.documentType || 'Tiquete Electrónico', sale.notes || ''
        ]
      );

      // Decrement product stock
      for (const item of sale.items) {
        await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [item.quantity, item.productId]);
      }

      // If credit sale with initial down payment, insert into receivable_payments
      if (sale.type === 'credito' && sale.downPayment && sale.downPayment > 0) {
        await client.query(
          `INSERT INTO receivable_payments (id, sale_id, customer_id, date, amount, payment_method, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO NOTHING`,
          [
            'rec-pay-init-' + sale.id,
            sale.id,
            sale.customerId || '',
            sale.date,
            sale.downPayment,
            sale.downPaymentMethod || 'Efectivo',
            'Abono inicial al momento de facturar'
          ]
        );
      }

      // If credit sale, increment customer debt by balanceDue (net remaining balance)
      if (sale.type === 'credito' && sale.customerId && sale.balanceDue > 0) {
        await client.query('UPDATE customers SET current_debt = current_debt + $1 WHERE id = $2', [sale.balanceDue, sale.customerId]);
      }

      await client.query('COMMIT');
      res.json({ success: true, sale });
    } catch (err: any) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
  });

  // Receivable Payments
  app.post('/api/receivable-payments', async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const p = req.body;

      await client.query(
        `INSERT INTO receivable_payments (id, sale_id, customer_id, date, amount, payment_method, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [p.id, p.saleId, p.customerId, p.date, p.amount, p.paymentMethod, p.notes || '']
      );

      // Update sale paid_amount, balance_due, status
      const saleRes = await client.query('SELECT total, paid_amount FROM sales WHERE id = $1', [p.saleId]);
      if (saleRes.rows.length > 0) {
        const total = Number(saleRes.rows[0].total);
        const newPaid = Number(saleRes.rows[0].paid_amount) + p.amount;
        const newBalance = Math.max(0, total - newPaid);
        const newStatus = newBalance === 0 ? 'pagada' : 'parcial';

        await client.query(
          'UPDATE sales SET paid_amount = $1, balance_due = $2, status = $3 WHERE id = $4',
          [newPaid, newBalance, newStatus, p.saleId]
        );
      }

      // Decrease customer current_debt
      if (p.customerId) {
        await client.query('UPDATE customers SET current_debt = GREATEST(0, current_debt - $1) WHERE id = $2', [p.amount, p.customerId]);
      }

      await client.query('COMMIT');
      res.json({ success: true, payment: p });
    } catch (err: any) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
  });

  // Account Payables
  app.post('/api/payables', async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const ap = req.body;

      await client.query(
        `INSERT INTO account_payables (id, invoice_number, supplier_id, supplier_name, description, date, due_date, total_amount, paid_amount, balance_due, status, category, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [ap.id, ap.invoiceNumber, ap.supplierId, ap.supplierName, ap.description, ap.date, ap.dueDate, ap.totalAmount, ap.paidAmount || 0, ap.balanceDue, ap.status, ap.category, ap.notes || '']
      );

      // Increase supplier balance
      if (ap.supplierId) {
        await client.query('UPDATE suppliers SET current_balance = current_balance + $1 WHERE id = $2', [ap.balanceDue, ap.supplierId]);
      }

      await client.query('COMMIT');
      res.json({ success: true, payable: ap });
    } catch (err: any) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
  });

  // Payable Payments
  app.post('/api/payable-payments', async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const pp = req.body;

      await client.query(
        `INSERT INTO payable_payments (id, payable_id, supplier_id, date, amount, payment_method, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [pp.id, pp.payableId, pp.supplierId, pp.date, pp.amount, pp.paymentMethod, pp.notes || '']
      );

      // Update payable balance_due, paid_amount, status
      const apRes = await client.query('SELECT total_amount, paid_amount FROM account_payables WHERE id = $1', [pp.payableId]);
      if (apRes.rows.length > 0) {
        const total = Number(apRes.rows[0].total_amount);
        const newPaid = Number(apRes.rows[0].paid_amount) + pp.amount;
        const newBalance = Math.max(0, total - newPaid);
        const newStatus = newBalance === 0 ? 'pagada' : 'parcial';

        await client.query(
          'UPDATE account_payables SET paid_amount = $1, balance_due = $2, status = $3 WHERE id = $4',
          [newPaid, newBalance, newStatus, pp.payableId]
        );
      }

      // Decrease supplier balance
      if (pp.supplierId) {
        await client.query('UPDATE suppliers SET current_balance = GREATEST(0, current_balance - $1) WHERE id = $2', [pp.amount, pp.supplierId]);
      }

      await client.query('COMMIT');
      res.json({ success: true, payment: pp });
    } catch (err: any) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
  });

  // Operating Expenses
  app.post('/api/expenses', async (req, res) => {
    try {
      const exp = req.body;
      await pool.query(
        `INSERT INTO operating_expenses (id, date, description, category, amount, payment_method, receipt_number, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [exp.id, exp.date, exp.description, exp.category, exp.amount, exp.paymentMethod, exp.receiptNumber || '', exp.notes || '']
      );
      res.json({ success: true, expense: exp });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/expenses/:id', async (req, res) => {
    try {
      await pool.query('DELETE FROM operating_expenses WHERE id = $1', [req.params.id]);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Invoices
  app.post('/api/invoices', async (req, res) => {
    try {
      const inv = req.body;
      await pool.query(
        `INSERT INTO invoices (id, consecutive_number, clave_50_digits, doc_type, date, sale_id, sale_number, issuer_name, issuer_tax_id, issuer_email, receiver_name, receiver_tax_id, receiver_email, payment_method, sale_type, items, subtotal, vat_total, total, hacienda_status, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
        [
          inv.id, inv.consecutiveNumber, inv.clave50Digits, inv.docType, inv.date, inv.saleId || null, inv.saleNumber || null,
          inv.issuerName, inv.issuerTaxId, inv.issuerEmail, inv.receiverName, inv.receiverTaxId || '', inv.receiverEmail || '',
          inv.paymentMethod, inv.saleType, JSON.stringify(inv.items), inv.subtotal, inv.vatTotal, inv.total,
          inv.haciendaStatus, inv.notes || ''
        ]
      );
      res.json({ success: true, invoice: inv });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/invoices/:id/status', async (req, res) => {
    try {
      const { status } = req.body;
      await pool.query('UPDATE invoices SET hacienda_status = $1 WHERE id = $2', [status, req.params.id]);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Reset database to initial default data
  app.post('/api/db/reset', async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('TRUNCATE products, customers, suppliers, sales, receivable_payments, account_payables, payable_payments, operating_expenses, invoices CASCADE');
      await client.query('COMMIT');
      await initDatabase();
      res.json({ success: true, message: 'Database reset and re-seeded successfully' });
    } catch (err: any) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
  });

  // Vite middleware for dev / static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
