import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BusFront,
  Plane,
  Utensils,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import { CATEGORIES, type Category } from "@/lib/demo-data";
import { formatBRL, formatTransactionDate, listTransactions } from "@/lib/finance";

const categoryIcons: Record<Category, LucideIcon> = {
  Viagem: Plane,
  Alimentação: Utensils,
  Transporte: BusFront,
  Receita: WalletCards,
};

type Filter = "Todas" | Category;

export function TransactionList() {
  const [filter, setFilter] = useState<Filter>("Todas");
  const transactions = listTransactions();
  const filteredTransactions =
    filter === "Todas"
      ? transactions
      : transactions.filter((transaction) => transaction.category === filter);
  const filters: Filter[] = ["Todas", ...CATEGORIES];

  return (
    <section className="mt-14 sm:mt-20" aria-labelledby="transactions-title">
      <div className="flex flex-col gap-5 border-b pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[0.68rem] font-bold tracking-[0.14em] text-primary uppercase">
            Raio-x de novembro
          </p>
          <h2
            id="transactions-title"
            className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] sm:text-5xl"
          >
            Cada escolha, no mapa.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Seis lançamentos fictícios para explorar como as categorias revelam o custo de uma
            viagem.
          </p>
        </div>
        <p className="shrink-0 text-xs font-semibold text-muted-foreground">
          {filteredTransactions.length} de {transactions.length} lançamentos
        </p>
      </div>

      <div
        className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 py-5 sm:mx-0 sm:flex-wrap sm:px-0"
        aria-label="Filtrar transações por categoria"
      >
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`min-h-9 shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${filter === item ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary hover:bg-secondary"}`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[1.5rem] border bg-card">
        {filteredTransactions.map((transaction, index) => {
          const Icon = categoryIcons[transaction.category];
          const isIncome = transaction.amount < 0;
          return (
            <article
              key={transaction.id}
              className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[auto_minmax(0,1fr)_110px_100px_140px] sm:gap-5 sm:px-6 ${index > 0 ? "border-t" : ""}`}
            >
              <span
                className={`flex size-10 items-center justify-center rounded-xl ${isIncome ? "bg-secondary text-primary" : "bg-muted text-foreground"}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold">{transaction.description}</h3>
                <p className="mt-1 text-xs text-muted-foreground sm:hidden">
                  {formatTransactionDate(transaction.date)} · {transaction.category}
                </p>
                <span className="mt-1 hidden w-fit rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-medium text-muted-foreground sm:inline-block">
                  {transaction.category}
                </span>
              </div>
              <time
                className="hidden text-xs text-muted-foreground sm:block"
                dateTime={transaction.date}
              >
                {formatTransactionDate(transaction.date)}
              </time>
              <span className="hidden text-[0.65rem] font-medium text-muted-foreground sm:block">
                {isIncome ? "Entrada" : "Saída"}
              </span>
              <p
                className={`text-right text-sm font-bold tracking-tight ${isIncome ? "text-primary" : "text-foreground"}`}
              >
                <span className="mr-1 inline-flex align-middle" aria-hidden="true">
                  {isIncome ? (
                    <ArrowDownLeft className="size-3.5" />
                  ) : (
                    <ArrowUpRight className="size-3.5" />
                  )}
                </span>
                {isIncome ? "+" : "−"}
                {formatBRL(Math.abs(transaction.amount))}
                <span className="sr-only">{isIncome ? "entrada" : "saída"}</span>
              </p>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        <strong className="font-semibold text-foreground">Convenção do dataset:</strong> saídas são
        armazenadas como valores positivos e entradas como negativos. Na lista, os sinais visuais
        facilitam a leitura.
      </p>
    </section>
  );
}
