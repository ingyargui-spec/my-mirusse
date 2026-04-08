export interface Account {
  id: string;
  name: string;
  balance: number;
}

export interface Category {
  id: string;
  name: string;
  monthly_limit: number;
}

export interface Transaction {
  id: string;
  amount: number;
  category_id: string;
  category_name?: string;
  date: string;
  account_id: string;
  description: string;
  type: 'expense' | 'income';
}

export interface Transfer {
  id: string;
  from_account_id: string;
  to_account_id: string;
  amount: number;
  date: string;
}

export interface Saving {
  id: string;
  name: string;
  goal: number;
  current: number;
}

export const api = {
  getAccounts: () => fetch("/api/accounts").then(res => res.json()),
  addAccount: (account: Omit<Account, "id">) => fetch("/api/accounts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(account),
  }).then(res => res.json()),
  updateAccount: (id: string, account: Omit<Account, "id">) => fetch(`/api/accounts/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(account),
  }).then(res => res.json()),
  deleteAccount: (id: string) => fetch(`/api/accounts/${id}`, { method: "DELETE" }).then(res => res.json()),

  getCategories: () => fetch("/api/categories").then(res => res.json()),
  addCategory: (category: Omit<Category, "id">) => fetch("/api/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(category),
  }).then(res => res.json()),
  updateCategory: (id: string, category: Omit<Category, "id">) => fetch(`/api/categories/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(category),
  }).then(res => res.json()),
  deleteCategory: (id: string) => fetch(`/api/categories/${id}`, { method: "DELETE" }).then(res => res.json()),

  getTransactions: (month?: string) => fetch(`/api/transactions${month ? `?month=${month}` : ""}`).then(res => res.json()),
  addTransaction: (transaction: Omit<Transaction, "id">) => fetch("/api/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transaction),
  }).then(res => res.json()),
  deleteTransaction: (id: string) => fetch(`/api/transactions/${id}`, { method: "DELETE" }).then(res => res.json()),

  getTransfers: () => fetch("/api/transfers").then(res => res.json()),
  addTransfer: (transfer: Omit<Transfer, "id">) => fetch("/api/transfers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transfer),
  }).then(res => res.json()),

  getSavings: () => fetch("/api/savings").then(res => res.json()),
  addSaving: (saving: Omit<Saving, "id">) => fetch("/api/savings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(saving),
  }).then(res => res.json()),
  updateSaving: (id: string, saving: Omit<Saving, "id">) => fetch(`/api/savings/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(saving),
  }).then(res => res.json()),
  deleteSaving: (id: string) => fetch(`/api/savings/${id}`, { method: "DELETE" }).then(res => res.json()),
  addSavingContribution: (id: string, amount: number, account_id: string) => fetch(`/api/savings/${id}/contribution`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, account_id }),
  }).then(res => res.json()),
};
