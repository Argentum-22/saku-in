export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category_id: string | null;
  note: string | null;
  occurred_on: string; // YYYY-MM-DD
  source: 'manual' | 'receipt';
  receipt_path: string | null;
  created_at: string;
  category: Pick<Category, 'id' | 'name' | 'icon'> | null;
}

/** Data yang diisi pengguna di form (manual maupun hasil review draf). */
export interface TransactionInput {
  type: TransactionType;
  amount: number;
  category_id: string | null;
  note: string;
  occurred_on: string;
}

export interface TransactionFilter {
  from?: string; // YYYY-MM-DD (inklusif)
  to?: string;
  categoryId?: string;
  type?: TransactionType;
}

export interface CategoryTotal {
  name: string;
  icon: string;
  total: number;
}

export interface Summary {
  income: number;
  expense: number;
  balance: number;
  expenseByCategory: CategoryTotal[];
}
