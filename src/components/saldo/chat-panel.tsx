import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Database,
  MessageCircle,
  Send,
  ShieldCheck,
  WalletCards,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DEFAULT_SUGGESTIONS, routeQuestion, type ChatResponse } from "@/lib/chat";
import { formatBRL, formatTransactionDate } from "@/lib/finance";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text?: string;
  response?: ChatResponse;
}

function ResponseDetails({ response }: { response: ChatResponse }) {
  if (response.kind === "accounts" && response.accounts) {
    return (
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {response.accounts.map((account) => (
          <div key={account.id} className="rounded-xl border bg-background/65 p-3">
            <p className="text-xs text-muted-foreground">{account.name}</p>
            <p className="mt-1 text-lg font-bold tracking-tight">{formatBRL(account.balance)}</p>
            <p className="mt-1 text-[0.7rem] text-muted-foreground">
              {account.kind === "checking" ? "Disponível" : "Saldo devedor"}
            </p>
          </div>
        ))}
      </div>
    );
  }

  if (response.kind === "simulation" && response.simulation) {
    const simulation = response.simulation;
    return (
      <div className="mt-4 grid grid-cols-3 overflow-hidden rounded-xl border bg-background/65">
        <div className="p-3">
          <p className="text-[0.68rem] text-muted-foreground">Saldo atual</p>
          <p className="mt-1 text-sm font-bold sm:text-base">
            {formatBRL(simulation.currentBalance)}
          </p>
        </div>
        <div className="border-x p-3">
          <p className="text-[0.68rem] text-muted-foreground">Pacote</p>
          <p className="mt-1 text-sm font-bold sm:text-base">{formatBRL(simulation.amount)}</p>
        </div>
        <div className="bg-secondary/60 p-3">
          <p className="text-[0.68rem] text-muted-foreground">Restaria</p>
          <p className="mt-1 text-sm font-bold sm:text-base">
            {formatBRL(simulation.remainingBalance)}
          </p>
        </div>
      </div>
    );
  }

  if ((response.kind === "transactions" || response.kind === "category") && response.transactions) {
    return (
      <div className="mt-4 divide-y divide-border overflow-hidden rounded-xl border bg-background/65">
        {response.transactions.map((transaction) => (
          <div key={transaction.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{transaction.description}</p>
              <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
                {formatTransactionDate(transaction.date)} · {transaction.category}
              </p>
            </div>
            <p className="shrink-0 text-xs font-bold">
              {transaction.amount > 0 ? "− " : "+ "}
              {formatBRL(Math.abs(transaction.amount))}
            </p>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function AssistantMessage({ response }: { response: ChatResponse }) {
  return (
    <article className="animate-message-in mr-auto w-full max-w-[94%]">
      <div className="rounded-2xl rounded-tl-md border bg-card p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-primary">
          <span className="flex size-6 items-center justify-center rounded-full bg-secondary">
            <Check className="size-3.5" aria-hidden="true" />
          </span>
          <span className="text-[0.68rem] font-bold tracking-[0.12em] uppercase">
            Saldo responde
          </span>
        </div>
        <h3 className="font-display text-xl leading-tight font-semibold tracking-[-0.02em] sm:text-2xl">
          {response.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{response.body}</p>
        <ResponseDetails response={response} />
        <footer className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-3 text-[0.68rem] text-muted-foreground">
          <Database className="size-3.5 text-primary" aria-hidden="true" />
          <span>{response.source}</span>
          <span aria-hidden="true">·</span>
          <code className="font-mono text-[0.65rem] text-foreground">{response.tool}</code>
        </footer>
      </div>
    </article>
  );
}

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [nextId, setNextId] = useState(1);

  const askQuestion = (question: string) => {
    const cleanQuestion = question.trim();
    if (!cleanQuestion) return;

    const response = routeQuestion(cleanQuestion);
    setMessages((current) => [
      ...current,
      { id: nextId, role: "user", text: cleanQuestion },
      { id: nextId + 1, role: "assistant", response },
    ]);
    setNextId((current) => current + 2);
    setInput("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    askQuestion(input);
  };

  const lastResponse = [...messages].reverse().find((message) => message.response)?.response;
  const suggestions = lastResponse?.suggestions ?? [...DEFAULT_SUGGESTIONS];

  return (
    <section
      className="overflow-hidden rounded-[1.75rem] border bg-card shadow-editorial"
      aria-labelledby="chat-title"
    >
      <header className="flex items-center justify-between gap-4 border-b px-5 py-5 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <MessageCircle className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[0.68rem] font-bold tracking-[0.13em] text-muted-foreground uppercase">
              Conversa guiada
            </p>
            <h2 id="chat-title" className="mt-0.5 truncate font-display text-2xl font-semibold">
              Pergunte ao Saldo
            </h2>
          </div>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[0.68rem] font-semibold text-primary sm:flex">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Regras locais
        </span>
      </header>

      <div
        className="max-h-[38rem] min-h-[20rem] overflow-y-auto px-4 py-6 sm:px-7"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div
            className="flex min-h-[17rem] flex-col items-center justify-center py-5 text-center"
            data-testid="chat-empty-state"
          >
            <div className="relative mb-5 flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary">
              <WalletCards className="size-7" aria-hidden="true" />
              <span className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-4 border-card bg-accent text-accent-foreground">
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </span>
            </div>
            <h3 className="max-w-xs font-display text-3xl leading-tight font-medium tracking-[-0.025em]">
              Seu orçamento começa com uma boa pergunta.
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Consulte saldos, entenda seus gastos ou simule um pacote. As respostas usam apenas os
              dados desta demonstração.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {messages.map((message) =>
              message.role === "user" ? (
                <div
                  key={message.id}
                  className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground"
                >
                  {message.text}
                </div>
              ) : message.response ? (
                <AssistantMessage key={message.id} response={message.response} />
              ) : null,
            )}
          </div>
        )}
      </div>

      <div className="border-t bg-background/45 px-5 py-5 sm:px-7">
        <p className="mb-3 text-[0.68rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">
          {messages.length === 0 ? "Comece por aqui" : "Continue explorando"}
        </p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => askQuestion(suggestion)}
              className="group inline-flex min-h-9 items-center gap-2 rounded-full border bg-card px-3.5 py-2 text-left text-xs font-medium transition-colors hover:border-primary hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {suggestion}
              <ArrowRight
                className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor="chat-question" className="sr-only">
            Sua pergunta sobre o orçamento
          </label>
          <div className="flex flex-col gap-2 rounded-2xl border bg-card p-2 focus-within:ring-2 focus-within:ring-ring sm:flex-row sm:items-center">
            <input
              id="chat-question"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ex.: Cabe um pacote de R$ 1.200,00?"
              autoComplete="off"
              suppressHydrationWarning
              className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm outline-hidden placeholder:text-muted-foreground"
            />
            <Button type="submit" disabled={!input.trim()} className="min-h-11 rounded-xl px-5">
              <Send aria-hidden="true" />
              Perguntar
            </Button>
          </div>
          <p className="mt-2 px-1 text-[0.68rem] text-muted-foreground">
            Pressione Enter para enviar · Nenhum dado sai do seu navegador
          </p>
        </form>
      </div>
    </section>
  );
}
