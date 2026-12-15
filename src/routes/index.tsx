import { createFileRoute } from "@tanstack/react-router";
import { Compass, FlaskConical, MapPin, MoveDown } from "lucide-react";

import { Brand } from "@/components/saldo/brand";
import { ChatPanel } from "@/components/saldo/chat-panel";
import { FinanceOverview } from "@/components/saldo/finance-overview";
import { TransactionList } from "@/components/saldo/transaction-list";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Saldo de Viagem — Planeje seu pacote com clareza" },
      {
        name: "description",
        content:
          "Demonstração educacional para consultar saldos fictícios, entender gastos de viagem e simular um pacote em reais.",
      },
      { property: "og:title", content: "Saldo de Viagem — Planeje seu pacote com clareza" },
      {
        property: "og:description",
        content:
          "Uma demonstração local e educacional de planejamento financeiro para viagens, com dados fictícios.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="sticky top-0 z-50 flex min-h-9 items-center justify-center gap-2 bg-primary px-4 py-2 text-center text-[0.7rem] font-semibold tracking-[0.04em] text-primary-foreground">
        <FlaskConical className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Demonstração com dados fictícios</span>
        <span className="hidden text-primary-foreground/60 sm:inline">·</span>
        <span className="hidden font-normal text-primary-foreground/75 sm:inline">
          Nenhuma conta real conectada
        </span>
      </div>

      <header className="border-b border-border/70">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
          <Brand />
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground md:inline">
              Exercício educacional
            </span>
            <span className="rounded-full border bg-card px-3 py-1.5 text-[0.68rem] font-bold tracking-[0.08em] text-primary uppercase">
              Etapa 01
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 pb-12 sm:px-8 lg:px-10">
        <section
          className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-end lg:gap-16 lg:py-20"
          aria-labelledby="page-title"
        >
          <div>
            <p className="flex items-center gap-2 text-[0.7rem] font-bold tracking-[0.16em] text-primary uppercase">
              <Compass className="size-4" aria-hidden="true" />
              Planeje antes de fazer as malas
            </p>
            <h1
              id="page-title"
              className="mt-5 max-w-[780px] font-display text-[3.25rem] leading-[0.98] font-medium tracking-[-0.045em] sm:text-6xl lg:text-[4.6rem]"
            >
              Seu próximo destino,
              <br className="hidden sm:block" /> com os pés{" "}
              <em className="font-normal text-primary">no orçamento.</em>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Entenda o que você tem, descubra para onde o dinheiro foi e veja se o pacote dos seus
              sonhos cabe no saldo de hoje.
            </p>
          </div>

          <div className="relative hidden border-l pl-7 lg:block">
            <MapPin className="size-5 text-primary" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl leading-tight font-medium">
              Clareza para decidir.
              <br />
              Calma para viajar.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Uma conversa simples, apoiada por números que você pode verificar.
            </p>
            <MoveDown className="mt-5 size-4 text-muted-foreground" aria-hidden="true" />
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.75fr)]">
          <ChatPanel />
          <FinanceOverview />
        </div>

        <TransactionList />
      </main>

      <footer className="border-t bg-card/50">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div>
            <p className="font-display text-xl font-semibold">
              Feito para aprender. Pensado para viajar.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Saldo de Viagem · Etapa 1 · Interface sem conexão ao vivo
            </p>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-right">
            Os valores não representam contas, dívidas ou transações reais. Nenhuma decisão
            financeira deve ser tomada com base nesta demonstração.
          </p>
        </div>
      </footer>
    </div>
  );
}
