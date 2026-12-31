# Como fizemos o sistema

De onde veio, como as partes conversam e como uma mudança chega ao ar.

## De onde veio

O ChatAI Online nasceu do **DeskcommCRM**, um CRM brasileiro de código aberto com licença MIT, que permite usar, mudar e vender. Sobre ele construímos o que é nosso: planos e cobrança, a página de vendas, recuperação de vendas, cobrança pelo agente, modelos por ramo, redes sociais, painel do dono e o assistente de ajuda.

O jeito de usar foi inspirado em produtos que o mercado já conhece, como a Umbler Talk no atendimento e o ManyChat nos fluxos. Inspirado quer dizer que estudamos como funcionam. Nenhum código foi copiado deles.

## As duas casas

| Endereço | O que é |
|---|---|
| **chataionline.io** | A página de vendas, com os planos, o pagamento e o cadastro |
| **crm.chataionline.io** | O sistema que o cliente usa |

São dois projetos separados. A página cobra e cria a conta. O CRM reconhece o plano e libera os recursos.

## Do que é feito

| Parte | Tecnologia |
|---|---|
| Telas e servidor | Next.js e React, em TypeScript |
| Banco de dados | Postgres, no Supabase |
| Trabalhador de fundo | Um programa que roda ao lado, para responder com IA e enviar mensagens |
| Relógio | Um programa que acorda tarefas: lembretes, follow-ups, conferência de pagamento |
| Fila rápida | Redis |
| WhatsApp | WAHA, por QR Code, ou a API oficial |
| Porta de entrada | Caddy, que cuida do cadeado do site |

Cada parte roda numa caixa separada, com Docker. Se uma cai, as outras continuam.

## O caminho de uma mensagem

1. O cliente escreve no WhatsApp.
2. A ponte entrega ao CRM, que confere se o aviso é verdadeiro.
3. O CRM descobre de qual empresa é o número e guarda contato, conversa e mensagem.
4. O chatbot ligado naquele número tem a vez primeiro. Se não houver, vai para o agente de IA.
5. O agente lê as instruções, procura no Conhecimento e decide: responder, marcar, cobrar, mover o card ou chamar uma pessoa.
6. Antes de sair, a resposta passa por conferências: não vazar assunto interno, não prometer o que não pode e respeitar quem pediu para parar.
7. A mensagem sai num ritmo humano, para proteger o número.
8. A tela da equipe atualiza na hora.

## Como uma mudança chega ao ar

1. A mudança é escrita numa cópia separada do código.
2. Testes automáticos conferem tudo: são mais de dois mil e seiscentos arquivos de teste, inclusive um robô que usa as telas como uma pessoa.
3. Só com tudo verde ela entra no código principal.
4. As mudanças são juntadas numa **versão** numerada, com a lista do que mudou.
5. O servidor é atualizado por comando, primeiro o CRM e depois a página.

## As decisões que guiam o produto

- O cliente **nunca vê** chave, modelo nem limite de IA. Ele contrata atendimento, não tecnologia.
- O chatbot não gasta IA. O agente gasta. Por isso os dois existem.
- Disparo em massa fica desligado: protege o número do cliente.
- Recurso que gasta dinheiro de fora é extra, nunca escondido no plano.
- Não anunciar o que ainda não foi aprovado ou testado.
- A IA nunca inventa preço. Se não sabe, chama uma pessoa.
