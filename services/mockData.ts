
import { UserRole, AppState } from '../types';

export const INITIAL_STATE: AppState = {
  user: null,
  customers: [],
  products: [],
  invoices: [],
  payments: [],
  stockMovements: []
};
