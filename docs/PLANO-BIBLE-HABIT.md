# Plano Bible Habit

Termine o Bible Habit com tudo o que está abaixo. Isto substitui qualquer plano anterior, inclusive docs/PLANO-BIBLE-HABIT.md. Salve este texto nesse arquivo, com uma caixa de marcar para cada item.

COMO TRABALHAR
- Faça tudo na ordem, sem esperar minha confirmação entre as partes. Marque cada item só depois de testar.
- Se não couber em uma resposta, termine o item atual, deixe o app funcionando e diga o que falta. Quando eu escrever "continue", siga do primeiro item não marcado.
- Mantenha a logo em selo, a imagem bible-habit-og-v3.png, o visual atual e as leituras do ano litúrgico. Estão certos: não mude.
- Não apague dados de usuários por conta própria. Mudanças no banco só acrescentam. Toda tabela nova precisa de RLS: cada pessoa vê só o que é dela, e o grupo vê só o que foi compartilhado.
- Use o registro de leitura que já existe. Não crie outra forma de calcular ofensiva ou progresso.
- Nunca escreva texto bíblico de memória. Não invente números nem depoimentos. Tudo continua gratuito.


## PARTE 1: AJUSTES NO QUE JÁ ESTÁ NO AR
- [x] 1. No menu de baixo, "Comunidade" aparece cortado ("Comunid...") em 320 e 390 px. Troque o texto por "Grupos".
- [x] 2. A tela Ano litúrgico tem margem de 40 px, o dobro das outras. Use 20 px (16 px em telas menores que 350 px).
- [x] 3. Suporte e Apoie ainda têm cartão dentro de cartão, textos centralizados e títulos que começam em 3 distâncias diferentes. Deixe no padrão da tela inicial: tudo à esquerda, na mesma margem, separado por linhas finas.
- [x] 4. Retire as etiquetas em maiúsculas que sobraram, como "LINKS RÁPIDOS", "OU CONTINUE COM", "LEITURA DE HOJE" e "VERSÃO". Nenhum texto menor que 12 px.
- [ ] 5. A faixa do topo ainda anuncia a versão 1.5.0. Use a versão mais nova de /novidades. A faixa e a janela "O que há de novo" só aparecem para quem está logado e já usou uma versão anterior.
- [x] 6. O versículo do dia diz "Almeida", mas "Ler Hebreus 13" abre a NTLH no YouVersion. A Parte 3 resolve: o botão deve abrir o leitor do app.
- [ ] 7. Ano litúrgico: hoje a tela só mostra as leituras. Falta seguir de verdade: botão para começar cada tempo e o "Ano completo", progresso salvo por ano, "Leituras anteriores" e a opção "Mostrar o ano litúrgico na tela inicial" em Ajustes.
- [ ] 8. Fundamentos: hoje os três planos são só uma lista de links. Permita começar, marcar cada dia como lido, ver o andamento e concluir.


Feito, mas falta testar com uma conta (não marcado): Parte 1 itens 5, 7 e 8; Parte 3 itens 6, 7 e 8.

## PARTE 2: CONTA E PRIVACIDADE
- [ ] 1. "Esqueci minha senha" completo: pedir e-mail, receber link e criar senha nova. Mostre a mesma mensagem, exista ou não a conta.
- [ ] 2. Páginas públicas /privacidade e /termos, com link no cadastro, no menu e no Suporte. Descreva só os dados que o app realmente guarda. Contato: WhatsApp (21) 95933-1138.
- [ ] 3. Em Ajustes: "Baixar meus dados" e "Excluir minha conta", com confirmação e exclusão no servidor. Se a pessoa for dona de um grupo, ele passa ao membro mais antigo. Crie a página pública /excluir-conta explicando como pedir.
- [ ] 4. Grupos: botão para sair. O dono pode editar, remover membro e excluir o grupo. No chat: apagar a própria mensagem, denunciar e bloquear pessoa. As denúncias aparecem no painel administrativo.


## PARTE 3: A BÍBLIA DENTRO DO APP
- [x] 1. Use a Almeida de 1911 com ortografia atualizada, em domínio público (CC0). São 66 arquivos, um por livro:
https://github.com/RomuloCSR/biblia-almeida-arc-1911-site/tree/443da2bfe516a6d4d0db4f89e561feb11c84e106/texto/json
Exemplo: https://raw.githubusercontent.com/RomuloCSR/biblia-almeida-arc-1911-site/443da2bfe516a6d4d0db4f89e561feb11c84e106/texto/json/01-GEN.json
Cada item tem livro, cap, vers e texto. 1 e 2 Tessalonicenses são 1TS e 2TS no app, mas 52-1TH e 53-2TH nos arquivos.
- [x] 2. Guarde os arquivos no projeto, carregados só quando a pessoa abrir o livro. Confira: 66 livros, 1.189 capítulos e 31.104 versículos. Se não conseguir baixar, pule esta parte e me avise.
- [x] 3. Único ajuste: junte Apocalipse 12:18 ao começo do 13:1, para bater com a contagem do app. Não mude nenhuma outra palavra.
- [x] 4. Troque os 86 textos do versículo do dia pelos desse arquivo, mantendo as referências. Vários textos atuais são iguais aos de uma tradução com direitos autorais.
- [x] 5. Onde houver texto bíblico, escreva "Almeida 1911". Em Ajustes: "Bíblia Almeida, edição de 1911, em domínio público, com ortografia atualizada pelo projeto biblialivre.app.br".
- [ ] 6. Leitor em tela cheia cor de papel: escolher livro e capítulo, anterior e próximo, tamanho da letra, busca, continuar de onde parei e "Marcar como lido" no fim. Todos os botões de leitura do app abrem nele. O YouVersion vira opção secundária.
- [ ] 7. Em cada versículo: destacar em 4 cores, salvar, anotar, copiar e compartilhar. Tudo privado.
- [ ] 8. Permita baixar livros para ler sem internet. Leituras marcadas sem internet são enviadas depois, sem duplicar.


## PARTE 4: HÁBITO DIÁRIO
- [ ] 1. Lembrete de verdade. Hoje o botão só salva a escolha no aparelho e nenhuma notificação é enviada. Use Web Push: guarde a inscrição e o horário no banco, trate o evento "push" no sw.js e envie por tarefa agendada no servidor, no fuso da pessoa. No máximo 1 por dia, nunca para quem já leu. Tocar abre a leitura do dia. Inclua "Enviar notificação de teste". As chaves ficam só no servidor.
- [ ] 2. No iPhone, o aviso só funciona com o app na Tela de Início (iOS 16.4 ou mais novo). Mostre o passo a passo antes de pedir permissão, e só peça depois de um toque.
- [ ] 3. Visitante sem login vê um painel zerado. Crie uma página de boas-vindas em "/": o que é o app, 3 benefícios, telas com dados de exemplo, "Começar grátis" e "Já tenho conta". Quem está logado continua vendo a tela atual.
- [ ] 4. Depois do cadastro, 3 telas rápidas que podem ser puladas: objetivo, tempo por dia e horário do lembrete. No fim, sugira um plano.
- [ ] 5. Um dia de graça por semana, usado sozinho quando a pessoa perde um único dia. A ofensiva continua, o calendário mostra uma marca diferente e o dia não conta como lido.
- [ ] 6. Quem ficou dias sem ler recebe "Que bom ter você de volta", sem destacar a perda.


## PARTE 5: PLANOS, CONQUISTAS E HISTÓRICO
- [ ] 1. Planos prontos em um toque: João em 21 dias, Provérbios em 31, Evangelhos em 30, Salmos e Provérbios em 60, Novo Testamento em 90, Bíblia em 1 ano e Bíblia em 2 anos. Cada um diz o que ler por dia, com os capítulos em ordem e divididos por igual.
- [ ] 2. Para quem atrasou: "Reorganizar a partir de hoje" ou "Continuar de onde parei". Permita pausar, concluir e recomeçar.
- [ ] 3. Um plano novo aparece como "Meta concluída" sem ninguém ter lido. Só mostre isso quando a leitura do dia foi feita.
- [ ] 4. O botão Compartilhar do plano gera /join/CÓDIGO ou /plan/ID, e essas páginas não existem (erro 404). Crie a página do convite com nome do plano, duração e "Começar este plano", sem dados de quem convidou. Depois do login, a pessoa volta ao convite.
- [ ] 5. 10 das 20 conquistas nunca são liberadas: Novo Testamento, Antigo Testamento, Sábio, Adorador, Dia Intensivo, Hábito em Grupo, Amigo na Leitura, Companheiros, Mentor Júnior e Mentor Sênior. Faça funcionarem com dados reais e libere para quem já cumpriu. "Bíblia Completa" conta capítulos únicos.
- [ ] 6. Nenhum botão leva à página /achievements. Coloque no menu e em Progresso.
- [ ] 7. No Histórico, permita editar uma leitura. Troque as confirmações do navegador por janelas do app.


## PARTE 6: GRUPOS E CRESCIMENTO
- [ ] 1. Grupos: convite por link e QR code, plano em conjunto com quem já leu hoje, ranking opcional e mural de oração com "Estou orando" e "Respondida".
- [ ] 2. Diário devocional privado ligado à leitura do dia: "O que chamou minha atenção?", "O que vou praticar?" e "Minha oração".
- [ ] 3. Pedidos de oração pessoais, memorização de versículos (revisão em 1, 3, 7, 14 e 30 dias) e retrospectiva do mês e do ano.
- [ ] 4. Imagens para compartilhar versículo, conquista e plano concluído, com a logo em selo. Nunca inclua anotações, orações ou nomes de outras pessoas.


## PARTE 7: TESTE FINAL
- [ ] 1. Abra todas as telas em 320, 360, 390 e 430 px, nos dois temas, com conta nova e com conta cheia. Nada cortado, sobreposto ou fora da margem.
- [ ] 2. Teste com 2 contas de teste: cadastro, senha, lembrete, planos, convite, leitor, grupo, privacidade das observações e exclusão de conta. Apague só essas contas no final.
- [ ] 3. Rode a verificação de segurança.
- [ ] 4. Registre em /novidades só o que ficou pronto. Responda com: o que ficou pronto, o que foi testado, o que não deu para testar, o que precisa de mim e o que falta para publicar na Google Play e na App Store. Não publique nas lojas.
