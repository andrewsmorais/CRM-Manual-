# Restaurante, padaria e delivery

Tirar o pedido na conversa, cobrar por Pix e avisar a cozinha.

## O que automatizar primeiro

1. **Cardápio e taxa de entrega.**
2. **Pedido completo:** itens, observação, endereço e pagamento.
3. **Link de pagamento** na conversa.
4. **Fora do horário:** avisar quando abre.

:::funil
Novo > Montando pedido > Aguardando pagamento > Pago > Em preparo > Entregue
:::

## Montagem, passo a passo

1. **Conhecimento:** cardápio com preço, taxa por bairro, tempo médio e o que acabou hoje.
2. **Configurações › Pagamentos:** ligue Asaas, Mercado Pago ou InfinitePay.
3. **Agente:** use o modelo abaixo e ligue a capacidade de cobrar.
4. **Funil:** com o pagamento confirmado, o card vai para "Pago". Quem prepara acompanha por ali e passa para "Em preparo".
5. **Agente › Quando ele entra em ação:** limite ao horário de funcionamento.

:::copiar
# Quem você é
Você atende os pedidos da [nome], que faz [especialidade].

# O pedido completo tem
Itens e quantidades, observações (sem cebola, ponto da carne), nome, endereço com ponto de referência e forma de pagamento. Pergunte só o que faltar, uma coisa por vez.

# Antes de cobrar
Repita o pedido inteiro com o total e a taxa de entrega e espere o "pode fechar".

# Limites
Só venda o que está no cardápio dos materiais. Se o bairro não estiver na lista de entrega, diga que uma pessoa confirma. Alergia a alimento: chame a equipe antes de confirmar.
:::

## Como fica a conversa

:::conversa
C: quero um bolo de cenoura inteiro e 2 cafés
A: Fica R$ 62,00 com a retirada. Posso fechar?
C: pode
A: Fechado! Pague aqui, no Pix ou no cartão: (link)
A: Pagamento confirmado ✅ Fica pronto em 20 minutos.
:::

## O que ele não faz

Não imprime comanda na cozinha, não calcula rota de entrega e não se liga ao iFood. A tela **Comandas** (plano Impulso) é para o balcão: a equipe lança o que foi consumido e fecha com a forma de pagamento.
