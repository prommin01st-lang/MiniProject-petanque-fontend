// (นี่คือ Type "Transaction" จาก .NET)
export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: 'Income' | 'Expense'; // 👈 (กำหนด Type ให้ชัดเจน)
  date: string; // (ISO String)
  userId: string;
}

// (นี่คือ Type "FinanceSummaryDto" จาก .NET)
export interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface PaginatedTransactions {
  items: Transaction[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export type FilterState = {
  type: string // 'Income', 'Expense', or '' (All)
  startDate: string // YYYY-MM-DD
  endDate: string // YYYY-MM-DD
}
