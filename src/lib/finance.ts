import {
  EXPENSE_CATEGORIES,
  demoAccounts,
  demoTransactions,
  type Account,
  type ExpenseCategory,
  type Transaction,
} from "@/lib/demo-data";

export type ExpenseTotals = Record<ExpenseCategory, number>;

export type SimulationResult =
  | {
      status: "valid";
      amount: number;
      currentBalance: number;
      remainingBalance: number;
      canAfford: boolean;
    }
  | {
      status: "invalid";
      reason: string;
    };

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dayFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

export function formatBRL(value: number): string {
  return currencyFormatter.format(value);
}

export function formatTransactionDate(date: string): string {
  return dayFormatter.format(new Date(`${date}T00:00:00Z`)).replace(".", "");
}

export function listAccounts(accounts: readonly Account[] = demoAccounts): Account[] {
  return accounts.map((account) => ({ ...account }));
}

export function listTransactions(
  transactions: readonly Transaction[] = demoTransactions,
): Transaction[] {
  return transactions.map((transaction) => ({ ...transaction }));
}

export function sumExpensesByCategory(
  transactions: readonly Transaction[] = demoTransactions,
): ExpenseTotals {
  const totals: ExpenseTotals = {
    Viagem: 0,
    Alimentação: 0,
    Transporte: 0,
  };

  for (const transaction of transactions) {
    if (transaction.amount <= 0 || transaction.category === "Receita") continue;
    totals[transaction.category] += transaction.amount;
  }

  return totals;
}

export function totalExpenses(transactions: readonly Transaction[] = demoTransactions): number {
  return transactions.reduce(
    (total, transaction) => total + (transaction.amount > 0 ? transaction.amount : 0),
    0,
  );
}

export function simulateCurrentBalance(
  amount: number,
  accounts: readonly Account[] = demoAccounts,
): SimulationResult {
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      status: "invalid",
      reason: "Informe um valor numérico maior que zero para fazer a simulação.",
    };
  }

  const checkingAccount = accounts.find((account) => account.kind === "checking");
  if (!checkingAccount) {
    return {
      status: "invalid",
      reason: "Não há uma conta corrente na base para realizar a simulação.",
    };
  }

  const remainingBalance = checkingAccount.balance - amount;
  return {
    status: "valid",
    amount,
    currentBalance: checkingAccount.balance,
    remainingBalance,
    canAfford: remainingBalance >= 0,
  };
}

export function parseBrazilianAmount(rawValue: string): number | null {
  const value = rawValue
    .trim()
    .replace(/^R\$\s*/i, "")
    .replace(/\s/g, "");
  if (!value || value.startsWith("-")) return null;

  let normalized: string;
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(value)) {
    normalized = value.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+(?:,\d{1,2})?$/.test(value)) {
    normalized = value.replace(",", ".");
  } else if (/^\d+\.\d{2}$/.test(value)) {
    normalized = value;
  } else {
    return null;
  }

  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
}

export function getExpenseCategories(): readonly ExpenseCategory[] {
  return EXPENSE_CATEGORIES;
}
