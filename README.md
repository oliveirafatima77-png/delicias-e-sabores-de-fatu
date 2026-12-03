# Delícias & Sabores de Fatu — Loja online

Loja online responsiva para a produção artesanal de ponches e doces tradicionais de Cabo Verde, da Delícias & Sabores de Fatu (Ribeirinha, São Vicente).

Projeto **SL-02 — Loja online com catálogo e pagamento por referência**, área temática *Sites e lojas online*.

## Problema

Os clientes têm dificuldade em descobrir e encomendar produtos artesanais de forma centralizada. As encomendas chegavam por mensagens dispersas, sem registo nem controlo de stock.

## Solução

Uma página única (HTML, CSS e JavaScript, sem servidor próprio) com:

- **Catálogo** de 14 produtos reais (ponches e doces), com fotografias, ingredientes, teor alcoólico e tamanhos.
- **Carrinho** com quantidades, cálculo do total e frete de entrega (200 esc, apenas para entregas).
- **Encomenda** com nome, telefone, e-mail, tipo de entrega, morada e forma de pagamento (referência ou transferência bancária, simulados no protótipo).
- **Envio por WhatsApp** com o pedido já escrito, para confirmação.
- **Registo automático** de cada encomenda numa folha de cálculo Google (aba *Encomendas*).
- **Inventário** com stock inicial, entradas, vendas calculadas automaticamente e alerta "Repor" quando o stock chega ao mínimo.
- **Painel da loja** (separado, protegido por senha), para ver o stock, o total do dia e as encomendas recentes, a partir do telemóvel.

## Critério de sucesso

Publicação da loja com catálogo funcional e testes de encomenda concluídos. Estado: loja pronta, com três encomendas de teste registadas na folha de cálculo; publicação pública ainda pendente.

## Estrutura do repositório

```
loja/index.html          Página da loja (catálogo, carrinho, encomenda)
apps-script/Codigo.gs    Código do Google Apps Script (registo de encomendas, inventário e painel)
dados-teste/             Dados fictícios: inventário inicial e encomendas de teste
assets/logo.svg          Logótipo
```

## Como pôr a funcionar

### 1. Folha de cálculo

Crie uma folha de cálculo Google com duas abas:

- **Encomendas**: cabeçalho na linha 1 (será criado automaticamente pelo código na primeira encomenda).
- **Inventário**: importe o ficheiro `dados-teste/inventario.csv` ou crie as colunas *Produto, Tamanho, Stock inicial, Entradas, Vendas, Stock atual, Mínimo, Alerta*.

### 2. Google Apps Script

1. Na folha, vá a **Extensões > Apps Script**.
2. Apague o conteúdo do editor e cole o conteúdo de `apps-script/Codigo.gs`.
3. Substitua `ALTERAR-PARA-SUA-SENHA` por uma senha sua, para o painel.
4. Clique em **Implementar > Nova implementação > App da Web**, com:
   - *Executar como*: **Eu**
   - *Quem tem acesso*: **Qualquer pessoa**
5. Copie o URL gerado (termina em `/exec`).

Para atualizar o código depois, use **Implementar > Gerir implementações > lápis > Nova versão**. O URL não muda.

### 3. Loja

1. Em `loja/index.html`, substitua `COLOQUE-AQUI-O-LINK-DO-APPS-SCRIPT` pelo URL copiado no passo anterior.
2. Abra o ficheiro no browser ou publique-o num serviço de páginas estáticas (por exemplo Netlify ou GitHub Pages).

### 4. Painel

Abra o URL do Apps Script acrescentando `?senha=` seguido da senha escolhida. Exemplo: `https://script.google.com/macros/s/.../exec?senha=SUA-SENHA`.

## Dados de teste

Todos os dados em `dados-teste/` são fictícios. Os nomes, telefones, e-mails e moradas das encomendas de teste não correspondem a clientes reais.

## Tecnologias

- HTML, CSS e JavaScript (sem frameworks)
- Google Sheets e Google Apps Script
- WhatsApp (ligação `wa.me` com o pedido pré-preenchido)

## Limitações conhecidas

- Os pagamentos por referência e transferência são simulados. Não há integração bancária.
- A senha do painel fica no código do Apps Script, pelo que deve ser uma senha só da loja.
- O painel não mostra gráficos; mostra stock, totais e encomendas recentes.

## Declaração de uso de IA

A loja, o painel e o código foram desenvolvidos com o apoio do **Claude** (Anthropic), em conversa. O conteúdo (textos, produtos, preços, fotografias e informação sobre os produtos) foi fornecido pela proprietária. O código foi testado pela autora.

## Autoria

Fátima Oliveira — Delícias & Sabores de Fatu
