import { BusFront, CreditCard, Info, Plane, Utensils, Wallet, type LucideIcon } from "lucide-react";

import type { ExpenseCategory } from "@/lib/demo-data";
import {
  formatBRL,
  listAccounts,
  listTransactions,
  sumExpensesByCategory,
  totalExpenses,
} from "@/lib/finance";

const categoryIcons: Record<ExpenseCategory, LucideIcon> = {
  Viagem: Plane,
  Alimentação: Utensils,
  Transporte: BusFront,
};

export function FinanceOverview() {
  const accounts = listAccounts();
  const checking = accounts.find((account) => account.kind === "checking");
  const credit = accounts.find((account) => account.kind === "credit");
  const totals = sumExpensesByCategory();
  const expenses = totalExpenses();
  const income = listTransactions().find((transaction) => transaction.category === "Receita");

  return (
    <aside className="space-y-4" aria-labelledby="overview-title">
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="text-[0.68rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            Visão geral
          </p>
          <h2
            id="overview-title"
            className="mt-1 font-display text-3xl font-semibold tracking-[-0.02em]"
          >
            Seu panorama
          </h2>
        </div>
        <span className="pb-1 text-[0.68rem] font-bold tracking-[0.12em] text-primary uppercase">
          Nov 2026
        </span>
      </div>

      {checking ? (
        <section className="relative overflow-hidden rounded-[1.5rem] bg-primary p-6 text-primary-foreground shadow-editorial">
          <div
            className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full border border-primary-foreground/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-7 -right-3 size-32 rounded-full border border-primary-foreground/15"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-medium text-primary-foreground/80">
                <Wallet className="size-4" aria-hidden="true" />
                {checking.name}
              </span>
              <span className="rounded-full border border-primary-foreground/25 px-2.5 py-1 text-[0.62rem] font-bold tracking-wider uppercase">
                Disponível
              </span>
            </div>
            <p className="mt-7 text-[0.68rem] font-medium tracking-[0.12em] text-primary-foreground/70 uppercase">
              Saldo informado
            </p>
            <p className="mt-1 font-display text-[2.65rem] leading-none font-semibold tracking-[-0.035em]">
              {formatBRL(checking.balance)}
            </p>
            <p className="mt-5 text-xs leading-relaxed text-primary-foreground/70">
              Valor atual do fixture, sem descontar os lançamentos históricos abaixo.
            </p>
          </div>
        </section>
      ) : null}

      {credit ? (
        <section className="rounded-[1.5rem] border bg-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <CreditCard className="size-4 text-primary" aria-hidden="true" />
                {credit.name}
              </span>
              <p className="mt-4 text-[0.68rem] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                Saldo devedor
              </p>
              <p className="mt-1 font-display text-3xl font-semibold tracking-[-0.025em]">
                {formatBRL(credit.balance)}
              </p>
            </div>
            <span className="rounded-lg bg-accent px-2.5 py-1 text-[0.62rem] font-bold text-accent-foreground uppercase">
              Não disponível
            </span>
          </div>
          <p className="mt-4 flex gap-2 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            Dívida não é dinheiro disponível e nunca entra nas simulações.
          </p>
        </section>
      ) : null}

      <section className="rounded-[1.5rem] border bg-card p-5" aria-labelledby="category-title">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.68rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">
              Gastos do mês
            </p>
            <h3 id="category-title" className="mt-2 font-display text-3xl font-semibold">
              {formatBRL(expenses)}
            </h3>
          </div>
          <span className="mt-1 rounded-full bg-secondary px-2.5 py-1 text-[0.65rem] font-semibold text-primary">
            3 categorias
          </span>
        </div>
        <div className="mt-5 space-y-4">
          {(Object.entries(totals) as Array<[ExpenseCategory, number]>).map(([category, total]) => {
            const Icon = categoryIcons[category];
            const percentage = expenses > 0 ? (total / expenses) * 100 : 0;
            return (
              <div key={category}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 font-medium">
                    <Icon className="size-3.5 text-primary" aria-hidden="true" />
                    {category}
                  </span>
                  <span className="font-bold">{formatBRL(total)}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-5 border-t pt-4 text-[0.7rem] leading-relaxed text-muted-foreground">
          {income
            ? `Apenas saídas entram no total. O crédito de renda de ${formatBRL(Math.abs(income.amount))} é tratado separadamente.`
            : "Apenas saídas entram no total. Receitas são tratadas separadamente."}
        </p>
      </section>
    </aside>
  );
}
