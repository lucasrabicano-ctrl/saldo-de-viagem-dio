export const EXPENSE_CATEGORIES = ["Viagem", "Alimentação", "Transporte"] as const;
export const CATEGORIES = [...EXPENSE_CATEGORIES, "Receita"] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type Category = (typeof CATEGORIES)[number];
export type AccountKind = "checking" | "credit";

export interface Account {
  id: string;
  name: string;
  kind: AccountKind;
  balance: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: Category;
  /** Saídas são positivas e entradas são negativas, como no exemplo didático da Plaid. */
  amount: number;
}

export const demoAccounts: readonly Account[] = [
  {
    id: "conta-corrente",
    name: "Conta corrente",
    kind: "checking",
    balance: 3240,
  },
  {
    id: "cartao",
    name: "Cartão de crédito",
    kind: "credit",
    balance: 680,
  },
];

export const demoTransactions: readonly Transaction[] = [
  {
    id: "hotel-novembro",
    date: "2026-11-03",
    description: "Hotel",
    category: "Viagem",
    amount: 480,
  },
  {
    id: "passagem-novembro",
    date: "2026-11-05",
    description: "Passagem aérea",
    category: "Viagem",
    amount: 620,
  },
  {
    id: "restaurante-novembro",
    date: "2026-11-08",
    description: "Restaurante",
    category: "Alimentação",
    amount: 140,
  },
  {
    id: "mercado-novembro",
    date: "2026-11-12",
    description: "Mercado",
    category: "Alimentação",
    amount: 135,
  },
  {
    id: "transporte-novembro",
    date: "2026-11-16",
    description: "Transporte",
    category: "Transporte",
    amount: 85,
  },
  {
    id: "renda-novembro",
    date: "2026-11-25",
    description: "Crédito de renda",
    category: "Receita",
    amount: -4200,
  },
];
