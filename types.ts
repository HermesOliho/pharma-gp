
export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  COMMERCIAL = 'COMMERCIAL'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stockQty: number;
  minThreshold: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'IN' | 'OUT';
  qty: number;
  createdAt: string;
}

export enum InvoiceStatus {
  DRAFT = 'Brouillon',
  SENT = 'Envoyé',
  PAID = 'Payé',
  UNPAID = 'Impayé'
}

export interface InvoiceItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  customerId: string;
  customerName: string;
  items: InvoiceItem[];
  total: number;
  status: InvoiceStatus;
  dueDate: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  method: 'CASH' | 'VIREMENT' | 'AUTRE';
  date: string;
}

export interface AppState {
  user: User | null;
  customers: Customer[];
  products: Product[];
  invoices: Invoice[];
  payments: Payment[];
  stockMovements: StockMovement[];
}
