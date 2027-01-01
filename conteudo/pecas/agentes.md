# Agentes de IA

O atendente virtual que conversa livremente, entende o que a pessoa quer e responde com o que você ensinou.

![A lista de agentes, com o que está publicado e o que é rascunho](foto:ai_agents)

## O que ele faz

- Tira dúvida consultando os materiais de **Conhecimento**.
- Pergunta o que falta e qualifica o interessado.
- Marca horário na **Agenda**.
- Move o card no **Funil**.
- Manda o link de pagamento, se o banco estiver ligado.
- Chama uma pessoa quando você disser que é hora.

:::conversa
C: quanto custa a coloração?
A: A coloração é R$ 180,00. Você fez alguma química nos últimos três meses?
C: fiz progressiva mês passado
A: Obrigada por avisar! Nesse caso a nossa equipe avalia com você antes. Já chamei a Bia, ela responde por aqui.
:::

## Um agente é feito de cinco partes

| Parte | Pergunta que ela responde | Se você esquecer |
|---|---|---|
| **Instruções** | Quem ele é e como decide? | Responde de forma genérica |
| **Conhecimento** | O que ele sabe do negócio? | Diz que vai confirmar tudo |
| **Capacidades** | O que ele pode fazer? | Conversa, mas não marca nem cobra |
| **Número** | Por onde ele atende? | Fica salvo, mas não responde |
| **Publicação** | Qual versão vale? | O cliente não vê a sua mudança |

## Como criar

![A página de um agente, onde ficam as instruções, as capacidades e o número](foto:x_agente-aberto)

1. Abra **Agente de IA › Agentes › Novo agente**.
2. Em "Qual é o objetivo deste agente?", escolha Atendimento, Vendas, Suporte ou Agendamento e aplique o modelo.
3. Dê um nome e escolha o "Jeito de falar".
4. Em "As instruções dele", cole o [modelo de prompt](/guias/escrever-prompt-do-agente/) já preenchido.
5. Em "O que o agente pode fazer", ligue só os pacotes que ele vai usar.
6. Marque os materiais que ele consulta e o "Número conectado".
7. Salve, abra a aba **Teste** e converse como cliente.
8. Clique em **Publicar**.

## Que agente criar

| Tipo | Quando usar | O que ligar |
|---|---|---|
| **Recepção** | Muita pergunta repetida | Atender e responder, passar para um humano |
| **Agendamento** | Salão, clínica, aula experimental | Agenda e os tipos de agendamento |
| **Vendas** | Loja, curso, delivery | Vender e mover o funil, pagamento |
| **Pós-venda** | "Cadê meu pedido", troca, garantia | Passar para um humano com regra clara |

Comece com **um só**. Dois agentes no mesmo número pedem um [roteador](/guias/follow-up-e-roteadores/).

## Frases que melhoram qualquer agente

:::copiar
- Faça uma pergunta por vez e espere a resposta.
- Ofereça duas opções em vez de perguntar "quando você quer?".
- Se a informação não estiver nos materiais, diga que uma pessoa da equipe confirma. Não estime.
- Em reclamação, peça desculpas pelo transtorno, não discuta e chame a equipe.
- Termine cada resposta com o próximo passo.
:::

## Como melhorar depois de publicar

1. Leia dez conversas por semana em **Conversas**.
2. Errou uma informação: corrija em **Conhecimento**.
3. Errou o comportamento: corrija uma frase nas instruções.
4. Teste a mesma pergunta e publique de novo.
5. Ficou pior? Em **Histórico**, use **Reverter**.

## Erros comuns

- Colocar preço dentro das instruções. Ele muda e ninguém lembra de trocar.
- Ligar todas as capacidades. Com mais de 27, o agente se atrapalha.
- Salvar e achar que já vale. Só vale depois de **Publicar**.
- Instruções que se contradizem, como "seja breve" e "explique tudo em detalhes".

Todos os botões dessa tela estão em [Agentes](/telas/ai-agents/).
