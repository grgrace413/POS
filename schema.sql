-- ==========================================================
-- PIRINITA POS & Financial Management - PostgreSQL Production Schema
-- ==========================================================

-- 1. Tabla de Productos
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

-- 2. Tabla de Clientes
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

-- 3. Tabla de Proveedores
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

-- 4. Tabla de Ventas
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

-- 5. Tabla de Abonos / Pagos de Cuentas por Cobrar
CREATE TABLE IF NOT EXISTS receivable_payments (
  id VARCHAR(64) PRIMARY KEY,
  sale_id VARCHAR(64) NOT NULL,
  customer_id VARCHAR(64) NOT NULL,
  date VARCHAR(50) NOT NULL,
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  payment_method VARCHAR(50) NOT NULL,
  notes TEXT
);

-- 6. Tabla de Cuentas por Pagar a Proveedores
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

-- 7. Tabla de Abonos / Pagos a Proveedores
CREATE TABLE IF NOT EXISTS payable_payments (
  id VARCHAR(64) PRIMARY KEY,
  payable_id VARCHAR(64) NOT NULL,
  supplier_id VARCHAR(64) NOT NULL,
  date VARCHAR(50) NOT NULL,
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  payment_method VARCHAR(50) NOT NULL,
  notes TEXT
);

-- 8. Tabla de Gastos Operativos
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

-- 9. Tabla de Facturación Electrónica (Hacienda Costa Rica)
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

-- 10. Tabla de Categorías
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

-- 11. Tabla de Usuarios del Sistema
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at VARCHAR(50)
);

-- 12. Categorías Iniciales por Defecto
INSERT INTO categories (name) VALUES 
  ('General'),
  ('Caballeros'),
  ('Damas'),
  ('Hogar')
ON CONFLICT (name) DO NOTHING;

-- 13. Usuario Administrador Inicial
INSERT INTO users (id, username, password, name, role, created_at)
VALUES ('usr-admin', 'admin', 'admin', 'Administrador General', 'admin', '2026-01-01 00:00')
ON CONFLICT (username) DO NOTHING;
