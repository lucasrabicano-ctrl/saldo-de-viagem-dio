import { describe, expect, it } from "vitest";

import { demoAccounts, demoTransactions } from "@/lib/demo-data";
import {
  listAccounts,
  listTransactions,
  parseBrazilianAmount,
  simulateCurrentBalance,
  sumExpensesByCategory,
  totalExpenses,
} from "@/lib/finance";

describe("base financeira de demonstração", () => {
  it("lista as contas fictícias com seus saldos informados", () => {
    expect(listAccounts()).toEqual([
      expect.objectContaining({ kind: "checking", balance: 3240 }),
      expect.objectContaining({ kind: "credit", balance: 680 }),
    ]);
  });

  it("lista os seis lançamentos preservando a convenção de sinais", () => {
    const transactions = listTransactions();
    expect(transactions).toHaveLength(6);
    expect(transactions.find((item) => item.category === "Receita")?.amount).toBe(-4200);
    expect(transactions.find((item) => item.description === "Hotel")?.amount).toBe(480);
  });

  it("retorna cópias para não alterar os fixtures", () => {
    const accounts = listAccounts();
    const transactions = listTransactions();
    expect(accounts).not.toBe(demoAccounts);
    expect(transactions).not.toBe(demoTransactions);
    expect(accounts[0]).not.toBe(demoAccounts[0]);
  });

  it("soma somente despesas por categoria", () => {
    expect(sumExpensesByCategory()).toEqual({
      Viagem: 1100,
      Alimentação: 275,
      Transporte: 85,
    });
    expect(totalExpenses()).toBe(1460);
  });

  it("simula um pacote de R$ 1.200 somente sobre a conta corrente", () => {
    expect(simulateCurrentBalance(1200)).toEqual({
      status: "valid",
      amount: 1200,
      currentBalance: 3240,
      remainingBalance: 2040,
      canAfford: true,
    });
  });

  it("exclui o cartão mesmo quando seu saldo devedor é maior", () => {
    const result = simulateCurrentBalance(100, [
      { id: "conta", name: "Conta", kind: "checking", balance: 500 },
      { id: "cartao", name: "Cartão", kind: "credit", balance: 99999 },
    ]);
    expect(result).toMatchObject({ remainingBalance: 400, canAfford: true });
  });

  it("rejeita valores negativos, zero e não numéricos", () => {
    expect(simulateCurrentBalance(-1).status).toBe("invalid");
    expect(simulateCurrentBalance(0).status).toBe("invalid");
    expect(simulateCurrentBalance(Number.NaN).status).toBe("invalid");
  });

  it("mostra o resultado negativo quando o pacote supera o saldo", () => {
    expect(simulateCurrentBalance(4000)).toMatchObject({
      remainingBalance: -760,
      canAfford: false,
    });
  });

  it.each([
    ["R$ 1.200,00", 1200],
    ["1.200", 1200],
    ["1.200,50", 1200.5],
    ["850,75", 850.75],
    ["1200", 1200],
  ])("interpreta %s como valor em BRL", (input, expected) => {
    expect(parseBrazilianAmount(input)).toBe(expected);
  });

  it.each(["-1200", "abc", "1,2,3", ""])("rejeita o valor inválido %s", (input) => {
    expect(parseBrazilianAmount(input)).toBeNull();
  });
});
