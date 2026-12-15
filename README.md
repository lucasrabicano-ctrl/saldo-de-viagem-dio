# Saldo de Viagem

[Abra a demonstração publicada](https://saldo-de-viagem-dio.lovable.app/)

Aplicação web responsiva para o exercício educacional do bootcamp Bradesco/DIO. O cenário é uma agência de viagens fictícia no momento em que uma pessoa avalia se um pacote cabe no orçamento.

**Etapa 1 — demonstração local.** A interface usa exclusivamente fixtures TypeScript, sem conexão ao vivo com instituições financeiras. Não há login, banco de dados, backend de negócio, cobranças, contas reais, chamadas a LLM ou integrações que dependam de chaves. O aviso “Demonstração com dados fictícios” permanece visível no topo.

## O que funciona

- Chat em português do Brasil com roteamento local determinístico e sugestões clicáveis.
- Consulta das contas fictícias, dos lançamentos e dos gastos por categoria.
- Simulação do impacto de um pacote no saldo da conta corrente, sempre excluindo o cartão.
- Interpretação de valores brasileiros como `R$ 1.200,00`, `1.200` e `850,75`.
- Respostas a perguntas ambíguas com sugestões de recorte, sem presumir nem inventar números.
- Origem e ferramenta lógica exibidas em cada resposta.
- Filtros visuais de transações, estado vazio do chat, envio por Enter e botão identificado.
- Layout mobile, contraste acessível e valores formatados com `Intl.NumberFormat` em BRL.

## Fontes e dados

Todos os números exibidos vêm de `src/lib/demo-data.ts`. Não existe consulta a serviços externos nem persistência de dados.

| Conta             |       Valor | Significado                              |
| ----------------- | ----------: | ---------------------------------------- |
| Conta corrente    | R$ 3.240,00 | Saldo disponível informado pelo fixture  |
| Cartão de crédito |   R$ 680,00 | Saldo devedor; não é dinheiro disponível |

Lançamentos de novembro de 2026:

| Lançamento       | Categoria   | Valor no dataset |
| ---------------- | ----------- | ---------------: |
| Hotel            | Viagem      |              480 |
| Passagem aérea   | Viagem      |              620 |
| Restaurante      | Alimentação |              140 |
| Mercado          | Alimentação |              135 |
| Transporte       | Transporte  |               85 |
| Crédito de renda | Receita     |           -4.200 |

A convenção adotada segue o exemplo didático da Plaid: **saídas são positivas e entradas são negativas**. Essa convenção descreve apenas o dataset local; não há integração com a Plaid nesta etapa. A interface adiciona sinais visuais para facilitar a leitura sem alterar os valores armazenados.

O saldo de R$ 3.240,00 é um dado atual informado pelo fixture. Os lançamentos são históricos e **não são subtraídos novamente desse saldo**.

## Execução local

Pré-requisito: [Bun](https://bun.sh/) compatível com o projeto.

```sh
bun install
bun run dev
```

Abra o endereço informado pelo Vite. Para verificar o projeto:

```sh
bun test
bun run build
```

## Especificação técnica

- TanStack Start e React para a interface e a rota principal.
- TypeScript estrito para fixtures, ferramentas e respostas.
- Tailwind CSS com tokens semânticos em verde petróleo, creme e texto escuro.
- Vitest para as regras financeiras e o roteamento do chat.
- Nenhuma marca ou logotipo bancário na interface.

### Ferramentas lógicas puras

As funções ficam separadas da interface em `src/lib/finance.ts`:

- `listAccounts`: devolve uma cópia das contas do fixture.
- `listTransactions`: devolve uma cópia dos lançamentos.
- `sumExpensesByCategory`: ignora receitas e totaliza somente saídas por categoria.
- `simulateCurrentBalance`: usa somente a conta corrente e rejeita valores não finitos, zero ou negativos.

`src/lib/chat.ts` normaliza maiúsculas e acentos, identifica a intenção e chama essas funções. Não há modelo de linguagem nem resposta gerativa. Toda resposta informa `Base de demonstração local` e o nome da ferramenta correspondente.

## Especificação e decisões após a geração

1. **Escopo preservado:** apenas a Etapa 1 foi construída; nenhuma conexão ao vivo foi simulada ou apresentada como real.
2. **Separação de saldo e histórico:** o saldo atual vem da conta; os gastos de novembro servem para análise de categorias.
3. **Cartão fora da simulação:** saldo devedor representa obrigação, nunca disponibilidade.
4. **Validação explícita:** simulações exigem um número maior que zero. Erros orientam o formato correto.
5. **Ambiguidade sem adivinhação:** uma pergunta genérica sobre gastos recebe opções de categoria ou lista completa.
6. **Melhoria implementada:** filtrar e totalizar gastos por categoria e simular o impacto de um valor sobre o saldo corrente.
7. **Transparência:** cada resposta expõe sua origem e ferramenta lógica, enquanto a tela de transações permite conferir os cálculos.

## Exemplos de respostas verificadas

Os testes automatizados cobrem estes exemplos:

| Pergunta                          | Ferramenta lógica           | Resultado esperado                                      |
| --------------------------------- | --------------------------- | ------------------------------------------------------- |
| `QUAL É MEU SALDO?`               | `listarContas`              | R$ 3.240,00 disponíveis e R$ 680,00 de dívida no cartão |
| `Mostre minhas transações`        | `listarTransacoes`          | Seis lançamentos de novembro de 2026                    |
| `Quanto gastei em viagens?`       | `somarDespesasPorCategoria` | R$ 1.100,00 em dois lançamentos                         |
| `QUANTO GASTEI EM ALIMENTACAO?`   | `somarDespesasPorCategoria` | R$ 275,00 em dois lançamentos                           |
| `Cabe um pacote de R$ 1.200,00?`  | `simularSaldoCorrente`      | Restariam R$ 2.040,00 na conta corrente                 |
| `Cabe um pacote de R$ -1.200,00?` | `simularSaldoCorrente`      | Valor rejeitado, sem cálculo                            |
| `Quero ver meus gastos`           | `roteadorLocal`             | Sugestões para escolher o recorte                       |

## Evolução futura com MCP — não implementada nesta etapa

Esta seção descreve uma evolução separada. **Nenhum dos servidores abaixo está conectado à interface atual.**

### Pluggy

- Usar o servidor de documentação em `https://mcp.pluggy.ai/mcp` por **Streamable HTTP**.
- A finalidade é consultar documentação; isso não equivale a conectar contas reais nem a trazer dados bancários para esta demonstração.

### Plaid Sandbox

- Executar `mcp-server-plaid` por **stdio** em ambiente de servidor.
- `Client ID` e `secret` devem existir exclusivamente como variáveis de ambiente no servidor, nunca no navegador, no repositório ou em fixtures.
- Restringir o fluxo ao Plaid Sandbox durante o exercício.

### Fluxo proposto

```text
pergunta → ferramenta MCP → dado retornado → resposta com origem
```

Em uma etapa futura, a resposta deverá continuar mostrando a origem e a ferramenta utilizada. Credenciais nunca devem aparecer no chat ou no código enviado ao navegador.
