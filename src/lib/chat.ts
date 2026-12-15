import type { Account, ExpenseCategory, Transaction } from "@/lib/demo-data";
import {
  formatBRL,
  listAccounts,
  listTransactions,
  parseBrazilianAmount,
  simulateCurrentBalance,
  sumExpensesByCategory,
  type SimulationResult,
} from "@/lib/finance";

export const DEMO_SOURCE = "Base de demonstração local";

export const DEFAULT_SUGGESTIONS = [
  "Qual é meu saldo?",
  "Mostre minhas transações",
  "Quanto gastei em viagens?",
  "Cabe um pacote de R$ 1.200?",
] as const;

export type ChatResponseKind = "accounts" | "transactions" | "category" | "simulation" | "guidance";

export interface CategoryAnswer {
  name: ExpenseCategory;
  total: number;
  transactionCount: number;
}

export interface ChatResponse {
  kind: ChatResponseKind;
  title: string;
  body: string;
  source: typeof DEMO_SOURCE;
  tool: string;
  accounts?: Account[];
  transactions?: Transaction[];
  category?: CategoryAnswer;
  simulation?: Extract<SimulationResult, { status: "valid" }>;
  suggestions?: string[];
}

function normalizeQuestion(question: string): string {
  return question
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function guidanceResponse(
  title: string,
  body: string,
  tool: string,
  suggestions: string[] = [...DEFAULT_SUGGESTIONS],
): ChatResponse {
  return { kind: "guidance", title, body, source: DEMO_SOURCE, tool, suggestions };
}

function extractRawAmount(question: string): string | null {
  return question.match(/(?:R\$\s*)?-?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?/i)?.[0] ?? null;
}

export function routeQuestion(question: string): ChatResponse {
  const normalized = normalizeQuestion(question);
  const isSimulation = /(cabe|pacote|simul|restar|restaria|sobr|compr)/.test(normalized);

  if (isSimulation) {
    const rawAmount = extractRawAmount(question);
    if (!rawAmount) {
      return guidanceResponse(
        "Qual valor você quer simular?",
        "Informe um valor positivo, por exemplo R$ 1.200,00. A simulação usa somente a conta corrente.",
        "simularSaldoCorrente",
        ["Cabe um pacote de R$ 1.200?"],
      );
    }

    const amount = parseBrazilianAmount(rawAmount);
    const simulation = amount === null ? null : simulateCurrentBalance(amount);
    if (!simulation || simulation.status === "invalid") {
      return guidanceResponse(
        "Não foi possível simular esse valor",
        simulation?.reason ?? "Use um valor positivo no formato R$ 1.200,00 e tente novamente.",
        "simularSaldoCorrente",
        ["Cabe um pacote de R$ 1.200?"],
      );
    }

    return {
      kind: "simulation",
      title: simulation.canAfford
        ? "Sim, o pacote cabe no saldo atual"
        : "O pacote supera o saldo atual",
      body: `Após uma saída de ${formatBRL(simulation.amount)}, restariam ${formatBRL(simulation.remainingBalance)} na conta corrente. O saldo devedor do cartão não entra no cálculo.`,
      source: DEMO_SOURCE,
      tool: "simularSaldoCorrente",
      simulation,
      suggestions: ["Qual é meu saldo?", "Quanto gastei em viagens?"],
    };
  }

  if (/(transac|lancament)/.test(normalized)) {
    const transactions = listTransactions();
    return {
      kind: "transactions",
      title: `Seus ${transactions.length} lançamentos de novembro`,
      body: "No conjunto de dados, saídas têm valor positivo e entradas têm valor negativo.",
      source: DEMO_SOURCE,
      tool: "listarTransacoes",
      transactions,
      suggestions: ["Quanto gastei em viagens?", "Quanto gastei em alimentação?"],
    };
  }

  const categoryMatchers: Array<{ category: ExpenseCategory; pattern: RegExp }> = [
    { category: "Viagem", pattern: /viag/ },
    { category: "Alimentação", pattern: /aliment|restaurante|mercado/ },
    { category: "Transporte", pattern: /transporte/ },
  ];
  const matchedCategory = categoryMatchers.find(({ pattern }) => pattern.test(normalized));

  if (matchedCategory && /(gast|despes|quanto)/.test(normalized)) {
    const totals = sumExpensesByCategory();
    const transactions = listTransactions().filter(
      (transaction) => transaction.category === matchedCategory.category && transaction.amount > 0,
    );
    const total = totals[matchedCategory.category];
    const category: CategoryAnswer = {
      name: matchedCategory.category,
      total,
      transactionCount: transactions.length,
    };
    return {
      kind: "category",
      title: `${matchedCategory.category} somou ${formatBRL(total)}`,
      body: `O total reúne ${transactions.length} ${transactions.length === 1 ? "lançamento" : "lançamentos"} de novembro de 2026. Receitas não entram nessa soma.`,
      source: DEMO_SOURCE,
      tool: "somarDespesasPorCategoria",
      category,
      transactions,
      suggestions: ["Mostre minhas transações", "Cabe um pacote de R$ 1.200?"],
    };
  }

  if (/(saldo|contas|quanto tenho)/.test(normalized)) {
    const accounts = listAccounts();
    const checking = accounts.find((account) => account.kind === "checking");
    const credit = accounts.find((account) => account.kind === "credit");
    const body =
      checking && credit
        ? `A conta corrente informa ${formatBRL(checking.balance)} disponíveis. Os ${formatBRL(credit.balance)} do cartão são saldo devedor, não dinheiro disponível.`
        : "As contas disponíveis estão detalhadas abaixo.";
    return {
      kind: "accounts",
      title: "Seu saldo, sem misturar as contas",
      body,
      source: DEMO_SOURCE,
      tool: "listarContas",
      accounts,
      suggestions: ["Mostre minhas transações", "Cabe um pacote de R$ 1.200?"],
    };
  }

  if (/(gast|despes)/.test(normalized)) {
    return guidanceResponse(
      "Que recorte de gastos você quer ver?",
      "Posso totalizar uma categoria ou mostrar todos os lançamentos. Escolha uma opção para eu não presumir o recorte.",
      "roteadorLocal",
      ["Quanto gastei em viagens?", "Quanto gastei em alimentação?", "Mostre minhas transações"],
    );
  }

  return guidanceResponse(
    "Posso ajudar com o orçamento da viagem",
    "Tente uma das perguntas abaixo. Eu consulto somente os dados fictícios desta demonstração, sem inventar valores.",
    "roteadorLocal",
  );
}
