import { describe, expect, it } from "vitest";

import { DEMO_SOURCE, routeQuestion } from "@/lib/chat";

describe("roteamento local do chat", () => {
  it("entende pergunta de saldo com maiúsculas e acentos", () => {
    const response = routeQuestion("QUAL É MEU SALDO?");
    expect(response.kind).toBe("accounts");
    expect(response.tool).toBe("listarContas");
    expect(response.accounts?.map((account) => account.balance)).toEqual([3240, 680]);
    expect(response.source).toBe(DEMO_SOURCE);
  });

  it("lista transações sem usar uma integração externa", () => {
    const response = routeQuestion("Mostre minhas transações");
    expect(response.kind).toBe("transactions");
    expect(response.tool).toBe("listarTransacoes");
    expect(response.transactions).toHaveLength(6);
  });

  it("totaliza viagens a partir dos lançamentos", () => {
    const response = routeQuestion("Quanto gastei em viagens?");
    expect(response.kind).toBe("category");
    expect(response.tool).toBe("somarDespesasPorCategoria");
    expect(response.category).toEqual({ name: "Viagem", total: 1100, transactionCount: 2 });
  });

  it("também totaliza alimentação sem acento na pergunta", () => {
    const response = routeQuestion("QUANTO GASTEI EM ALIMENTACAO?");
    expect(response.category).toEqual({ name: "Alimentação", total: 275, transactionCount: 2 });
  });

  it("interpreta R$ 1.200,00 na simulação de pacote", () => {
    const response = routeQuestion("Cabe um pacote de R$ 1.200,00?");
    expect(response.kind).toBe("simulation");
    expect(response.tool).toBe("simularSaldoCorrente");
    expect(response.simulation).toMatchObject({ amount: 1200, remainingBalance: 2040 });
  });

  it("rejeita simulação com valor negativo", () => {
    const response = routeQuestion("Cabe um pacote de R$ -1.200,00?");
    expect(response.kind).toBe("guidance");
    expect(response.tool).toBe("simularSaldoCorrente");
    expect(response.simulation).toBeUndefined();
    expect(response.title).toBe("Não foi possível simular esse valor");
  });

  it("pede o valor quando a simulação está incompleta", () => {
    const response = routeQuestion("Será que cabe um pacote?");
    expect(response.kind).toBe("guidance");
    expect(response.title).toBe("Qual valor você quer simular?");
    expect(response.suggestions).toContain("Cabe um pacote de R$ 1.200?");
  });

  it("oferece recortes diante de uma consulta de gastos ambígua", () => {
    const response = routeQuestion("Quero ver meus gastos");
    expect(response.kind).toBe("guidance");
    expect(response.suggestions).toEqual([
      "Quanto gastei em viagens?",
      "Quanto gastei em alimentação?",
      "Mostre minhas transações",
    ]);
  });

  it("não inventa números para uma pergunta fora do escopo", () => {
    const response = routeQuestion("Qual é a previsão do tempo amanhã?");
    expect(response.kind).toBe("guidance");
    expect(response.tool).toBe("roteadorLocal");
    expect(response.accounts).toBeUndefined();
    expect(response.simulation).toBeUndefined();
    expect(response.transactions).toBeUndefined();
  });
});
