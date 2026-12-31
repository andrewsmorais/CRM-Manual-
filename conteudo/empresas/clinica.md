# Clínica e consultório

Marcação, confirmação e triagem, sem deixar a IA dar orientação de saúde.

## O que automatizar primeiro

1. **Perguntas repetidas:** convênio, endereço, preparo, valor da consulta.
2. **Marcação** por especialidade.
3. **Confirmação** antes da consulta.
4. **Retorno** no prazo certo.

:::funil
Novo > Triagem > Agendado > Confirmado > Compareceu > Retorno
:::

## Montagem, passo a passo

1. **Tipos de agendamento:** consulta, retorno e exame, cada um com a duração.
2. **Equipe:** um usuário por profissional, com os horários publicados.
3. **Montar meu atendimento › Clínica ou Dentista.** O texto já sai com a regra de não orientar sobre saúde.
4. **Conhecimento:** convênios aceitos, preparo de cada exame, documentos e endereço.
5. **Setores:** separe recepção, financeiro e exames, se houver mais de uma pessoa.
6. **Permissões:** esconda o telefone do paciente de quem não precisa ver.

:::aviso
**Regra que não se tira:** a IA não dá diagnóstico, não interpreta exame, não sugere remédio e não diz se é grave. Diante de sintoma forte, ela orienta a procurar atendimento de urgência e chama a equipe na hora.
:::

## Como fica a conversa

:::conversa
C: vocês atendem convênio?
A: Atendemos sim: a lista completa eu te mando em seguida. É para consulta ou retorno?
C: consulta, cardiologia. tô com dor no peito desde cedo
A: Dor no peito precisa ser vista agora. Procure um pronto-socorro ou ligue 192. Já avisei a nossa equipe, que vai falar com você.
:::

## Cuidado com os dados

Conversa de paciente é dado sensível pela LGPD. Dê a cada pessoa o próprio usuário, nunca uma senha para todos, e use **Configurações › LGPD** quando alguém pedir cópia ou exclusão.
