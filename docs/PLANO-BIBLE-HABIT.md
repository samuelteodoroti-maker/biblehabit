# Plano Bible Habit

Corrija e complete o Bible Habit com tudo o que está abaixo. Antes de começar, salve este texto no projeto como docs/PLANO-BIBLE-HABIT.md, com uma caixa de marcar para cada item.

COMO TRABALHAR
- Faça tudo na ordem, da parte 1 à parte 8, sem esperar minha confirmação entre elas. Marque cada item no arquivo só depois de testar.
- Se não couber em uma resposta, termine o item atual, deixe o app funcionando e diga o que falta. Quando eu escrever "continue", siga do primeiro item não marcado.
- Nunca diga que algo está pronto sem ter testado. O que não der para testar, liste no final.

REGRAS
- Não apague nem altere dados de usuários por conta própria. Dados só são apagados quando a pessoa usa um botão do app para isso (conta, leitura, mensagem ou grupo). Mudanças no banco só acrescentam. Se for preciso apagar algo, pare e me pergunte.
- Toda tabela nova precisa de regras de acesso (RLS): cada pessoa só vê e altera o que é dela, e o grupo só vê o que foi compartilhado com ele. Confira também as regras das tabelas atuais.
- Chaves e senhas de serviço ficam só no servidor, nunca no código do site.
- Aproveite o que já existe (reading_logs, reading_passages, reading_plans, groups, reactions, log_reading_atomic, get_reading_stats). Não crie uma segunda forma de calcular ofensiva, dias lidos ou progresso.
- Mantenha a identidade visual. Textos em português do Brasil, simples e acolhedores, sem culpa nem cobrança.
- Nunca escreva texto bíblico de memória. Use só o arquivo indicado na parte 3.
- Tudo continua gratuito. Não invente depoimentos nem números.
- O app deve funcionar de 320 a 1920 px, no tema claro e no escuro, sem texto cortado nem rolagem lateral. Textos com no mínimo 12 px.


## PARTE 1: CONSERTOS
- [x] 1. Os títulos "Capítulos" e "Dias lidos" ficam cortados de 320 a 390 px e de 1024 a 1440 px. Ponha o ícone em cima, o título embaixo e permita quebra de linha.
- [x] 2. "Registrar como lido" não faz nada sem login. Leve para /auth com o aviso "Entre para registrar sua leitura". Com login, abra o registro já preenchido.
- [x] 3. "Faltam poucas horas para o fim do dia" aparece a qualquer hora. Mostre só depois das 20h, no fuso da pessoa, e se ela ainda não leu hoje.
- [ ] 4. O botão Compartilhar do plano gera /join/CÓDIGO ou /plan/ID, e essas páginas não existem (erro 404). Crie a página do convite com nome do plano, duração e o botão "Começar este plano". Não mostre dados de quem convidou. Depois do login, a pessoa volta ao convite.
- [ ] 5. 10 das 20 conquistas estão travadas no código e nunca são liberadas: Novo Testamento, Antigo Testamento, Sábio, Adorador, Dia Intensivo, Hábito em Grupo, Amigo na Leitura, Companheiros, Mentor Júnior e Mentor Sênior. Faça todas funcionarem com dados reais e libere para quem já cumpriu. "Bíblia Completa" deve contar capítulos únicos, não repetidos.
- [ ] 6. A página /achievements existe, mas nenhum botão leva até ela. Coloque no menu e em Progresso, com a data de cada conquista e quanto falta para a próxima conquista.
- [ ] 7. Um plano novo pode aparecer como "Meta concluída". Isso só pode aparecer quando a leitura do dia foi feita.
- [ ] 8. Abrir Ajustes muda o app para o tema claro sozinho em aparelhos com tema claro. O tema só muda quando a pessoa tocar no botão.
- [ ] 9. A versão aparece como 1.5.0 em um lugar e 1.6.0 em outro. Use uma fonte só. A faixa do topo mostra a versão mais nova, "Saber mais" abre /novidades, e visitante novo não vê a faixa. Retire a lista antiga de /updates, sem apagar o histórico de /novidades. Faça /updates e /updates/... redirecionarem para /novidades, e o link do Suporte abrir /novidades.
- [ ] 10. A janela "O que há de novo" só aparece para quem está logado e já usou uma versão anterior. Nunca em /auth.
- [ ] 11. Use a imagem de compartilhamento /bible-habit-og-v2.png em todas as páginas. A antiga, em storage.googleapis.com/gpt-engineer-file-uploads, tem palavras erradas: remova todas as referências. Cada página pública precisa de título e descrição próprios.
- [ ] 12. No Histórico, permita editar uma leitura, além de excluir. Troque as confirmações do navegador por janelas do próprio app.
- [ ] 13. No painel administrativo, "Sistema Estável" e "Online" são textos fixos. Ligue a uma verificação real ou remova.


## PARTE 2: PRIVACIDADE E CONTA
- [ ] 1. IMPORTANTE: as observações da leitura ("Alguma revelação ou dúvida?") aparecem para o grupo sem aviso. Torne todas privadas, inclusive as antigas. No registro, crie "Compartilhar esta observação com meus grupos", desligado por padrão. A proteção deve valer no banco, não só na tela.
- [ ] 2. "Esqueci minha senha" completo: pedir e-mail, receber link e criar senha nova. Mostre a mesma mensagem, exista ou não a conta.
- [ ] 3. Páginas públicas /privacidade e /termos, com link no cadastro, no menu e no Suporte. Descreva só os dados que o app realmente guarda. Contato: WhatsApp (21) 95933-1138.
- [ ] 4. Em Ajustes: "Baixar meus dados" e "Excluir minha conta", com confirmação e exclusão no servidor. Se a pessoa for dona de um grupo, ele passa ao membro mais antigo. Crie a página pública /excluir-conta explicando como pedir.
- [ ] 5. Grupos: botão para sair. O dono pode editar, remover membro e excluir o grupo. No chat: apagar a própria mensagem, denunciar e bloquear pessoa. As denúncias aparecem no painel administrativo.


## PARTE 3: BÍBLIA ALMEIDA EM DOMÍNIO PÚBLICO
- [ ] 1. Use a Almeida de 1911 com ortografia atualizada, liberada em domínio público (CC0). São 66 arquivos, um por livro, nesta pasta:
https://github.com/RomuloCSR/biblia-almeida-arc-1911-site/tree/443da2bfe516a6d4d0db4f89e561feb11c84e106/texto/json
Exemplo de arquivo direto:
https://raw.githubusercontent.com/RomuloCSR/biblia-almeida-arc-1911-site/443da2bfe516a6d4d0db4f89e561feb11c84e106/texto/json/01-GEN.json
Cada item tem livro, cap, vers e texto. Atenção: 1 e 2 Tessalonicenses são 1TS e 2TS no app, mas 52-1TH e 53-2TH nos arquivos.
- [ ] 2. Guarde os arquivos dentro do projeto, um por livro, carregados só quando a pessoa abrir. Confira: 66 livros, 1.189 capítulos e 31.104 versículos. Se não conseguir baixar, pule esta parte, siga para a próxima e me avise. Nesse caso, escreva no botão "Ver o contexto (NTLH)", porque hoje ele abre outra tradução sem avisar.
- [ ] 3. Único ajuste: Apocalipse 12 tem 18 versículos no arquivo e 17 no app. Junte o 12:18 ao começo do 13:1, para o progresso continuar certo. Não mude nenhuma outra palavra.
- [ ] 4. Os 86 versículos do dia aparecem como "Almeida (domínio público)", mas vários são iguais à Almeida Revista e Atualizada, que tem direitos autorais. Mantenha as referências e troque todos os textos pelos desse arquivo.
- [ ] 5. Em todo lugar que mostrar texto bíblico, escreva "Almeida 1911". Em Ajustes: "Bíblia Almeida, edição de 1911, em domínio público, com ortografia atualizada pelo projeto biblialivre.app.br". Não use os nomes ARA, ARC ou SBB.
- [ ] 6. Leitor: escolher livro e capítulo, anterior e próximo, tamanho da letra, tema claro, escuro e sépia, continuar de onde parei e busca por palavra ou referência.
- [ ] 7. No fim do capítulo, "Marcar como lido" registra a leitura. A leitura do dia e "Ver o contexto" abrem no leitor do app. O YouVersion fica como opção secundária.
- [ ] 8. Em cada versículo: destacar em 4 cores, salvar, anotar, copiar e compartilhar. Tudo privado.
- [ ] 9. Permita baixar livros para ler sem internet. Leituras marcadas sem internet são enviadas quando a conexão voltar, sem duplicar.


## PARTE 4: HÁBITO DIÁRIO
- [ ] 1. Lembrete de verdade. Hoje o botão só salva a escolha no aparelho e nenhuma notificação é enviada. Use Web Push: guarde a inscrição e o horário no banco, trate o evento "push" no sw.js e envie por tarefa agendada no servidor, no fuso da pessoa. No máximo 1 por dia, e nunca para quem já leu. Tocar na notificação abre a leitura do dia. Inclua "Enviar notificação de teste".
- [ ] 2. No iPhone, o aviso só funciona com o app na Tela de Início (iOS 16.4 ou mais novo). Mostre o passo a passo antes de pedir permissão, e só peça depois de um toque da pessoa.
- [ ] 3. Visitante sem login vê um painel cheio de zeros. Crie uma página de boas-vindas em "/": o que é o app, 3 benefícios, telas com dados de exemplo, versículo do dia, "Começar grátis" e "Já tenho conta". Quem está logado continua vendo a tela atual.
- [ ] 4. Depois do cadastro, 3 telas rápidas que podem ser puladas: objetivo, tempo por dia e horário do lembrete. No fim, sugira um plano.
- [ ] 5. Botão "Li a leitura de hoje", com desfazer. O formulário completo continua e já abre no próximo capítulo.
- [ ] 6. Um dia de graça por semana, usado sozinho quando a pessoa perde um único dia. A ofensiva continua, o calendário mostra uma marca diferente e o dia não conta como lido.
- [ ] 7. Quem ficou dias sem ler recebe "Que bom ter você de volta", sem destacar a perda.


## PARTE 5: PLANOS DE LEITURA
- [ ] 1. Planos prontos, começando em um toque: João em 21 dias, Provérbios em 31, Evangelhos em 30, Salmos e Provérbios em 60, Novo Testamento em 90, Bíblia em 1 ano e Bíblia em 2 anos. Continue permitindo criar o próprio.
- [ ] 2. Cada plano diz o que ler em cada dia, com os capítulos em ordem e divididos por igual. Mostre "Hoje: João 4" na tela inicial e a lista completa no plano.
- [ ] 3. O dia fica feito quando a leitura for registrada, usando o registro que já existe.
- [ ] 4. Para quem atrasou: "Reorganizar a partir de hoje" ou "Continuar de onde parei". Permita pausar, concluir e recomeçar, com uma tela de comemoração ao concluir.


## PARTE 6: GRUPOS
- [ ] 1. Convite por link e QR code, além do código atual.
- [ ] 2. O grupo pode seguir um plano junto, mostrando quem já leu hoje e uma meta coletiva.
- [ ] 3. Ranking opcional por grupo, e cada pessoa pode escolher não aparecer.
- [ ] 4. Mural de oração: pedir oração, tocar em "Estou orando" e marcar como respondida.
- [ ] 5. Avisos opcionais do grupo, no máximo um resumo por dia.


## PARTE 7: CRESCIMENTO PESSOAL
- [ ] 1. Diário devocional privado, ligado à leitura do dia: "O que chamou minha atenção?", "O que vou praticar?" e "Minha oração". Com busca e lista por data.
- [ ] 2. Pedidos de oração pessoais, com lembrete opcional e "Respondida em".
- [ ] 3. Memorização: a pessoa salva um versículo e o app revisa em 1, 3, 7, 14 e 30 dias, escondendo palavras aos poucos.
- [ ] 4. Mapa da Bíblia em Progresso: os 66 livros com os capítulos lidos pintados.
- [ ] 5. Retrospectiva do mês e do ano, só com dados reais.
- [ ] 6. Imagens para compartilhar (versículo, conquista, plano concluído) em formato de story e de post. Nunca inclua observações, orações ou nomes de outras pessoas.


## PARTE 8: ACABAMENTO E TESTE FINAL
- [ ] 1. Contraste mínimo de 4,5, botões com nome para leitor de tela, uso por teclado e opção de reduzir animações.
- [ ] 2. Mensagens claras para tela vazia, carregando, sem internet e erro com "Tentar de novo".
- [ ] 3. Sitemap com as páginas públicas.
- [ ] 4. Teste com 2 contas de teste: cadastro, senha, lembrete, plano, convite, leitor, grupo, privacidade das observações e exclusão de conta. Apague só essas contas no final.
- [ ] 5. Registre a versão nova em /novidades só com o que ficou pronto.
- [ ] 6. No final, me responda com 5 listas: o que ficou pronto, o que foi testado, o que não deu para testar, o que precisa de mim e o que falta para publicar na Google Play e na App Store. Não publique nas lojas.
