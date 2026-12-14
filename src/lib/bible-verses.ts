/**
 * Lista curada de referências para o "Versículo do dia".
 *
 * Cada item guarda a referência (livro USFM, capítulo e versículo) e o texto
 * copiado de public/bible (Almeida 1911, domínio público, ortografia atualizada
 * pelo projeto biblialivre.app.br). Um teste confere que cada texto é igual ao arquivo.
 *
 * Nenhum texto é gerado automaticamente: se uma referência não tiver texto
 * disponível, exibimos apenas a referência e o link para leitura autorizada.
 */
export interface DailyVerse {
  /** Código USFM estável do livro (GEN, PSA, JHN...). */
  bookId: string;
  /** Nome do livro em português, igual ao cânon. */
  book: string;
  chapter: number;
  verse: number;
  reference: string;
  /** Texto em Almeida de domínio público. */
  text: string;
  theme: string;
  active?: boolean;
}

type Seed = [bookId: string, book: string, chapter: number, verse: number, theme: string, text: string];

const SEEDS: Seed[] = [
  ["JHN", "João", 3, 16, "Amor", "Porque Deus amou o mundo de tal maneira, que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna."],
  ["PSA", "Salmos", 23, 1, "Cuidado", "O Senhor é o meu pastor, nada me faltará."],
  ["PHP", "Filipenses", 4, 13, "Força", "Posso todas as coisas naquele que me fortalece."],
  ["ROM", "Romanos", 8, 28, "Providência", "E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus, daqueles que são chamados por seu decreto."],
  ["JER", "Jeremias", 29, 11, "Esperança", "Porque eu bem sei os pensamentos que eu penso de vós, diz o Senhor; pensamentos de paz, e não de mal, para vos dar o fim que esperais."],
  ["MAT", "Mateus", 6, 33, "Prioridade", "Mas buscai primeiro o reino de Deus, e a sua justiça, e todas estas coisas vos serão acrescentadas."],
  ["PSA", "Salmos", 46, 1, "Refúgio", "Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia."],
  ["PRO", "Provérbios", 3, 5, "Confiança", "Confia no Senhor com todo o teu coração, e não te estribes no teu próprio entendimento."],
  ["ISA", "Isaías", 40, 31, "Renovo", "Mas os que esperam no Senhor renovarão as forças, subirão com asas como águias: correrão, e não se cansarão; caminharão, e não se fatigarão."],
  ["JOS", "Josué", 1, 9, "Coragem", "Não to mandei eu? esforça-te, e tem bom ânimo; não pasmes, nem te espantes: porque o Senhor teu Deus é contigo, por onde quer que andares."],
  ["PSA", "Salmos", 119, 105, "Palavra", "A tua palavra é uma lâmpada para os meus pés e uma luz para o meu caminho."],
  ["2TI", "2 Timóteo", 1, 7, "Ânimo", "Porque Deus não nos deu o espírito de temor, mas de fortaleza, e de amor, e de moderação."],
  ["GAL", "Gálatas", 5, 22, "Fruto", "Mas o fruto do Espírito é caridade, gozo, paz, longanimidade, benignidade, bondade, fé, mansidão, temperança."],
  ["1CO", "1 Coríntios", 13, 4, "Amor", "A caridade é sofredora, é benigna: a caridade não é invejosa: a caridade não trata com leviandade, não se ensoberbece,"],
  ["HEB", "Hebreus", 11, 1, "Fé", "Ora, a fé é o firme fundamento das coisas que se esperam, e a prova das coisas que se não veem."],
  ["PSA", "Salmos", 37, 4, "Deleite", "Deleita-te também no Senhor, e te concederá os desejos do teu coração."],
  ["MAT", "Mateus", 11, 28, "Descanso", "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei."],
  ["EPH", "Efésios", 2, 8, "Graça", "Porque pela graça sois salvos, por meio da fé; e isto não vem de vós; é dom de Deus."],
  ["1PE", "1 Pedro", 5, 7, "Cuidado", "Lançando sobre ele toda a vossa solicitude, porque ele tem cuidado de vós."],
  ["PSA", "Salmos", 121, 1, "Socorro", "Levantarei os meus olhos para os montes, de onde vem a minha salvação."],
  ["JHN", "João", 1, 1, "Verbo", "No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus."],
  ["JHN", "João", 14, 6, "Caminho", "Disse-lhe Jesus: Eu sou o caminho, e a verdade e a vida. Ninguém vem ao Pai, senão por mim."],
  ["JHN", "João", 15, 5, "Comunhão", "Eu sou a videira, vós as varas: quem está em mim, e eu nele, esse dá muito fruto; porque sem mim nada podeis fazer."],
  ["JHN", "João", 16, 33, "Paz", "Tenho-vos dito estas coisas, para que em mim tenhais paz; no mundo tereis aflição, mas tende bom ânimo, eu venci o mundo."],
  ["PSA", "Salmos", 1, 1, "Sabedoria", "Bem-aventurado o varão que não anda no conselho dos ímpios, nem está no caminho dos pecadores, nem se assenta no assento dos escarnecedores."],
  ["PSA", "Salmos", 27, 1, "Luz", "O Senhor é a minha luz e a minha salvação; a quem temerei? O Senhor é a força da minha vida; de quem me recearei?"],
  ["PSA", "Salmos", 34, 8, "Bondade", "Provai, e vede que o Senhor é bom; bem-aventurado o homem que nele confia."],
  ["PSA", "Salmos", 91, 1, "Proteção", "Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará."],
  ["PSA", "Salmos", 103, 2, "Gratidão", "Bendize, ó alma minha, ao Senhor, e não te esqueças de nenhum de seus benefícios."],
  ["PSA", "Salmos", 118, 24, "Alegria", "Este é o dia que fez o Senhor: regozijemo-nos, e alegremo-nos nele."],
  ["PSA", "Salmos", 139, 14, "Identidade", "Eu te louvarei, porque de um modo terrível, e tão maravilhoso fui feito; maravilhosas são as tuas obras, e a minha alma o sabe muito bem."],
  ["PSA", "Salmos", 143, 8, "Manhã", "Faze-me ouvir a tua benignidade pela manhã, pois em ti confio; faze-me saber o caminho que devo seguir, porque a ti levanto a minha alma."],
  ["PRO", "Provérbios", 4, 23, "Coração", "Sobre tudo o que se deve guardar, guarda o teu coração, porque dele procedem as saídas da vida."],
  ["PRO", "Provérbios", 16, 3, "Entrega", "Confia do Senhor as tuas obras, e teus pensamentos serão estabelecidos."],
  ["PRO", "Provérbios", 18, 10, "Segurança", "Torre forte é o nome do Senhor; a ele correrá o justo, e estará em alto retiro."],
  ["ECC", "Eclesiastes", 3, 1, "Tempo", "Tudo tem o seu tempo determinado, e todo o propósito debaixo do céu tem o seu tempo:"],
  ["ISA", "Isaías", 26, 3, "Paz", "Tu conservarás em paz aquele cuja mente está firme em ti, porque confiará em ti."],
  ["ISA", "Isaías", 41, 10, "Presença", "Não temas, porque eu estou contigo; não te assombres, porque eu sou teu Deus: eu te esforço, e te ajudo, e te sustento com a destra da minha justiça."],
  ["ISA", "Isaías", 43, 19, "Novidade", "Eis que farei uma coisa nova, agora sairá à luz: acaso não a sabereis? porque porei um caminho no deserto, e rios no ermo."],
  ["LAM", "Lamentações", 3, 22, "Misericórdia", "As misericórdias do Senhor são a causa de não sermos consumidos; porque as suas misericórdias não têm fim."],
  ["MIC", "Miquéias", 6, 8, "Justiça", "Ele te declarou, ó homem, o que é bom; e que é o que o Senhor pede de ti, senão que pratiques a justiça, e ames a beneficência, e andes humildemente com o teu Deus?"],
  ["HAB", "Habacuque", 3, 19, "Firmeza", "JEOVÁ, o Senhor, é minha força, e fará os meus pés como os das cervas, e me fará andar sobre as minhas alturas. Para o cantor-mor sobre os meus instrumentos de música."],
  ["ZEP", "Sofonias", 3, 17, "Alegria", "O Senhor teu Deus está no meio de ti, poderoso te salvará; ele se deleitará em ti com alegria; calar-se-á por seu amor, regozijar-se-á em ti com júbilo."],
  ["DEU", "Deuteronômio", 31, 6, "Coragem", "Esforçai-vos, e animai-vos; não temais, nem vos espanteis diante deles: porque o Senhor teu Deus é o que vai contigo: não te deixará nem te desamparará."],
  ["EXO", "Êxodo", 14, 14, "Confiança", "O Senhor pelejará por vós, e vos calareis."],
  ["NUM", "Números", 6, 24, "Bênção", "O Senhor te abençoe e te guarde:"],
  ["GEN", "Gênesis", 1, 1, "Criação", "No princípio criou Deus os céus e a terra."],
  ["1CH", "1 Crônicas", 16, 11, "Busca", "Buscai ao Senhor, e a sua força; buscai a sua face continuamente."],
  ["2CH", "2 Crônicas", 7, 14, "Restauração", "E se o meu povo, que se chama pelo meu nome, se humilhar, e orar, e buscar a minha face e se converter dos seus maus caminhos, então eu ouvirei dos céus, e perdoarei os seus pecados, e sararei a sua terra."],
  ["NEH", "Neemias", 8, 10, "Força", "Disse-lhes mais: Ide, comei as gorduras, e bebei as doçuras, e enviai porções aos que não têm nada preparado para si; porque este dia é consagrado ao nosso Senhor: portanto não vos entristeçais: porque a alegria do Senhor é a vossa força."],
  ["JOB", "Jó", 19, 25, "Redenção", "Porque eu sei que o meu Redentor vive, e que estará em pé no derradeiro dia sobre o pó."],
  ["MAT", "Mateus", 5, 16, "Testemunho", "Assim resplandeça a vossa luz diante dos homens, para que vejam as vossas boas obras, e glorifiquem a vosso Pai, que está nos céus."],
  ["MAT", "Mateus", 22, 37, "Amor", "E Jesus disse-lhe: Amarás o Senhor teu Deus de todo o teu coração, e de toda a tua alma, e de todo o teu pensamento."],
  ["MAT", "Mateus", 28, 20, "Presença", "Ensinando-as a guardar todas as coisas que eu vos tenho mandado; e eis que eu estou convosco todos os dias, até à consumação do mundo. Amém."],
  ["MRK", "Marcos", 11, 24, "Oração", "Portanto vos digo que tudo o que pedirdes, orando, crede que o recebereis, e tê-lo-eis;"],
  ["LUK", "Lucas", 1, 37, "Poder", "Porque para Deus nada será impossível."],
  ["LUK", "Lucas", 6, 31, "Relações", "E, como vós quereis que os homens vos façam, também da mesma maneira lhes fazei vós."],
  ["ACT", "Atos", 1, 8, "Missão", "Mas recebereis a virtude do Espírito Santo, que há de vir sobre vós; e ser-me-eis testemunhas, tanto em Jerusalém como em toda a Judeia e Samaria, e até aos confins da terra."],
  ["ROM", "Romanos", 12, 2, "Transformação", "E não vos conformeis com este mundo, mas transformai-vos pela renovação do vosso entendimento, para que experimenteis qual seja a boa, agradável, e perfeita vontade de Deus."],
  ["ROM", "Romanos", 15, 13, "Esperança", "Ora o Deus de esperança vos encha de todo o gozo e paz na fé, para que abundeis em esperança pela virtude do Espírito Santo."],
  ["1CO", "1 Coríntios", 10, 13, "Fidelidade", "Não vos tomou tentação, senão humana; porém fiel é Deus, que vos não deixará tentar acima do que podeis, antes com a tentação dará também saída, para que a possais suportar."],
  ["2CO", "2 Coríntios", 5, 17, "Nova vida", "Assim que, se alguém está em Cristo, nova criatura é: as coisas velhas já passaram; eis que tudo está feito novo."],
  ["2CO", "2 Coríntios", 12, 9, "Graça", "E disse-me: A minha graça te basta, porque o meu poder se aperfeiçoa na fraqueza. De boa vontade pois me gloriarei nas minhas fraquezas, para que em mim habite o poder de Cristo."],
  ["GAL", "Gálatas", 2, 20, "Identidade", "Já estou crucificado com Cristo; e vivo, não mais eu, mas Cristo vive em mim; e a vida que agora vivo na carne vivo-a na fé do Filho de Deus, o qual me amou, e se entregou a si mesmo por mim."],
  ["EPH", "Efésios", 4, 32, "Perdão", "Antes sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros, como também Deus vos perdoou em Cristo."],
  ["EPH", "Efésios", 6, 10, "Firmeza", "No demais, irmãos meus, fortalecei-vos no Senhor e na força do seu poder."],
  ["PHP", "Filipenses", 4, 6, "Oração", "De nada estejais solícitos: antes as vossas petições sejam em tudo conhecidas diante de Deus pela oração e súplicas com ação de graças."],
  ["COL", "Colossenses", 3, 23, "Trabalho", "E, tudo quanto fizerdes, fazei-o do coração, como ao Senhor, e não aos homens:"],
  ["1TS", "1 Tessalonicenses", 5, 16, "Gratidão", "Regozijai-vos sempre."],
  ["2TS", "2 Tessalonicenses", 3, 3, "Fidelidade", "Mas fiel é o Senhor, que vos confortará, e guardará do maligno."],
  ["1TI", "1 Timóteo", 4, 12, "Exemplo", "Ninguém despreze a tua mocidade: mas sê o exemplo dos fiéis, na palavra, no trato, na caridade, no espírito, na fé, na pureza."],
  ["TIT", "Tito", 2, 11, "Graça", "Porque a graça de Deus se há manifestado, trazendo salvação a todos os homens,"],
  ["PHM", "Filemom", 1, 6, "Comunhão", "Para que a comunicação da tua fé seja eficaz no conhecimento de todo o bem que em vós há por Cristo Jesus."],
  ["HEB", "Hebreus", 12, 1, "Perseverança", "Portanto nós também, pois que estamos rodeados de uma tão grande nuvem de testemunhas, deixemos toda a carga, e o pecado que tão comodamente nos rodeia, e corramos com paciência a carreira que nos está proposta:"],
  ["HEB", "Hebreus", 13, 8, "Constância", "Jesus Cristo é o mesmo ontem, e hoje, e eternamente."],
  ["JAS", "Tiago", 1, 5, "Sabedoria", "E, se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente, e o não lança em rosto, e ser-lhe-á dada."],
  ["1PE", "1 Pedro", 2, 9, "Vocação", "Mas vós sois a geração eleita, o sacerdócio real, a nação santa, o povo adquirido, para que anuncieis as virtudes daquele que vos chamou das trevas para a sua maravilhosa luz:"],
  ["2PE", "2 Pedro", 3, 18, "Crescimento", "Antes crescei na graça e conhecimento de nosso Senhor e Salvador, Jesus Cristo. A ele seja a glória, assim agora, como no dia da eternidade. Amém."],
  ["1JN", "1 João", 1, 9, "Perdão", "Se confessarmos os nossos pecados, ele é fiel e justo, para nos perdoar os pecados, e purificar-nos de toda a injustiça."],
  ["1JN", "1 João", 4, 19, "Amor", "Nós o amamos a ele porque ele nos amou primeiro."],
  ["2JN", "2 João", 1, 6, "Obediência", "E a caridade é esta: que andemos segundo os seus mandamentos. Este é o mandamento, como já desde o princípio ouvistes, que nele andeis."],
  ["3JN", "3 João", 1, 4, "Verdade", "Não tenho maior gozo do que nisto, de ouvir que os meus filhos andam na verdade."],
  ["JUD", "Judas", 1, 24, "Firmeza", "Ora, àquele que é poderoso para vos guardar de tropeçar, e apresentar-vos irrepreensíveis, com alegria, perante a sua glória,"],
  ["REV", "Apocalipse", 3, 20, "Convite", "Eis que estou à porta, e bato: se alguém ouvir a minha voz, e abrir a porta, entrarei em sua casa, e com ele cearei, e ele comigo."],
  ["REV", "Apocalipse", 21, 4, "Consolo", "E Deus alimpará de seus olhos toda a lágrima; e não haverá mais morte, nem pranto, nem clamor, nem dor; porque já as primeiras coisas são passadas."],
  ["REV", "Apocalipse", 22, 21, "Graça", "A graça de nosso Senhor Jesus Cristo seja com todos vós. Amém."],
];

export const ACTIVE_VERSES: DailyVerse[] = SEEDS.map(([bookId, book, chapter, verse, theme, text]) => ({
  bookId,
  book,
  chapter,
  verse,
  reference: `${book} ${chapter}:${verse}`,
  text,
  theme,
  active: true,
}));

/** Conjunto usado pela seleção diária (somente referências ativas). */
export const FULL_DATASET: DailyVerse[] = ACTIVE_VERSES.filter(v => v.active !== false);

/** Rótulo da tradução usada nos textos de domínio público. */
export const VERSE_TRANSLATION_LABEL = "Almeida 1911";
