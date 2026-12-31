# Loja virtual: vender e recuperar pelo WhatsApp

Para roupa, acessório, cosmético, suplemento, eletrônico, casa, pet e dropshipping.

## O que automatizar primeiro

1. **Pix gerado e não pago.** É a venda mais fácil de salvar: a pessoa já decidiu.
2. **Carrinho abandonado.**
3. **Dúvida antes da compra:** tamanho, prazo, troca.
4. **Depois da compra:** "cadê meu pedido" e pedido de avaliação.

:::funil
Novo > Escolhendo > Carrinho abandonado > Aguardando pagamento > Pago > Pós-venda
:::

## Qual loja liga em quê

| Loja | O que ela avisa | Como liga |
|---|---|---|
| **Shopify** | Carrinho, pedido, pagamento e cancelamento | Webhook |
| **Yampi** | Carrinho, pedido, pagamento e recusa | Webhook |
| **WooCommerce** | Pedido criado e atualizado (não avisa carrinho) | Webhook |
| **CartPanda** | Pedidos | Webhook |
| **Wix** | O que você escolher nas Automações do Wix | Automação |
| **Nuvemshop** | Pedidos | Código da loja, na tela Nuvemshop (ainda em validação) |

O passo de cada uma está em [Conectar a loja](/guias/conectar-loja/).

## Montagem, passo a passo

1. **Conexões:** ligue o número da loja.
2. **Webhooks › Receber dados › Nova fonte:** escolha o funil e copie o endereço.
3. **Na loja:** cole o endereço e marque os eventos.
4. **Na mesma fonte:** clique em **Ativar recuperação de vendas**. O sistema cria as etapas e três mensagens prontas: carrinho (30 minutos depois), Pix não pago (15 minutos depois) e pagamento confirmado.
5. **Leia os textos** e clique em **Ligar as mensagens**.
6. **Conhecimento:** suba tabela de medidas, prazo por região, troca e devolução.
7. **Agente:** use o modelo abaixo.
8. **Pagamentos:** ligue o banco, se quiser que o agente gere o link na conversa.
9. **Faça uma compra de teste** e confira em "Últimos recebimentos".

## Modelo para o agente

:::copiar
# Quem você é
Você atende os clientes da [loja], que vende [produtos]. Seu nome é [nome]. Fale de um jeito próximo e direto.

# O que você faz primeiro
Entenda, uma pergunta por vez: o que a pessoa procura, tamanho ou modelo, e para quando precisa.

# Como você decide o próximo passo
- Quer comprar: mande o link do produto e pergunte se ficou alguma dúvida.
- Está em dúvida de tamanho: pergunte altura e peso e use a tabela de medidas.
- Pergunta do pedido: peça o número do pedido e chame uma pessoa da equipe.

# Limites
Não prometa desconto, estoque nem data de entrega que não esteja nos materiais. Em reclamação ou defeito, chame uma pessoa da equipe na hora.

# Estilo
Mensagens curtas, uma pergunta por vez.
:::

## Como fica a conversa

:::conversa
A: Oi, Júlia! Vi que o seu Pix do vestido midi ainda não caiu. Quer que eu mande de novo?
C: quero, mas tô em dúvida se o M serve
A: Qual é a sua altura e o seu peso? Eu confiro na tabela de medidas para você.
C: 1,65 e 62kg
A: Pela tabela, o M é o seu tamanho. Se não servir, a primeira troca é por nossa conta. Segue o link: (link)
:::

## O que acompanhar

- **Análise › Vendas da loja:** quem abandonou, quem gerou Pix e quem pagou.
- **Análise › Vendas por campanha:** qual anúncio trouxe venda de verdade.

## Erros comuns

- Mandar três lembretes no mesmo dia. Um ou dois resolvem, o resto irrita e arrisca o número.
- Dar desconto na primeira mensagem. Ensina o cliente a abandonar o carrinho.
- Deixar prazo de entrega antigo no conhecimento.
